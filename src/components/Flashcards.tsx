import { useMemo, useState } from 'react';
import { FLASHCARDS } from '../flashcardData';
import { DOMAINS, domainName } from '../study';
import type { Domain } from '../model';
import { EmptyState } from './EmptyState';

type Filter = Domain | 'all';

export function Flashcards({ onSeen }: { onSeen: (id: string) => void }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const pool = useMemo(
    () => (filter === 'all' ? FLASHCARDS : FLASHCARDS.filter((c) => c.domain === filter)),
    [filter]
  );

  if (FLASHCARDS.length === 0) {
    return (
      <EmptyState title="No flashcards yet" module="src/flashcardData.ts">
        The deck targets 120 cards: SLA ladders, redundancy nines, tier minimums, backup cadences,
        and acronym expansions. Add <code>Flashcard</code> objects to{' '}
        <code>src/flashcardData.ts</code>.
      </EmptyState>
    );
  }

  const card = pool[pos];
  const go = (delta: number) => {
    setFlipped(false);
    setPos((p) => {
      const n = pool.length;
      return ((p + delta) % n + n) % n;
    });
  };
  const reveal = () => {
    setFlipped((f) => !f);
    if (card) onSeen(card.id);
  };
  const changeFilter = (f: Filter) => {
    setFilter(f);
    setPos(0);
    setFlipped(false);
  };

  return (
    <div>
      <div className="chip-row" style={{ marginBottom: 16 }}>
        <button
          className={filter === 'all' ? 'chip active' : 'chip'}
          onClick={() => changeFilter('all')}
        >
          All · {FLASHCARDS.length}
        </button>
        {DOMAINS.map((d) => {
          const n = FLASHCARDS.filter((c) => c.domain === d.id).length;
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

      {card ? (
        <>
          <div className="flashcard" onClick={reveal}>
            <span className="fc-side">
              {flipped ? 'Back' : 'Front'} · {domainName(card.domain)}
            </span>
            <div className="fc-face">{flipped ? card.back : card.front}</div>
          </div>
          <div className="fc-nav">
            <button className="btn" onClick={() => go(-1)}>
              ← Prev
            </button>
            <span className="fc-pos">
              {pos + 1} / {pool.length}
            </span>
            <button className="btn" onClick={() => go(1)}>
              Next →
            </button>
            <button className="btn small" onClick={reveal}>
              {flipped ? 'Show front' : 'Flip'}
            </button>
          </div>
        </>
      ) : (
        <EmptyState title="No cards in this domain" module="src/flashcardData.ts" />
      )}
    </div>
  );
}
