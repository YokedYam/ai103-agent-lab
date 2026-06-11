import type { PlacedNode, Connection, ArchScenario } from './types';
import { CATALOG_BY_ID } from './catalog';
import { CONN_KINDS } from './connKinds';

// Turn the live canvas (placed services + connections + active scenario) into a
// plain-text brief. We send this text to the model rather than a screenshot:
// it's more accurate, works with any deployment, and avoids canvas tainting.
export function describeArchitecture(
  nodes: PlacedNode[],
  conns: Connection[],
  scenario: ArchScenario | null,
): string {
  const lines: string[] = [];

  if (scenario) {
    lines.push(`Scenario: ${scenario.title}`);
    lines.push(scenario.brief);
    lines.push('');
    lines.push('What the scenario asks for:');
    scenario.requirements.forEach((r) => lines.push(`- ${r.label}`));
    if (scenario.connections?.length) {
      lines.push('Expected wiring:');
      scenario.connections.forEach((c) => lines.push(`- ${c.label}`));
    }
    if (scenario.avoid?.length) {
      lines.push('Anti-patterns to avoid:');
      scenario.avoid.forEach((a) => lines.push(`- ${a.why}`));
    }
    lines.push('');
  }

  if (nodes.length === 0) {
    lines.push('The canvas is empty. No services have been placed yet.');
    return lines.join('\n');
  }

  lines.push(`Services on the canvas (${nodes.length}):`);
  nodes.forEach((n) => {
    const svc = CATALOG_BY_ID[n.serviceId];
    if (!svc) return;
    lines.push(`- ${svc.name} [${svc.category}]: ${svc.blurb}`);
  });
  lines.push('');

  if (conns.length === 0) {
    lines.push('Connections: none drawn yet. The services are not wired together.');
  } else {
    lines.push(`Connections (${conns.length}):`);
    conns.forEach((c) => {
      const from = CATALOG_BY_ID[nodes.find((n) => n.uid === c.from)?.serviceId ?? '']?.name;
      const to = CATALOG_BY_ID[nodes.find((n) => n.uid === c.to)?.serviceId ?? '']?.name;
      const kind = CONN_KINDS[c.kind]?.label ?? c.kind;
      lines.push(`- ${from ?? 'unknown'} to ${to ?? 'unknown'} (${kind})`);
    });
  }

  return lines.join('\n');
}
