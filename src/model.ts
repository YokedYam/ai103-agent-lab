import type { ComponentType } from 'react';

// ---------------------------------------------------------------------------
// AI-103 exam domains. Ids are stable keys used by every data module and by
// the localStorage progress store, so renaming one is a breaking change.
// ---------------------------------------------------------------------------
export type Domain =
  | 'plan-manage'
  | 'genai-agents'
  | 'vision'
  | 'text'
  | 'extraction';

// An acronym and its full expansion. The non-negotiable content rule: every
// acronym is spelled out in full on first use everywhere, so each one a
// question leans on must be registered on a Concept here.
export interface Acronym {
  short: string;
  full: string;
}

export interface Concept {
  id: string;
  title: string;
  domain: Domain;
  summary: string;
  acronyms: Acronym[];
}

// One answer option. Every option carries its own rationale so an explanation
// can state why the winner wins AND why each loser loses.
export interface QuizOption {
  text: string;
  correct: boolean;
  whyRightOrWrong: string;
}

export type Difficulty = 'exam';

export interface QuizQuestion {
  id: string;
  domain: Domain;
  // The setup that hides the killer constraint (cost, RPO number, compliance,
  // licensing, region) that decides the winner.
  scenario: string;
  question: string;
  options: QuizOption[];
  multiSelect: boolean;
  difficulty: Difficulty;
  episodeRef: string; // e.g. "Ep 3"
  // Optional big-picture reasoning shown in the post-answer feedback panel,
  // on top of the per-option rationales (which always render).
  explanation?: string;
  // True for questions generated at runtime by the AI button.
  ai?: boolean;
}

// A mini case study: a shared background followed by chained questions, like
// the real exam's BlueRock / ApexCore / IronClad sets.
export interface CaseStudy {
  id: string;
  title: string;
  domain: Domain;
  background: string;
  questions: QuizQuestion[];
}

// ---------------------------------------------------------------------------
// Performance-Based Questions. Discriminated union on `kind`.
// ---------------------------------------------------------------------------
export type PbqKind = 'ordering' | 'matching' | 'category-sort';

interface PbqBase {
  id: string;
  title: string;
  domain: Domain;
  scenario: string;
  instruction: string;
  episodeRef?: string;
  // True for PBQs generated at runtime by the AI button.
  ai?: boolean;
}

// Put the steps in their correct sequence.
export interface OrderingPbq extends PbqBase {
  kind: 'ordering';
  items: { id: string; text: string }[]; // stored in CORRECT order
}

// Match each prompt to the right option.
export interface MatchingPbq extends PbqBase {
  kind: 'matching';
  options: string[];
  prompts: { id: string; text: string; correct: string; why: string }[];
}

// Sort each item into the category it belongs to.
export interface CategorySortPbq extends PbqBase {
  kind: 'category-sort';
  categories: string[];
  items: { id: string; text: string; category: string; why: string }[];
}

export type Pbq = OrderingPbq | MatchingPbq | CategorySortPbq;

export interface Flashcard {
  id: string;
  domain: Domain;
  front: string;
  back: string;
}

// An interactive demo. `component` is a self-contained React component that
// renders the visualization for the matching demo theme.
export interface Demo {
  id: string;
  title: string;
  domain: Domain;
  component: ComponentType;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}
