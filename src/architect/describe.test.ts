import { describe, it, expect } from 'vitest';
import { describeArchitecture } from './describe';
import { CATALOG } from './catalog';
import type { PlacedNode, Connection } from './types';

describe('describeArchitecture', () => {
  it('reports an empty canvas', () => {
    const out = describeArchitecture([], [], null);
    expect(out).toMatch(/empty/i);
  });

  it('lists placed services and their connections', () => {
    const a = CATALOG[0];
    const b = CATALOG[1];
    const nodes: PlacedNode[] = [
      { uid: 'n1', serviceId: a.id, x: 0, y: 0 },
      { uid: 'n2', serviceId: b.id, x: 160, y: 0 },
    ];
    const conns: Connection[] = [{ id: 'c1', from: 'n1', to: 'n2', kind: 'data' }];
    const out = describeArchitecture(nodes, conns, null);
    expect(out).toContain(a.name);
    expect(out).toContain(b.name);
    expect(out).toContain('Connections (1)');
    expect(out).toContain(`${a.name} to ${b.name}`);
  });

  it('has no em dashes in its output', () => {
    const a = CATALOG[0];
    const nodes: PlacedNode[] = [{ uid: 'n1', serviceId: a.id, x: 0, y: 0 }];
    const out = describeArchitecture(nodes, [], null);
    expect(out).not.toContain('\u2014');
  });
});
