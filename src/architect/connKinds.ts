import type { ConnKind } from './types';

// Visual + semantic definition for each connection kind. These mirror how a
// real architecture diagram uses different line styles: a solid arrow for a
// request, a thick line for a network path, a dotted line for identity, a
// dashed line for async events, and a fine dotted line for telemetry.
export interface ConnKindDef {
  id: ConnKind;
  label: string;
  short: string;
  color: string;
  // SVG stroke-dasharray. Empty string means a solid line.
  dash: string;
  width: number;
  // Arrowhead at the end (true) or a plain line (false).
  arrow: boolean;
  // Network paths read both ways, so they also get a head at the start.
  biArrow?: boolean;
  hint: string;
}

export const CONN_KINDS: Record<ConnKind, ConnKindDef> = {
  data: {
    id: 'data',
    label: 'Data / request flow',
    short: 'Data',
    color: '#0078d4',
    dash: '',
    width: 2,
    arrow: true,
    hint: 'A request or data path, like a user prompt reaching a model or an agent calling a tool.',
  },
  network: {
    id: 'network',
    label: 'Grounding / retrieval',
    short: 'Grounding',
    color: '#038387',
    dash: '',
    width: 3.25,
    arrow: true,
    biArrow: true,
    hint: 'A grounding or retrieval path: an agent pulling from a knowledge store, vector index, or Foundry IQ connection.',
  },
  identity: {
    id: 'identity',
    label: 'Identity / auth',
    short: 'Identity',
    color: '#8661c5',
    dash: '2 5',
    width: 2,
    arrow: true,
    hint: 'An identity path: managed identity, Entra ID tokens, or keyless DefaultAzureCredential access.',
  },
  event: {
    id: 'event',
    label: 'Trigger / async',
    short: 'Event',
    color: '#ca5010',
    dash: '8 5',
    width: 2,
    arrow: true,
    hint: 'A trigger or asynchronous handoff: an event kicking off an agent, or one agent delegating to another.',
  },
  monitor: {
    id: 'monitor',
    label: 'Telemetry / monitor',
    short: 'Monitor',
    color: '#5c2d91',
    dash: '1 4',
    width: 1.75,
    arrow: true,
    hint: 'Telemetry: traces, token analytics, safety signals, or evaluations flowing to a monitoring sink.',
  },
};

// Display order for pickers.
export const CONN_KIND_ORDER: ConnKind[] = ['data', 'network', 'identity', 'event', 'monitor'];
