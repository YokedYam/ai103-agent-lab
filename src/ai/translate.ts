import type { ArchScenario } from '../architect/types';
import type { AiSettings } from './settings';
import { DEFAULT_API_VERSION } from './settings';

const SYSTEM_PROMPT = `You are an Azure AI engineer helping someone study for the AI-103 exam.
You'll get a structured description of an architecture diagram they built on a canvas. Explain it back to them in plain, friendly language a beginner can follow.

How to write:
- Use short paragraphs and contractions. Keep it human and plain.
- Never use em dashes. Use commas, periods, or parentheses instead.
- Walk through what each service does and how the pieces connect, like telling the story of a request moving through the system.
- Use a simple everyday analogy when it helps something click.

If a scenario is included, end with a clear verdict: does this diagram look like a complete solution for that scenario? Call out anything important that's missing or wired the wrong way, and say what to add to finish it.`;

export interface TranslateInput {
  description: string;
  scenario: ArchScenario | null;
}

// Calls the user's own Azure OpenAI chat completions endpoint directly from the
// browser. Errors are turned into plain-language guidance (CORS, auth, missing
// deployment) so the student knows what to fix.
export async function translateArchitecture(
  input: TranslateInput,
  settings: AiSettings,
): Promise<string> {
  const endpoint = settings.endpoint.trim().replace(/\/+$/, '');
  const apiVersion = settings.apiVersion.trim() || DEFAULT_API_VERSION;
  const url = `${endpoint}/openai/deployments/${encodeURIComponent(
    settings.deployment.trim(),
  )}/chat/completions?api-version=${encodeURIComponent(apiVersion)}`;

  const userContent = input.scenario
    ? `Here is the architecture I built. Explain it, then judge whether it's a complete solution for the scenario.\n\n${input.description}`
    : `Here is the architecture I built (free build, no scenario). Explain what it does and how the pieces fit together.\n\n${input.description}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': settings.apiKey.trim(),
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
        temperature: 0.4,
        max_tokens: 800,
      }),
    });
  } catch (err) {
    throw new Error(
      "Couldn't reach your Azure OpenAI endpoint. This is usually a CORS block (Azure OpenAI often won't allow direct browser calls), a network issue, or a typo in the endpoint. You may need to call it through a small proxy. Details: " +
        (err instanceof Error ? err.message : String(err)),
    );
  }

  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      detail = body?.error?.message ?? JSON.stringify(body);
    } catch {
      detail = await res.text().catch(() => '');
    }
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        `Azure OpenAI rejected the key (HTTP ${res.status}). Check the API key and that it belongs to this endpoint. ${detail}`,
      );
    }
    if (res.status === 404) {
      throw new Error(
        `Azure OpenAI couldn't find that deployment (HTTP 404). Check the deployment name and API version. ${detail}`,
      );
    }
    throw new Error(`Azure OpenAI returned HTTP ${res.status}. ${detail}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text || typeof text !== 'string') {
    throw new Error('Azure OpenAI replied, but there was no text in the response.');
  }
  return text.trim();
}
