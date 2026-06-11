import type { Demo } from '../model';
import { demo as ragPipeline } from './ragPipeline';

// Interactive walkthroughs of the patterns AI-103 tests. The RAG pipeline is
// first because the beta exam review said to know it cold. More to come.
export const DEMOS: Demo[] = [ragPipeline];
