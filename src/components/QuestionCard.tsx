import { useMemo, useState } from 'react';
import type { QuizQuestion } from '../model';
import { domainColor, domainName, DOMAIN_LEARN_PATHS } from '../study';
import { ExternalIcon } from '../icons';

// Renders one exam-style question. Supports single-answer (radio behavior) and
// multi-select (checkbox behavior). After submit it reveals the per-option
// rationale so every option states why it wins or loses.
export function QuestionCard({
  question,
  onGraded,
  showMeta = true,
}: {
  question: QuizQuestion;
  onGraded?: (correct: boolean) => void;
  showMeta?: boolean;
}) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [submitted, setSubmitted] = useState(false);

  const correctIdx = useMemo(
    () => new Set(question.options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0)),
    [question]
  );

  const toggle = (i: number) => {
    if (submitted) return;
    setSelected((prev) => {
      const next = new Set(question.multiSelect ? prev : []);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const isCorrect = useMemo(() => {
    if (selected.size !== correctIdx.size) return false;
    for (const i of selected) if (!correctIdx.has(i)) return false;
    return true;
  }, [selected, correctIdx]);

  const submit = () => {
    if (selected.size === 0) return;
    setSubmitted(true);
    onGraded?.(isCorrect);
  };

  return (
    <div className="qcard">
      {showMeta && (
        <div className="q-statusbar">
          <span className="q-domain" style={{ color: domainColor(question.domain) }}>
            {domainName(question.domain)}
          </span>
          <span>
            {question.episodeRef} · {question.multiSelect ? 'Multi-select' : 'Single answer'}
          </span>
        </div>
      )}

      <div className="q-scenario">{question.scenario}</div>
      <div className="q-question">{question.question}</div>
      <div className="q-hint">
        {question.multiSelect ? 'Select all that apply.' : 'Select the best answer.'}
      </div>

      <div className="q-options">
        {question.options.map((opt, i) => {
          let cls = 'q-option';
          if (submitted) {
            if (correctIdx.has(i)) cls += ' right';
            else if (selected.has(i)) cls += ' wrong';
          } else if (selected.has(i)) {
            cls += ' selected';
          }
          return (
            <button key={i} className={cls} disabled={submitted} onClick={() => toggle(i)}>
              <span className="q-key">{String.fromCharCode(65 + i)}</span>
              <span>
                {opt.text}
                {submitted && <span className="q-why">{opt.whyRightOrWrong}</span>}
              </span>
            </button>
          );
        })}
      </div>

      {!submitted && (
        <div className="q-actions">
          <button className="btn primary" onClick={submit} disabled={selected.size === 0}>
            Check answer
          </button>
        </div>
      )}

      {/* Net-lab-style feedback panel: the full reasoning, not fine print. */}
      {submitted && (
        <div className={isCorrect ? 'quiz-feedback ok' : 'quiz-feedback bad'}>
          <div className="qf-head">{isCorrect ? '\u2713 Correct' : '\u2717 Not quite'}</div>

          {question.explanation && <p className="qf-text">{question.explanation}</p>}

          <div className="qf-reason">
            <span className="qf-label">
              Why {question.options.length > 0 &&
                question.options
                  .map((o, i) => (o.correct ? String.fromCharCode(65 + i) : null))
                  .filter(Boolean)
                  .join(' + ')}{' '}
              wins
            </span>
            {question.options.map((o, i) =>
              o.correct ? (
                <p key={i} className="qf-text">
                  {o.whyRightOrWrong}
                </p>
              ) : null,
            )}
          </div>

          {!isCorrect && (
            <div className="qf-reason">
              <span className="qf-label">Why your pick falls short</span>
              {question.options.map((o, i) =>
                !o.correct && selected.has(i) ? (
                  <p key={i} className="qf-text">
                    <b>{String.fromCharCode(65 + i)}:</b> {o.whyRightOrWrong}
                  </p>
                ) : null,
              )}
              {question.multiSelect &&
                question.options.some((o, i) => o.correct && !selected.has(i)) && (
                  <p className="qf-text qf-missed">
                    You also missed:{' '}
                    {question.options
                      .map((o, i) => (o.correct && !selected.has(i) ? String.fromCharCode(65 + i) : null))
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
            </div>
          )}

          <div className="qf-foot">
            <a
              className="learn-link"
              href={DOMAIN_LEARN_PATHS[question.domain]}
              target="_blank"
              rel="noopener noreferrer"
              title="Open the official AI-103 study material for this domain"
            >
              <ExternalIcon size={13} /> Study this on Microsoft Learn
            </a>
            <span className="qf-episode">Covered in {question.episodeRef}</span>
          </div>
        </div>
      )}
    </div>
  );
}
