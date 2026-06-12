import { useEffect, useMemo, useRef, useState } from 'react';
import { SearchIcon } from '../icons';
import { searchAll } from '../search';
import type { SearchResult } from '../search';

// The dark-portal top-bar search. Type to filter every service, demo, and
// question in the lab; pick a result with the mouse or the keyboard and the app
// jumps straight there.
export function SearchBar({
  onSelect,
  autoFocus,
}: {
  onSelect: (r: SearchResult) => void;
  autoFocus?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(() => searchAll(query), [query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  // Close the dropdown when clicking anywhere outside the search box.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [open]);

  function choose(r: SearchResult) {
    onSelect(r);
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      if (query) setQuery('');
      else setOpen(false);
      return;
    }
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const r = results[active];
      if (r) choose(r);
    }
  }

  const showDropdown = open && query.trim().length > 0;

  return (
    <div className="search" ref={rootRef}>
      <SearchIcon size={14} />
      <input
        ref={inputRef}
        type="text"
        autoFocus={autoFocus}
        className="search-input"
        placeholder="Search services, demos, and questions"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls="search-results"
        aria-autocomplete="list"
      />
      {showDropdown && (
        <div className="search-results" id="search-results" role="listbox">
          {results.length === 0 ? (
            <div className="search-empty">No matches for &ldquo;{query.trim()}&rdquo;</div>
          ) : (
            results.map((r, i) => (
              <button
                key={r.id}
                type="button"
                role="option"
                aria-selected={i === active}
                className={i === active ? 'search-result active' : 'search-result'}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(r)}
              >
                <span className="search-kind">{r.kind}</span>
                <span className="search-text">
                  <span className="search-title">{r.title}</span>
                  <span className="search-sub">{r.subtitle}</span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
