// Global top-bar search. Builds one flat index across every part of the lab so
// a learner who already knows the Azure service (or demo, or question) they
// want can jump straight to it. Selecting a service result also pre-fills the
// Architect palette filter so the matching service is one drag away.
import type { Section } from './sections';
import { SECTIONS } from './sections';
import { CATALOG } from './architect/catalog';
import { DEMOS } from './demos';
import { QUIZ } from './quizData';
import { CASE_STUDIES } from './caseStudyData';
import { PBQS } from './pbqData';
import { FLASHCARDS } from './flashcardData';

export type SearchKind =
  | 'Service'
  | 'Demo'
  | 'Quiz'
  | 'Case study'
  | 'PBQ'
  | 'Flashcard'
  | 'Mode';

export interface SearchResult {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  /** Where selecting this result navigates. */
  section: Section;
  /** When set, the Architect palette filter is pre-filled with this term. */
  serviceName?: string;
}

interface Indexed extends SearchResult {
  haystack: string;
}

function trim(text: string, max = 90): string {
  const t = text.trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

// Built once at module load. Order here is the tie-break order for equal scores.
const INDEX: Indexed[] = (() => {
  const out: Indexed[] = [];

  for (const s of CATALOG) {
    out.push({
      id: `svc-${s.id}`,
      kind: 'Service',
      title: s.name,
      subtitle: `${s.category} service`,
      section: 'architect',
      serviceName: s.name,
      haystack: `${s.name} ${s.category} ${(s.tags ?? []).join(' ')} ${s.blurb}`.toLowerCase(),
    });
  }

  for (const d of DEMOS) {
    out.push({
      id: `demo-${d.id}`,
      kind: 'Demo',
      title: d.title,
      subtitle: 'Interactive demo',
      section: 'demos',
      haystack: `${d.title} ${d.domain}`.toLowerCase(),
    });
  }

  for (const q of QUIZ) {
    out.push({
      id: `quiz-${q.id}`,
      kind: 'Quiz',
      title: trim(q.question),
      subtitle: `Quiz question · ${q.episodeRef}`,
      section: 'quiz',
      haystack: `${q.question} ${q.scenario} ${q.domain}`.toLowerCase(),
    });
  }

  for (const c of CASE_STUDIES) {
    out.push({
      id: `case-${c.id}`,
      kind: 'Case study',
      title: c.title,
      subtitle: 'Case study',
      section: 'cases',
      haystack: `${c.title} ${c.background} ${c.domain}`.toLowerCase(),
    });
  }

  for (const p of PBQS) {
    out.push({
      id: `pbq-${p.id}`,
      kind: 'PBQ',
      title: p.title,
      subtitle: 'Performance-based question',
      section: 'pbqs',
      haystack: `${p.title} ${p.scenario} ${p.instruction} ${p.domain}`.toLowerCase(),
    });
  }

  for (const f of FLASHCARDS) {
    out.push({
      id: `card-${f.id}`,
      kind: 'Flashcard',
      title: trim(f.front),
      subtitle: 'Flashcard',
      section: 'flashcards',
      haystack: `${f.front} ${f.back} ${f.domain}`.toLowerCase(),
    });
  }

  for (const sec of SECTIONS) {
    if (sec.id === 'home') continue;
    out.push({
      id: `mode-${sec.id}`,
      kind: 'Mode',
      title: sec.label,
      subtitle: 'Study mode',
      section: sec.id,
      haystack: `${sec.label} ${sec.id} mode`.toLowerCase(),
    });
  }

  return out;
})();

function score(item: Indexed, q: string, tokens: string[]): number {
  const title = item.title.toLowerCase();
  // Every token must appear somewhere, otherwise it's not a match.
  for (const tok of tokens) {
    if (!item.haystack.includes(tok)) return 0;
  }
  let s = 1;
  if (title === q) s += 120;
  else if (title.startsWith(q)) s += 80;
  else if (title.includes(q)) s += 40;
  // A short, single-word service or mode is usually what people want first.
  if (item.kind === 'Service' || item.kind === 'Mode') s += 6;
  // Shorter titles rank a touch higher when scores are otherwise close.
  s += Math.max(0, 30 - item.title.length) / 30;
  return s;
}

export function searchAll(query: string, limit = 12): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: { item: Indexed; s: number }[] = [];
  for (const item of INDEX) {
    const s = score(item, q, tokens);
    if (s > 0) scored.push({ item, s });
  }
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map(({ item }) => {
    const { haystack: _haystack, ...result } = item;
    return result;
  });
}
