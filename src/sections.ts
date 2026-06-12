// Navigation sections shared by the shell sidebar and the Home dashboard.
export type Section =
  | 'home'
  | 'store'
  | 'architect'
  | 'demos'
  | 'quiz'
  | 'cases'
  | 'pbqs'
  | 'flashcards'
  | 'portfolio';

export interface SectionMeta {
  id: Section;
  label: string;
}

export const SECTIONS: SectionMeta[] = [
  { id: 'home', label: 'Home' },
  { id: 'store', label: 'Agent Store' },
  { id: 'architect', label: 'Agent Builder' },
  { id: 'demos', label: 'Demos' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'cases', label: 'Case Studies' },
  { id: 'pbqs', label: 'PBQs' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'portfolio', label: 'Portfolio' },
];
