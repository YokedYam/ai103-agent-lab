import type {
  ArchScenario,
  Cap,
  ConnKind,
  Connection,
  PlacedNode,
  ValidationResult,
  RequirementResult,
} from './types';
import { CATALOG_BY_ID } from './catalog';
import { CONN_KINDS } from './connKinds';

// Capabilities present on the canvas, mapped to the service names providing
// them, so feedback can say which service satisfied a requirement.
function capsOnCanvas(nodes: PlacedNode[]): Map<Cap, string[]> {
  const map = new Map<Cap, string[]>();
  for (const n of nodes) {
    const svc = CATALOG_BY_ID[n.serviceId];
    if (!svc) continue;
    for (const c of svc.caps) {
      const list = map.get(c) ?? [];
      if (!list.includes(svc.name)) list.push(svc.name);
      map.set(c, list);
    }
  }
  return map;
}

// True when some node providing fromCap is wired (either direction) to some
// node providing toCap.
type WireStatus = 'match' | 'wrong-kind' | 'missing';

// Look at every node providing fromCap wired (either direction) to a node
// providing toCap. Returns whether such a link exists and, when a kind is
// required, whether the kind matches.
function wireStatus(
  nodes: PlacedNode[],
  conns: Connection[],
  fromCap: Cap,
  toCap: Cap,
  kind?: ConnKind
): WireStatus {
  const provides = (uid: string, cap: Cap) => {
    const svc = CATALOG_BY_ID[nodes.find((n) => n.uid === uid)?.serviceId ?? ''];
    return !!svc && svc.caps.includes(cap);
  };
  let anyLink = false;
  for (const c of conns) {
    const spansEnds =
      (provides(c.from, fromCap) && provides(c.to, toCap)) ||
      (provides(c.from, toCap) && provides(c.to, fromCap));
    if (!spansEnds) continue;
    anyLink = true;
    if (!kind || c.kind === kind) return 'match';
  }
  return anyLink ? 'wrong-kind' : 'missing';
}

export function validate(
  scenario: ArchScenario,
  nodes: PlacedNode[],
  conns: Connection[]
): ValidationResult {
  const caps = capsOnCanvas(nodes);

  const requirements: RequirementResult[] = scenario.requirements.map((req) => {
    const metBy: string[] = [];
    for (const cap of req.anyOf) {
      for (const name of caps.get(cap) ?? []) {
        if (!metBy.includes(name)) metBy.push(name);
      }
    }
    return { requirement: req, met: metBy.length > 0, metBy };
  });

  const connectionWarnings: string[] = [];
  for (const rule of scenario.connections ?? []) {
    // Only check wiring once both ends actually exist on the canvas.
    const fromPresent = (caps.get(rule.fromCap) ?? []).length > 0;
    const toPresent = (caps.get(rule.toCap) ?? []).length > 0;
    if (!fromPresent || !toPresent) continue;
    const status = wireStatus(nodes, conns, rule.fromCap, rule.toCap, rule.kind);
    if (status === 'missing') {
      connectionWarnings.push(rule.label);
    } else if (status === 'wrong-kind' && rule.kind) {
      connectionWarnings.push(
        `${rule.label} Use a ${CONN_KINDS[rule.kind].short.toLowerCase()} connection here.`
      );
    }
  }

  const avoidWarnings: string[] = [];
  for (const a of scenario.avoid ?? []) {
    if ((caps.get(a.cap) ?? []).length > 0) avoidWarnings.push(a.why);
  }

  const metCount = requirements.filter((r) => r.met).length;
  const score = requirements.length
    ? Math.round((metCount / requirements.length) * 100)
    : 0;
  const complete = metCount === requirements.length && requirements.length > 0;

  return { complete, requirements, connectionWarnings, avoidWarnings, score };
}
