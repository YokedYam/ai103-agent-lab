import type { Demo } from '../model';
import { demo as ragPipeline } from './ragPipeline';
import { demo as orchestration } from './orchestration';
import { demo as deepResearch } from './deepResearch';
import { demo as computerUse } from './computerUse';

// Interactive walkthroughs of the patterns AI-103 tests. The RAG pipeline is
// first because the beta exam review said to know it cold; the rest cover the
// agent capabilities that define the current generation: orchestration
// patterns, deep research, and computer use.
export const DEMOS: Demo[] = [ragPipeline, orchestration, deepResearch, computerUse];
