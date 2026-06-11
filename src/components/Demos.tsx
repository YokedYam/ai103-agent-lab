import { useState } from 'react';
import { DEMOS } from '../demos';
import { domainName } from '../study';
import { EmptyState } from './EmptyState';
import { ArrowLeft } from '../icons';

export function Demos({ onVisited }: { onVisited: (id: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (DEMOS.length === 0) {
    return (
      <EmptyState title="No demos yet" module="src/demos/index.ts">
        The 12 interactive demos are the soul of the lab: the compute decision tree, load balancer
        2x2, hub-and-spoke builder, storage redundancy ladder, and more. Register{' '}
        <code>Demo</code> components in <code>src/demos/index.ts</code>.
      </EmptyState>
    );
  }

  const open = DEMOS.find((d) => d.id === openId);

  if (open) {
    const Component = open.component;
    return (
      <div>
        <button className="back-link" onClick={() => setOpenId(null)}>
          <ArrowLeft size={14} /> All demos
        </button>
        <h2 style={{ marginBottom: 12 }}>{open.title}</h2>
        <div className="card card-pad">
          <Component />
        </div>
      </div>
    );
  }

  return (
    <div className="list">
      {DEMOS.map((d) => (
        <button
          key={d.id}
          className="list-card"
          onClick={() => {
            setOpenId(d.id);
            onVisited(d.id);
          }}
        >
          <span className="lc-tag">{domainName(d.domain)}</span>
          <h3>{d.title}</h3>
          <span className="badge">Interactive demo</span>
        </button>
      ))}
    </div>
  );
}
