// Shared metadata + helpers for the study modes, plus a localStorage-backed
// progress store. Concept ids and domain ids match the data modules so any
// card, question, or PBQ can deep-link a learner to the matching demo.
import { useCallback, useEffect, useState } from 'react';
import type { Domain } from './model';
import { CONCEPTS } from './conceptData';

export interface DomainMeta {
  id: Domain;
  // Full Microsoft skill-area name.
  name: string;
  // Short label for chips and tiles.
  shortName: string;
  // Real exam weight, as published by Microsoft.
  weight: string;
  // A color from the Azure palette for accents.
  color: string;
  // Source episodes from the 15-part Learn series.
  episodes: number[];
}

// AI-103 measured skills, weighted by the official study guide (April 16, 2026).
export const DOMAINS: DomainMeta[] = [
  {
    id: 'plan-manage',
    name: 'Plan and manage an Azure AI solution',
    shortName: 'Plan & Manage',
    weight: '25-30%',
    color: '#5B5FC7',
    episodes: [2, 3, 4, 5, 6, 7],
  },
  {
    id: 'genai-agents',
    name: 'Implement generative AI and agentic solutions',
    shortName: 'GenAI & Agents',
    weight: '30-35%',
    color: '#0F6CBD',
    episodes: [1, 2, 5, 7],
  },
  {
    id: 'vision',
    name: 'Implement computer vision solutions',
    shortName: 'Computer Vision',
    weight: '10-15%',
    color: '#038387',
    episodes: [1, 5],
  },
  {
    id: 'text',
    name: 'Implement text analysis solutions',
    shortName: 'Text Analysis',
    weight: '10-15%',
    color: '#CA5010',
    episodes: [1],
  },
  {
    id: 'extraction',
    name: 'Implement information extraction solutions',
    shortName: 'Info Extraction',
    weight: '10-15%',
    color: '#C239B3',
    episodes: [1],
  },
];

// Official AI-103 references per domain. Quiz and PBQ feedback link here so a
// miss always points at the real study material.
export const DOMAIN_LEARN_PATHS: Record<Domain, string> = {
  'plan-manage':
    'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103',
  'genai-agents': 'https://learn.microsoft.com/en-us/azure/ai-services/openai/',
  vision: 'https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/',
  text: 'https://learn.microsoft.com/en-us/azure/ai-services/language-service/',
  extraction: 'https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/',
};

export const domainMeta = (id: Domain): DomainMeta | undefined => DOMAINS.find((d) => d.id === id);
export const domainName = (id: Domain): string => domainMeta(id)?.shortName ?? id;
export const domainColor = (id: Domain): string => domainMeta(id)?.color ?? '#0078D4';

// ---------------------------------------------------------------------------
// Acronym registry. Built from every Concept's acronyms list. The content test
// uses this to enforce that any acronym a question leans on is spelled out.
// ---------------------------------------------------------------------------
export function acronymRegistry(): Map<string, string> {
  const map = new Map<string, string>();
  for (const c of CONCEPTS) {
    for (const a of c.acronyms) map.set(a.short.toUpperCase(), a.full);
  }
  return map;
}

// ---------------------------------------------------------------------------
// Progress store (localStorage). Drives the Home dashboard tiles.
// ---------------------------------------------------------------------------
export interface ProgressState {
  quizAnswered: number;
  quizCorrect: number;
  // Per-domain answered/correct tallies drive the weakest-domain callout.
  domainAnswered: Partial<Record<Domain, number>>;
  domainCorrect: Partial<Record<Domain, number>>;
  flashcardsSeen: string[];
  pbqCompleted: string[];
  caseCompleted: string[];
  demosVisited: string[];
  architectSolved: string[];
}

const STORAGE_KEY = 'ai103-progress-v1';

export function emptyProgress(): ProgressState {
  return {
    quizAnswered: 0,
    quizCorrect: 0,
    domainAnswered: {},
    domainCorrect: {},
    flashcardsSeen: [],
    pbqCompleted: [],
    caseCompleted: [],
    demosVisited: [],
    architectSolved: [],
  };
}

export function loadProgress(): ProgressState {
  if (typeof localStorage === 'undefined') return emptyProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...emptyProgress(), ...(JSON.parse(raw) as Partial<ProgressState>) };
  } catch {
    // Corrupt or unavailable storage: fall back to a clean slate.
  }
  return emptyProgress();
}

export function saveProgress(p: ProgressState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Ignore quota / private-mode errors; progress is a nicety, not critical.
  }
}

// React hook: returns the current progress and a setter that persists on write.
export function useProgress(): [ProgressState, (next: Partial<ProgressState>) => void, () => void] {
  const [state, setState] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    saveProgress(state);
  }, [state]);

  const update = useCallback((next: Partial<ProgressState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const reset = useCallback(() => setState(emptyProgress()), []);

  return [state, update, reset];
}

// Add an id to a string-array progress field without duplicates.
export const addUnique = (list: string[], id: string): string[] =>
  list.includes(id) ? list : [...list, id];

// Per-domain quiz accuracy (0-100), or null when the domain is untouched.
export function domainAccuracy(p: ProgressState, id: Domain): number | null {
  const answered = p.domainAnswered[id] ?? 0;
  if (answered === 0) return null;
  return Math.round(((p.domainCorrect[id] ?? 0) / answered) * 100);
}

// The domain with the lowest accuracy among those the learner has attempted,
// used for the Home dashboard's "drill this" callout.
export function weakestDomain(p: ProgressState): { id: Domain; accuracy: number } | null {
  let weakest: { id: Domain; accuracy: number } | null = null;
  for (const d of DOMAINS) {
    const acc = domainAccuracy(p, d.id);
    if (acc === null) continue;
    if (!weakest || acc < weakest.accuracy) weakest = { id: d.id, accuracy: acc };
  }
  return weakest;
}
