import { useMemo, useRef, useState } from 'react';
import { PBQS } from '../pbqData';
import { domainName, DOMAIN_LEARN_PATHS } from '../study';
import type { OrderingPbq, MatchingPbq, CategorySortPbq, Pbq } from '../model';
import { EmptyState } from './EmptyState';
import { ArrowLeft, ExternalIcon } from '../icons';
import { generateSimilarPbq } from '../ai/generate';

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// One graded line in the results breakdown.
interface Part {
  label: string;
  your: string;
  correct: string;
  ok: boolean;
  why?: string;
}
interface Grade {
  total: number;
  correct: number;
  parts: Part[];
}

// ---------------------------------------------------------------------------
// Ordering: drag rows to reorder (pointer-based, smooth), arrows as fallback.
// ---------------------------------------------------------------------------
function OrderingRunner({
  pbq,
  onGrade,
  graded,
}: {
  pbq: OrderingPbq;
  onGrade: (g: Grade) => void;
  graded: boolean;
}) {
  const [order, setOrder] = useState(() => {
    let s = shuffle(pbq.items);
    if (s.map((i) => i.id).join() === pbq.items.map((i) => i.id).join()) s = shuffle(s);
    return s;
  });
  const [dragId, setDragId] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement | null>(null);
  const orderRef = useRef(order);
  orderRef.current = order;

  const move = (i: number, delta: number) => {
    if (graded) return;
    setOrder((prev) => {
      const next = prev.slice();
      const j = i + delta;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  // Pointer-drag reorder: grab a row, move it, the list reflows live.
  const onRowDown = (e: React.PointerEvent, id: string) => {
    if (graded) return;
    // Let the arrow buttons keep working without starting a drag.
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    setDragId(id);
    const onMove = (ev: PointerEvent) => {
      const list = listRef.current;
      if (!list) return;
      const rows = Array.from(list.children) as HTMLElement[];
      const cur = orderRef.current.findIndex((x) => x.id === id);
      if (cur === -1) return;
      // Find which row's vertical middle the pointer has crossed.
      let target = cur;
      rows.forEach((row, idx) => {
        const r = row.getBoundingClientRect();
        if (ev.clientY > r.top + r.height / 2 && idx > target) target = idx;
        if (ev.clientY < r.top + r.height / 2 && idx < target && idx < cur) target = idx;
      });
      if (target !== cur) {
        setOrder((prev) => {
          const next = prev.slice();
          const [item] = next.splice(cur, 1);
          next.splice(target, 0, item);
          return next;
        });
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setDragId(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const submit = () => {
    const parts: Part[] = order.map((item, i) => ({
      label: `Step ${i + 1}: ${item.text}`,
      your: item.text,
      correct: pbq.items[i].text,
      ok: pbq.items[i].id === item.id,
    }));
    onGrade({ total: parts.length, correct: parts.filter((p) => p.ok).length, parts });
  };

  return (
    <div>
      <p className="pbq-drag-hint">Drag the rows into order, or use the arrows.</p>
      <ol ref={listRef} className="order-list">
        {order.map((item, i) => {
          const correct = pbq.items[i]?.id === item.id;
          let cls = 'order-item';
          if (graded) cls += correct ? ' ok' : ' bad';
          if (dragId === item.id) cls += ' dragging';
          return (
            <li key={item.id} className={cls} onPointerDown={(e) => onRowDown(e, item.id)}>
              <span className="order-grip" aria-hidden="true">
                ⠿
              </span>
              <span className="order-num">{i + 1}</span>
              <span className="order-text">{item.text}</span>
              {!graded && (
                <span className="order-moves">
                  <button
                    className="btn small"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label="Move up"
                  >
                    ↑
                  </button>
                  <button
                    className="btn small"
                    onClick={() => move(i, 1)}
                    disabled={i === order.length - 1}
                    aria-label="Move down"
                  >
                    ↓
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!graded && (
        <div className="q-actions">
          <button className="btn primary" onClick={submit}>
            Submit &amp; grade
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Matching: prompt rows with selects (kept), graded with You vs Correct.
// ---------------------------------------------------------------------------
function MatchingRunner({
  pbq,
  onGrade,
  graded,
}: {
  pbq: MatchingPbq;
  onGrade: (g: Grade) => void;
  graded: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const complete = pbq.prompts.every((p) => answers[p.id]);

  const submit = () => {
    const parts: Part[] = pbq.prompts.map((p) => ({
      label: p.text,
      your: answers[p.id] ?? '(blank)',
      correct: p.correct,
      ok: answers[p.id] === p.correct,
      why: p.why,
    }));
    onGrade({ total: parts.length, correct: parts.filter((x) => x.ok).length, parts });
  };

  return (
    <div>
      {pbq.prompts.map((p) => {
        const picked = answers[p.id];
        const state = graded ? (picked === p.correct ? ' ok' : ' bad') : '';
        return (
          <div key={p.id} className={'pbq-row' + state}>
            <span className="pbq-row-text">{p.text}</span>
            <select
              value={picked ?? ''}
              disabled={graded}
              onChange={(e) => setAnswers((a) => ({ ...a, [p.id]: e.target.value }))}
            >
              <option value="">Select…</option>
              {pbq.options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        );
      })}
      {!graded && (
        <div className="q-actions">
          <button className="btn primary" onClick={submit} disabled={!complete}>
            Submit &amp; grade
          </button>
          {!complete && <span className="pbq-submit-hint">Answer every row to submit.</span>}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Category sort: segmented buttons per row (tap, no dropdown fiddling).
// ---------------------------------------------------------------------------
function CategorySortRunner({
  pbq,
  onGrade,
  graded,
}: {
  pbq: CategorySortPbq;
  onGrade: (g: Grade) => void;
  graded: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const complete = pbq.items.every((it) => answers[it.id]);

  const submit = () => {
    const parts: Part[] = pbq.items.map((it) => ({
      label: it.text,
      your: answers[it.id] ?? '(blank)',
      correct: it.category,
      ok: answers[it.id] === it.category,
      why: it.why,
    }));
    onGrade({ total: parts.length, correct: parts.filter((x) => x.ok).length, parts });
  };

  return (
    <div>
      {pbq.items.map((it) => {
        const picked = answers[it.id];
        const state = graded ? (picked === it.category ? ' ok' : ' bad') : '';
        return (
          <div key={it.id} className={'pbq-row' + state}>
            <span className="pbq-row-text">{it.text}</span>
            <div className="seg">
              {pbq.categories.map((c) => (
                <button
                  key={c}
                  className={picked === c ? 'seg-btn active' : 'seg-btn'}
                  disabled={graded}
                  onClick={() => setAnswers((a) => ({ ...a, [it.id]: c }))}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {!graded && (
        <div className="q-actions">
          <button className="btn primary" onClick={submit} disabled={!complete}>
            Submit &amp; grade
          </button>
          {!complete && <span className="pbq-submit-hint">Place every item to submit.</span>}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Results: score, per-part breakdown with the why, and real study links.
// ---------------------------------------------------------------------------
function Results({ grade, pbq, onRetry, onDone, onGenerate, genBusy, genErr }: { grade: Grade; pbq: Pbq; onRetry: () => void; onDone: () => void; onGenerate: () => void; genBusy: boolean; genErr: string }) {
  const pct = Math.round((grade.correct / grade.total) * 100);
  const perfect = grade.correct === grade.total;
  return (
    <div className="pbq-results">
      <div className={perfect ? 'pbq-score perfect' : 'pbq-score'}>
        <span className="pbq-score-num">
          {grade.correct}/{grade.total}
        </span>
        <span className="pbq-score-pct">{pct}%</span>
        <span className="pbq-score-tag">
          {perfect ? 'Perfect. Exam-ready on this one.' : 'Graded. The misses below are the study list.'}
        </span>
      </div>

      <div className="pbq-breakdown">
        {grade.parts.map((p, i) => (
          <div className={p.ok ? 'pbq-part ok' : 'pbq-part bad'} key={i}>
            <div className="pbq-part-head">
              <span className="pbq-part-mark">{p.ok ? '✓' : '✗'}</span>
              <span className="pbq-part-label">{p.label}</span>
            </div>
            {!p.ok && (
              <div className="pbq-part-detail">
                <span>
                  You: <b className="bad-text">{p.your}</b> · Correct:{' '}
                  <b className="ok-text">{p.correct}</b>
                </span>
                {p.why && <span className="pbq-why">{p.why}</span>}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="pbq-resources">
        <span className="pbq-res-label">Keep studying</span>
        <a
          className="learn-link"
          href={DOMAIN_LEARN_PATHS[pbq.domain]}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalIcon size={13} /> Microsoft Learn: {domainName(pbq.domain)} path
        </a>
        {pbq.episodeRef && <span className="pbq-episode">Covered in {pbq.episodeRef}</span>}
      </div>

      <div className="q-actions">
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
        <button className="btn ghost" onClick={onGenerate} disabled={genBusy}>
          {genBusy ? 'Writing a PBQ…' : 'Generate a similar PBQ'}
        </button>
        <button className="btn primary" onClick={onDone}>
          Done
        </button>
      </div>
      {genErr && <p className="gen-err">{genErr}</p>}
    </div>
  );
}

const KIND_LABEL: Record<Pbq['kind'], string> = {
  ordering: 'Drag to order',
  matching: 'Matching',
  'category-sort': 'Category sort',
};

export function Pbqs({ onCompleted }: { onCompleted: (id: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [gen, setGen] = useState<Pbq | null>(null);
  const [genBusy, setGenBusy] = useState(false);
  const [genErr, setGenErr] = useState('');
  const source = useMemo(() => PBQS.find((p) => p.id === openId), [openId]);
  // A generated PBQ takes over until the student leaves or generates again.
  const open = gen ?? source;

  const genSimilar = async () => {
    if (!open || genBusy) return;
    setGenBusy(true);
    setGenErr('');
    const res = await generateSimilarPbq(open);
    setGenBusy(false);
    if (!res.ok) {
      setGenErr(res.message);
      return;
    }
    setGen(res.value);
    setGrade(null);
    setAttempt((a) => a + 1);
  };

  if (PBQS.length === 0) {
    return (
      <EmptyState title="No PBQs yet" module="src/pbqData.ts">
        The plan calls for 8 performance-based questions (one per major demo theme): ordering,
        matching, and category-sort builders. Add <code>Pbq</code> objects to{' '}
        <code>src/pbqData.ts</code>.
      </EmptyState>
    );
  }

  if (open) {
    const runnerProps = { onGrade: setGrade, graded: grade !== null };
    return (
      <div>
        <button
          className="back-link"
          onClick={() => {
            setOpenId(null);
            setGrade(null);
            setGen(null);
            setGenErr('');
          }}
        >
          <ArrowLeft size={14} /> All PBQs
        </button>
        <div className="card card-pad" style={{ marginBottom: 16 }}>
          <span className="lc-tag">
            {domainName(open.domain)} · {KIND_LABEL[open.kind]}
            {open.ai ? ' · AI generated' : ''}
          </span>
          <h2 style={{ margin: '4px 0 8px' }}>{open.title}</h2>
          <p style={{ margin: '0 0 6px', color: 'var(--text-secondary)' }}>{open.scenario}</p>
          <p style={{ margin: 0, fontWeight: 600 }}>{open.instruction}</p>
        </div>
        <div key={attempt}>
          {open.kind === 'ordering' && <OrderingRunner pbq={open} {...runnerProps} />}
          {open.kind === 'matching' && <MatchingRunner pbq={open} {...runnerProps} />}
          {open.kind === 'category-sort' && <CategorySortRunner pbq={open} {...runnerProps} />}
        </div>
        {grade && (
          <Results
            grade={grade}
            pbq={open}
            onGenerate={genSimilar}
            genBusy={genBusy}
            genErr={genErr}
            onRetry={() => {
              setGrade(null);
              setAttempt((a) => a + 1);
            }}
            onDone={() => {
              if (!open.ai && source) onCompleted(source.id);
              setOpenId(null);
              setGrade(null);
              setGen(null);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="list">
      {PBQS.map((p) => (
        <button key={p.id} className="list-card" onClick={() => setOpenId(p.id)}>
          <span className="lc-tag">{KIND_LABEL[p.kind]}</span>
          <h3>{p.title}</h3>
          <p>{p.scenario.slice(0, 120)}…</p>
          <span className="badge">{domainName(p.domain)}</span>
        </button>
      ))}
    </div>
  );
}
