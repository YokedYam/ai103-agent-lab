// Azure OpenAI connection details. The student enters their own resource so
// usage bills to their account. The values are stored ONLY in this browser's
// localStorage and are never committed or sent anywhere except their own
// Azure OpenAI endpoint.
export interface AiSettings {
  endpoint: string;
  deployment: string;
  apiVersion: string;
  apiKey: string;
}

const KEY = 'ai103-aoai-v1';

export const DEFAULT_API_VERSION = '2024-08-01-preview';

export function loadAiSettings(): AiSettings {
  const base: AiSettings = {
    endpoint: '',
    deployment: '',
    apiVersion: DEFAULT_API_VERSION,
    apiKey: '',
  };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AiSettings>;
    return { ...base, ...parsed };
  } catch {
    return base;
  }
}

export function saveAiSettings(s: AiSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function aiConfigured(s: AiSettings): boolean {
  return Boolean(s.endpoint.trim() && s.deployment.trim() && s.apiKey.trim());
}
