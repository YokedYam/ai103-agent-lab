import type { QuizQuestion } from './model';
import { PLAN_MANAGE_QUIZ } from './quiz/planManage';
import { GENAI_AGENTS_QUIZ } from './quiz/genaiAgents';
import { VISION_QUIZ, TEXT_QUIZ, EXTRACTION_QUIZ } from './quiz/visionTextExtraction';

// Scenario MCQs and multi-selects at real exam difficulty. Every question
// hides its deciding constraint in the scenario; wrong answers are real
// Azure capabilities used out of place. Aggregated weighted by the AI-103
// blueprint: Plan & Manage 25-30, GenAI & Agents 30-35, the rest 10-15 each.
export const QUIZ: QuizQuestion[] = [
  ...PLAN_MANAGE_QUIZ,
  ...GENAI_AGENTS_QUIZ,
  ...VISION_QUIZ,
  ...TEXT_QUIZ,
  ...EXTRACTION_QUIZ,
];
