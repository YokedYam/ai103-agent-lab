import type { QuizQuestion, Pbq, OrderingPbq, MatchingPbq, CategorySortPbq } from '../model';

// Client for /api/generate. Strictly button-triggered; failures come back as
// values so the UI shows a small message instead of throwing.
export type GenResult<T> = { ok: true; value: T } | { ok: false; message: string };

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

async function post(body: unknown): Promise<GenResult<Record<string, unknown>>> {
  let res: Response;
  try {
    res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, message: "Couldn't reach the AI service." };
  }
  let data: Record<string, unknown> = {};
  try {
    data = await res.json();
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok) {
    const message =
      typeof data.error === 'string' && data.error
        ? data.error
        : res.status === 404 || res.status === 503
          ? "The AI generator isn't available right now."
          : `The AI generator returned an error (HTTP ${res.status}).`;
    return { ok: false, message };
  }
  return { ok: true, value: data };
}

export async function generateSimilarQuestion(source: QuizQuestion): Promise<GenResult<QuizQuestion>> {
  const res = await post({
    action: 'question',
    source: {
      scenario: source.scenario,
      question: source.question,
      options: source.options.map((o) => o.text),
    },
  });
  if (!res.ok) return res;
  const raw = res.value.question as Record<string, unknown> | undefined;
  if (
    !raw ||
    typeof raw.question !== 'string' ||
    typeof raw.scenario !== 'string' ||
    !Array.isArray(raw.choices) ||
    raw.choices.length !== 4 ||
    typeof raw.answer !== 'number' ||
    raw.answer < 0 ||
    raw.answer >= 4 ||
    typeof raw.explanation !== 'string'
  ) {
    return { ok: false, message: 'The AI wrote an unusable question. Try again.' };
  }
  const choices = raw.choices as string[];
  return {
    ok: true,
    value: {
      id: uid('ai-q'),
      domain: source.domain,
      scenario: raw.scenario,
      question: raw.question,
      options: choices.map((text, i) => ({
        text,
        correct: i === raw.answer,
        whyRightOrWrong:
          i === raw.answer
            ? (raw.explanation as string)
            : 'A real capability, but not the fit here. ' + (raw.explanation as string),
      })),
      multiSelect: false,
      difficulty: 'exam',
      episodeRef: 'AI generated',
      explanation: raw.explanation as string,
      ai: true,
    },
  };
}

export async function generateSimilarPbq(source: Pbq): Promise<GenResult<Pbq>> {
  const res = await post({ action: 'pbq', source });
  if (!res.ok) return res;
  const raw = res.value.pbq as Record<string, unknown> | undefined;
  if (!raw || raw.kind !== source.kind) {
    return { ok: false, message: 'The AI wrote an unusable PBQ. Try again.' };
  }
  const base = {
    id: uid('ai-pbq'),
    domain: source.domain,
    title: String(raw.title || source.title),
    scenario: String(raw.scenario || ''),
    instruction: String(raw.instruction || ''),
    episodeRef: 'AI generated',
    ai: true as const,
  };
  if (source.kind === 'ordering') {
    const items = ((raw.items as Array<Record<string, string>>) ?? [])
      .filter((it) => it?.text)
      .map((it, i) => ({ id: `g${i}`, text: it.text }));
    if (items.length < 4) return { ok: false, message: 'The AI wrote an unusable PBQ. Try again.' };
    const pbq: OrderingPbq = { ...base, kind: 'ordering', items };
    return { ok: true, value: pbq };
  }
  if (source.kind === 'matching') {
    const options = (raw.options as string[]) ?? [];
    const prompts = ((raw.prompts as Array<Record<string, string>>) ?? [])
      .filter((p) => p?.text && p?.why && options.includes(p.correct))
      .map((p, i) => ({ id: `g${i}`, text: p.text, correct: p.correct, why: p.why }));
    if (options.length < 3 || prompts.length < 3) {
      return { ok: false, message: 'The AI wrote an unusable PBQ. Try again.' };
    }
    const pbq: MatchingPbq = { ...base, kind: 'matching', options, prompts };
    return { ok: true, value: pbq };
  }
  const categories = (raw.categories as string[]) ?? [];
  const items = ((raw.items as Array<Record<string, string>>) ?? [])
    .filter((it) => it?.text && it?.why && categories.includes(it.category))
    .map((it, i) => ({ id: `g${i}`, text: it.text, category: it.category, why: it.why }));
  if (categories.length < 2 || items.length < 4) {
    return { ok: false, message: 'The AI wrote an unusable PBQ. Try again.' };
  }
  const pbq: CategorySortPbq = { ...base, kind: 'category-sort', categories, items };
  return { ok: true, value: pbq };
}
