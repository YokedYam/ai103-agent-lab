import { describe, it, expect } from 'vitest';
import { validate } from './validate';
import { SCENARIOS } from './scenarios';
import type { Connection, PlacedNode } from './types';

const scenario = SCENARIOS.find((s) => s.id === 'hr-rag-agent')!;

// Place one node per component the RAG agent scenario needs.
const SERVICE_IDS = ['llm', 'agent-service', 'embeddings', 'ai-search', 'blob-docs', 'groundedness', 'managed-identity'];
const nodes: PlacedNode[] = SERVICE_IDS.map((serviceId, i) => ({
  uid: `n${i}`,
  serviceId,
  x: i * 120,
  y: 0,
}));
const id = (sid: string) => nodes.find((n) => n.serviceId === sid)!.uid;

const link = (from: string, to: string, kind: Connection['kind']): Connection => ({
  id: `${from}-${to}-${kind}`,
  from: id(from),
  to: id(to),
  kind,
});

describe('validate (kind-aware)', () => {
  it('marks every requirement met once all components are placed', () => {
    const r = validate(scenario, nodes, []);
    expect(r.complete).toBe(true);
    expect(r.score).toBe(100);
  });

  it('warns when required wiring is missing', () => {
    const r = validate(scenario, nodes, []);
    expect(r.connectionWarnings.length).toBeGreaterThan(0);
  });

  it('flags a wrong connection kind between the agent and the retrieval store', () => {
    const conns = [link('agent-service', 'ai-search', 'data'), link('blob-docs', 'embeddings', 'data')];
    const r = validate(scenario, nodes, conns);
    const wireWarn = r.connectionWarnings.find((w) => w.toLowerCase().includes('grounding'));
    expect(wireWarn).toBeTruthy();
  });

  it('accepts the correct grounding link between the agent and the retrieval store', () => {
    const conns = [link('agent-service', 'ai-search', 'network'), link('blob-docs', 'embeddings', 'data')];
    const r = validate(scenario, nodes, conns);
    expect(r.connectionWarnings).toEqual([]);
  });

  it('warns about anti-pattern components', () => {
    const withWeb: PlacedNode[] = [...nodes, { uid: 'web', serviceId: 'web-search', x: 0, y: 200 }];
    const r = validate(scenario, withWeb, []);
    expect(r.avoidWarnings.length).toBe(1);
  });
});
