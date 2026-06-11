import { useMemo, useState } from 'react';
import { QUIZ } from '../quizData';
import { DOMAINS } from '../study';
import type { Domain } from '../model';
import { QuestionCard } from './QuestionCard';
import { generateSimilarQuestion } from '../ai/generate';
import { EmptyState } from './EmptyState';

type Filter = Domain | 'all';

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function QuizMode({ onAnswered }: { onAnswered: (correct: boolean, domain: Domain) => void }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [pos, setPos] = useState(0);
  const [nonce, setNonce] = useState(0);
  // Session stats, net-lab style: running accuracy + weak spots by domain.
  const [answered, setAnswered] = useState(0);
  const [genBusy, setGenBusy] = useState(false);
  const [genErr, setGenErr] = useState('');
  const [extras, setExtras] = useState<typeof QUIZ>([]);
  const [correct, setCorrect] = useState(0);
  const [missed, setMissed] = useState<Partial<Record<Domain, number>>>({});

  const pool = useMemo(
    () => (filter === 'all' ? QUIZ : QUIZ.filter((q) => q.domain === filter)),
    [filter]
  );
  const queue = useMemo(() => shuffle(pool), [pool, nonce]);

  if (QUIZ.length === 0) {
    return (
      <EmptyState title="No questions yet" module="src/quizData.ts">
        The quiz bank targets 145 scenario questions weighted by the exam blueprint. Add{' '}
        <code>QuizQuestion</code> objects to <code>src/quizData.ts</code> and they will appear here.
      </EmptyState>
    );
  }

  // Generated questions take priority: they play immediately, then the queue resumes.
  const q = extras.length > 0 ? extras[0] : queue[pos];
  const next = () => {
    setGenErr('');
    if (extras.length > 0) {
      setExtras((e) => e.slice(1));
      return;
    }
    setPos((p) => (p + 1 >= queue.length ? 0 : p + 1));
  };

  // Strictly button-triggered: writes one similar question and plays it next.
  const genSimilar = async () => {
    if (!q || genBusy) return;
    setGenBusy(true);
    setGenErr('');
    const res = await generateSimilarQuestion(q);
    setGenBusy(false);
    if (!res.ok) {
      setGenErr(res.message);
      return;
    }
    setExtras((e) => [res.value, ...e]);
  };
  const changeFilter = (f: Filter) => {
    setFilter(f);
    setPos(0);
  };

  return (
    <div>
      <div className="chip-row" style={{ marginBottom: 16 }}>
        <button
          className={filter === 'all' ? 'chip active' : 'chip'}
          onClick={() => changeFilter('all')}
        >
          All domains · {QUIZ.length}
        </button>
        {DOMAINS.map((d) => {
          const n = QUIZ.filter((x) => x.domain === d.id).length;
          return (
            <button
              key={d.id}
              className={filter === d.id ? 'chip active' : 'chip'}
              style={{ '--accent': d.color } as React.CSSProperties}
              onClick={() => changeFilter(d.id)}
            >
              {d.shortName} · {n}
            </button>
          );
        })}
      </div>

      {answered > 0 && (
        <div className="quiz-session">
          <span className="qs-score">
            {correct}/{answered} correct · {Math.round((correct / answered) * 100)}%
          </span>
          {Object.entries(missed).length > 0 && (
            <span className="qs-weak">
              Weak spots:{' '}
              {Object.entries(missed)
                .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
                .map(([d, n]) => `${DOMAINS.find((x) => x.id === d)?.shortName ?? d} ×${n}`)
                .join(' · ')}
            </span>
          )}
        </div>
      )}

      {q ? (
        <>
          <QuestionCard
            key={q.id + pos + nonce}
            question={q}
            onGraded={(ok) => {
              setAnswered((n) => n + 1);
              if (ok) setCorrect((n) => n + 1);
              else setMissed((m) => ({ ...m, [q.domain]: (m[q.domain] ?? 0) + 1 }));
              onAnswered(ok, q.domain);
            }}
          />
          <div className="q-actions">
            <button className="btn" onClick={next}>
              Next question →
            </button>
            <button className="btn ghost" onClick={genSimilar} disabled={genBusy}>
              {genBusy ? 'Writing a question…' : 'Generate a similar question'}
            </button>
            <button className="btn small" onClick={() => setNonce((n) => n + 1)}>
              Reshuffle
            </button>
          </div>
          {genErr && <p className="gen-err">{genErr}</p>}
        </>
      ) : (
        <EmptyState title="No questions in this domain" module="src/quizData.ts" />
      )}
    </div>
  );
}
