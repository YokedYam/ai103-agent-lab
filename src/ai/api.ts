import type { ArchScenario, Cap, Requirement } from '../architect/types';
import { CATALOG } from '../architect/catalog';

// Client for the lab's own /api/architect Azure Function (same Azure OpenAI
// backend pattern as the portfolio's Johnny Copilot). The caller decides what
// to do when the server isn't there, so failures come back as values, not
// throws.
export type AiResult<T> = { ok: true; value: T } | { ok: false; status: number; message: string };

const ENDPOINT = '/api/architect';

// Caps that actually exist in the palette. AI output is filtered against this
// so a hallucinated capability can never make a scenario unsolvable.
const KNOWN_CAPS: Set<string> = new Set(CATALOG.flatMap((s) => s.caps));
const KNOWN_DOMAINS = new Set([
  'plan-manage',
  'genai-agents',
  'vision',
  'text',
  'extraction',
]);

async function post(body: unknown): Promise<AiResult<unknown>> {
  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, status: 0, message: "Couldn't reach the AI service." };
  }
  let data: { answer?: unknown; scenario?: unknown; error?: unknown } = {};
  try {
    data = await res.json();
  } catch {
    /* non-JSON error page (e.g. 404 HTML when the API isn't deployed) */
  }
  if (!res.ok) {
    const message =
      typeof data.error === 'string' && data.error
        ? data.error
        : res.status === 404 || res.status === 503
          ? 'The AI service is not available.'
          : `The AI service returned an error (HTTP ${res.status}).`;
    return { ok: false, status: res.status, message };
  }
  return { ok: true, value: data };
}

export async function requestReview(
  description: string,
  scenarioTitle: string | null,
): Promise<AiResult<string>> {
  const res = await post({ action: 'review', description, scenarioTitle });
  if (!res.ok) return res;
  const answer = (res.value as { answer?: unknown }).answer;
  if (typeof answer !== 'string' || !answer.trim()) {
    return { ok: false, status: 502, message: 'The AI service replied without any text.' };
  }
  return { ok: true, value: answer };
}

// Coerce whatever the model produced into a safe, solvable ArchScenario.
// Returns null if too little survives validation.
function sanitizeScenario(raw: unknown): ArchScenario | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const s = raw as Record<string, unknown>;
  if (typeof s.title !== 'string' || typeof s.brief !== 'string') return null;
  if (!Array.isArray(s.requirements)) return null;

  const requirements: Requirement[] = [];
  for (const r of s.requirements as Array<Record<string, unknown>>) {
    if (typeof r?.label !== 'string') continue;
    const anyOf = (Array.isArray(r.anyOf) ? r.anyOf : []).filter(
      (c): c is Cap => typeof c === 'string' && KNOWN_CAPS.has(c),
    );
    if (anyOf.length === 0) continue;
    requirements.push({
      id: `r${requirements.length + 1}`,
      label: r.label,
      anyOf,
      hint: typeof r.hint === 'string' ? r.hint : '',
    });
  }
  if (requirements.length < 3) return null;

  const avoid = (Array.isArray(s.avoid) ? s.avoid : [])
    .filter(
      (a): a is { cap: string; why: string } =>
        typeof a === 'object' &&
        a !== null &&
        typeof (a as Record<string, unknown>).cap === 'string' &&
        typeof (a as Record<string, unknown>).why === 'string' &&
        KNOWN_CAPS.has((a as Record<string, unknown>).cap as string),
    )
    .map((a) => ({ cap: a.cap as Cap, why: a.why }));

  return {
    id: `ai-${Date.now().toString(36)}`,
    title: s.title.slice(0, 80),
    domain: KNOWN_DOMAINS.has(s.domain as string)
      ? (s.domain as ArchScenario['domain'])
      : 'plan-manage',
    brief: s.brief.slice(0, 900),
    requirements: requirements.slice(0, 6),
    avoid: avoid.length > 0 ? avoid : undefined,
    reference:
      typeof s.reference === 'string' && s.reference
        ? s.reference
        : 'AI-generated scenario. Double-check the reasoning against Microsoft Learn.',
  };
}

export async function requestScenario(
  existingTitles: string[],
  idea?: string,
): Promise<AiResult<ArchScenario>> {
  const res = await post({
    action: 'scenario',
    existingTitles: existingTitles.slice(0, 30),
    ...(idea?.trim() ? { idea: idea.trim().slice(0, 400) } : {}),
  });
  if (!res.ok) {
    if (res.status === 404 || res.status === 503 || res.status === 0) {
      return {
        ok: false,
        status: res.status,
        message: "AI scenarios need the site's AI backend, which isn't live right now.",
      };
    }
    return res;
  }
  const scenario = sanitizeScenario((res.value as { scenario?: unknown }).scenario);
  if (!scenario) {
    return {
      ok: false,
      status: 502,
      message: 'The AI wrote an unusable scenario. Try again.',
    };
  }
  return { ok: true, value: scenario };
}
