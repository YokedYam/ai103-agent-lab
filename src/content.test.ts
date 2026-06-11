import { describe, it, expect } from 'vitest';
import { QUIZ } from './quizData';
import { CASE_STUDIES } from './caseStudyData';
import { PBQS } from './pbqData';
import { FLASHCARDS } from './flashcardData';
import { CONCEPTS } from './conceptData';
import { DEMOS } from './demos';
import { DOMAINS, acronymRegistry } from './study';
import type { Domain, QuizQuestion } from './model';

const DOMAIN_IDS = new Set<Domain>(DOMAINS.map((d) => d.id));

// Every question across the standalone quiz bank AND the case studies, so the
// shared rules can be enforced in one place.
const ALL_QUESTIONS: QuizQuestion[] = [...QUIZ, ...CASE_STUDIES.flatMap((c) => c.questions)];

// Deep walk: collect every string reachable from a value.
function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

const dupes = (ids: string[]): string[] => {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) dup.add(id);
    seen.add(id);
  }
  return [...dup];
};

function checkQuestion(q: QuizQuestion) {
  expect(DOMAIN_IDS.has(q.domain), `${q.id}: domain`).toBe(true);
  expect(q.scenario.trim().length, `${q.id}: scenario non-empty`).toBeGreaterThan(0);
  expect(q.question.trim().length, `${q.id}: question non-empty`).toBeGreaterThan(0);
  expect(q.difficulty, `${q.id}: difficulty`).toBe('exam');
  expect(q.episodeRef.trim().length, `${q.id}: episodeRef non-empty`).toBeGreaterThan(0);
  expect(q.options.length, `${q.id}: at least 2 options`).toBeGreaterThanOrEqual(2);

  const correct = q.options.filter((o) => o.correct);
  expect(correct.length, `${q.id}: at least one correct option`).toBeGreaterThanOrEqual(1);
  if (!q.multiSelect) {
    expect(correct.length, `${q.id}: single-answer has exactly one correct`).toBe(1);
  }
  // Every option states why it wins or loses.
  for (const o of q.options) {
    expect(o.text.trim().length, `${q.id}: option text non-empty`).toBeGreaterThan(0);
    expect(o.whyRightOrWrong.trim().length, `${q.id}: option rationale non-empty`).toBeGreaterThan(0);
  }
}

describe('Quiz bank', () => {
  it('has unique question ids', () => {
    expect(dupes(QUIZ.map((q) => q.id))).toEqual([]);
  });
  it('every question is well-formed', () => {
    QUIZ.forEach(checkQuestion);
  });
});

describe('Case studies', () => {
  it('has unique ids', () => {
    expect(dupes(CASE_STUDIES.map((c) => c.id))).toEqual([]);
  });
  it('every case has a non-empty background and at least one chained question', () => {
    for (const c of CASE_STUDIES) {
      expect(DOMAIN_IDS.has(c.domain), `${c.id}: domain`).toBe(true);
      expect(c.background.trim().length, `${c.id}: background`).toBeGreaterThan(0);
      expect(c.questions.length, `${c.id}: has questions`).toBeGreaterThanOrEqual(1);
    }
  });
  it('every chained question is well-formed', () => {
    for (const c of CASE_STUDIES) c.questions.forEach(checkQuestion);
  });
});

describe('Question ids are globally unique (quiz + case studies)', () => {
  it('no id collisions', () => {
    expect(dupes(ALL_QUESTIONS.map((q) => q.id))).toEqual([]);
  });
});

describe('PBQs', () => {
  it('has unique ids and valid domains', () => {
    expect(dupes(PBQS.map((p) => p.id))).toEqual([]);
    for (const p of PBQS) expect(DOMAIN_IDS.has(p.domain), `${p.id}: domain`).toBe(true);
  });
  it('every PBQ is valid for its kind', () => {
    for (const p of PBQS) {
      expect(p.title.trim().length, `${p.id}: title`).toBeGreaterThan(0);
      expect(p.scenario.trim().length, `${p.id}: scenario`).toBeGreaterThan(0);
      expect(p.instruction.trim().length, `${p.id}: instruction`).toBeGreaterThan(0);
      if (p.kind === 'ordering') {
        expect(p.items.length, `${p.id}: at least 2 steps to order`).toBeGreaterThanOrEqual(2);
        expect(dupes(p.items.map((i) => i.id)), `${p.id}: unique item ids`).toEqual([]);
      } else if (p.kind === 'matching') {
        expect(p.options.length, `${p.id}: has options`).toBeGreaterThanOrEqual(2);
        for (const prompt of p.prompts) {
          expect(p.options, `${p.id}: correct answer is an offered option`).toContain(prompt.correct);
          expect(prompt.why.trim().length, `${p.id}: prompt rationale`).toBeGreaterThan(0);
        }
      } else {
        expect(p.categories.length, `${p.id}: has categories`).toBeGreaterThanOrEqual(2);
        for (const item of p.items) {
          expect(p.categories, `${p.id}: item bucket is a declared category`).toContain(item.category);
          expect(item.why.trim().length, `${p.id}: item rationale`).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('Flashcards', () => {
  it('has unique ids', () => {
    expect(dupes(FLASHCARDS.map((c) => c.id))).toEqual([]);
  });
  it('every card has a valid domain and non-empty front/back', () => {
    for (const c of FLASHCARDS) {
      expect(DOMAIN_IDS.has(c.domain), `${c.id}: domain`).toBe(true);
      expect(c.front.trim().length, `${c.id}: front`).toBeGreaterThan(0);
      expect(c.back.trim().length, `${c.id}: back`).toBeGreaterThan(0);
    }
  });
});

describe('Demos', () => {
  it('has unique ids, valid domains, and a renderable component', () => {
    expect(dupes(DEMOS.map((d) => d.id))).toEqual([]);
    for (const d of DEMOS) {
      expect(DOMAIN_IDS.has(d.domain), `${d.id}: domain`).toBe(true);
      expect(d.title.trim().length, `${d.id}: title`).toBeGreaterThan(0);
      expect(typeof d.component, `${d.id}: component is a function`).toBe('function');
    }
  });
});

describe('Concepts', () => {
  it('has unique ids and well-formed acronym entries', () => {
    expect(dupes(CONCEPTS.map((c) => c.id))).toEqual([]);
    for (const c of CONCEPTS) {
      expect(DOMAIN_IDS.has(c.domain), `${c.id}: domain`).toBe(true);
      expect(c.summary.trim().length, `${c.id}: summary`).toBeGreaterThan(0);
      for (const a of c.acronyms) {
        expect(a.short.trim().length, `${c.id}: acronym short`).toBeGreaterThan(0);
        expect(a.full.trim().length, `${c.id}: acronym full`).toBeGreaterThan(0);
      }
    }
  });
});

// Words that look like acronyms but are emphasis / scaffolding, not services.
// The content rule is "spell out every acronym on first use", so tech/service
// acronyms must live in the registry; only these plain-English words are exempt.
const ACRONYM_IGNORE = new Set([
  'AZ', 'BEST', 'MOST', 'LEAST', 'NOT', 'ONLY', 'ALL', 'AND', 'OR', 'BUT', 'IF',
  'THEN', 'TRUE', 'FALSE', 'YES', 'NO', 'EXCEPT', 'MUST', 'SHOULD', 'WILL', 'CAN',
  'NOTE', 'TIP', 'OK', 'TODO', 'FAQ', 'TWO',
]);

// Pull acronym-shaped tokens (2+ caps/digits, optional plural s) out of text.
function acronymsIn(text: string): string[] {
  const out: string[] = [];
  const re = /\b([A-Z][A-Z0-9]{1,})s?\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) out.push(m[1].toUpperCase());
  return out;
}

describe('Acronym expansion coverage', () => {
  it('every acronym used in a question has an expansion entry', () => {
    const registry = acronymRegistry();
    const offenders = new Set<string>();
    for (const q of ALL_QUESTIONS) {
      const text = [q.scenario, q.question, ...q.options.map((o) => o.text)].join(' ');
      for (const ac of acronymsIn(text)) {
        if (ACRONYM_IGNORE.has(ac)) continue;
        if (!registry.has(ac)) offenders.add(ac);
      }
    }
    expect(
      [...offenders],
      'These acronyms appear in questions but have no expansion in CONCEPTS. Register them (acronyms: [{short, full}]) or add to ACRONYM_IGNORE if they are plain words.'
    ).toEqual([]);
  });
});

describe('Humanizer voice regression guard', () => {
  it('no em dashes (\\u2014) anywhere in user-facing content', () => {
    const offenders: string[] = [];
    const scan = (label: string, data: unknown) => {
      for (const s of collectStrings(data)) {
        if (s.includes('\u2014')) offenders.push(`${label}: ${s}`);
      }
    };
    scan('QUIZ', QUIZ);
    scan('CASE_STUDIES', CASE_STUDIES);
    scan('PBQS', PBQS);
    scan('FLASHCARDS', FLASHCARDS);
    scan('CONCEPTS', CONCEPTS);
    expect(offenders).toEqual([]);
  });
});

describe('Domain blueprint', () => {
  it('declares the five AI-103 domains with weights and colors', () => {
    expect(DOMAINS).toHaveLength(5);
    const ids = DOMAINS.map((d) => d.id);
    expect(ids).toEqual(['plan-manage', 'genai-agents', 'vision', 'text', 'extraction']);
    for (const d of DOMAINS) {
      expect(d.weight).toMatch(/%$/);
      expect(d.color).toMatch(/^#/);
    }
  });
});
