import { useState } from 'react';
import type { Demo } from '../model';

// The five multi-agent orchestration patterns from Microsoft Agent Framework
// (the layer under Foundry workflows). The exam blueprint names multi-agent
// orchestration directly, so this is judgment worth drilling: given a job,
// which pattern fits?

interface Pattern {
  id: string;
  name: string;
  diagram: React.ReactNode;
  what: string;
  when: string;
  real: string;
}

const A = ({ children }: { children: React.ReactNode }) => (
  <span className="orc-box agent">{children}</span>
);
const B = ({ children }: { children: React.ReactNode }) => (
  <span className="orc-box">{children}</span>
);
const Arrow = () => (
  <span className="orc-arrow" aria-hidden="true">
    →
  </span>
);

const PATTERNS: Pattern[] = [
  {
    id: 'sequential',
    name: 'Sequential',
    diagram: (
      <div className="orc-diagram">
        <B>Input</B>
        <Arrow />
        <A>Researcher</A>
        <Arrow />
        <A>Writer</A>
        <Arrow />
        <A>Reviewer</A>
        <Arrow />
        <B>Result</B>
      </div>
    ),
    what: 'A pipeline. Each agent processes the task in turn and passes its output to the next one.',
    when: 'Use it when each step builds on the previous one and the order never changes: research, then write, then review.',
    real: 'This is the default Foundry workflow template, and the shape of the market research workflow in the Agent Builder.',
  },
  {
    id: 'concurrent',
    name: 'Concurrent',
    diagram: (
      <div className="orc-diagram">
        <B>Input</B>
        <Arrow />
        <div className="orc-stack">
          <A>Legal review</A>
          <A>Brand review</A>
          <A>Accessibility review</A>
        </div>
        <Arrow />
        <B>Aggregate</B>
      </div>
    ),
    what: 'Fan out. Several agents work on the same input independently and in parallel, then the results get collected and merged.',
    when: 'Use it when the perspectives are independent, so running them one after another would just waste time.',
    real: 'A deep research agent fans out its web searches the same way: many queries at once, one synthesis at the end.',
  },
  {
    id: 'handoff',
    name: 'Handoff',
    diagram: (
      <div className="orc-diagram">
        <A>Triage agent</A>
        <Arrow />
        <div className="orc-stack">
          <A>Billing agent</A>
          <A>Outage agent</A>
          <A>Returns agent</A>
        </div>
      </div>
    ),
    what: 'Agents transfer control to one another based on context. Whoever is best suited owns the conversation from there.',
    when: 'Use it for support-desk shapes: the topic decides the owner, and it can change mid-conversation.',
    real: 'Customer support triage is the textbook case: a billing question and an outage report need different experts.',
  },
  {
    id: 'group-chat',
    name: 'Group chat',
    diagram: (
      <div className="orc-diagram">
        <B>Moderator</B>
        <Arrow />
        <div className="orc-stack">
          <A>Writer</A>
          <A>Critic</A>
          <A>Fact checker</A>
        </div>
        <Arrow />
        <B>Rounds until done</B>
      </div>
    ),
    what: 'Agents share one conversation over multiple rounds. An orchestrator decides who speaks next, and everyone sees the thread.',
    when: 'Use it when agents should react to each other: drafting and critiquing, debating options, refining over rounds.',
    real: 'Group chat ships as a Foundry workflow type, next to Sequential and Human in Loop, in the portal Create menu.',
  },
  {
    id: 'magentic',
    name: 'Magentic',
    diagram: (
      <div className="orc-diagram">
        <A>Manager (plans + replans)</A>
        <Arrow />
        <div className="orc-stack">
          <A>Web surfer</A>
          <A>Coder</A>
          <A>File reader</A>
        </div>
      </div>
    ),
    what: 'A manager agent builds the plan dynamically, delegates to specialists, watches progress, and replans when stuck. Based on the Magentic-One system.',
    when: 'Use it for open-ended tasks where you cannot script the steps in advance and the plan has to evolve.',
    real: 'Perplexity Computer works this way at product scale: it routes each subtask to whichever of 19+ models fits best and runs for hours.',
  },
];

interface DrillCase {
  id: string;
  text: string;
  answer: string;
  why: string;
}

const CASES: DrillCase[] = [
  {
    id: 'invoice',
    text: 'Each invoice must be validated, then posted to the ledger, then confirmed to the vendor. The order is fixed and every step needs the previous output.',
    answer: 'sequential',
    why: 'A fixed order where each step consumes the previous output is the sequential pipeline. Nothing here needs parallelism or dynamic routing.',
  },
  {
    id: 'review',
    text: 'A draft press release needs legal, brand, and accessibility reviews. The reviews do not depend on each other and the deadline is tight.',
    answer: 'concurrent',
    why: 'Independent perspectives on the same input, time pressure: fan out concurrently and aggregate. Sequential would triple the wait for no benefit.',
  },
  {
    id: 'support',
    text: 'A support assistant gets mixed questions. Billing disputes should go to a billing expert, outages to an incident expert, and the topic can shift mid-conversation.',
    answer: 'handoff',
    why: 'Context decides the owner and ownership moves during the conversation. That transfer of control is exactly what handoff does.',
  },
  {
    id: 'campaign',
    text: 'A writer agent drafts campaign copy, a critic pushes back, and a fact checker interjects, over several rounds, until a moderator calls it done.',
    answer: 'group-chat',
    why: 'Multiple rounds, shared context, an orchestrator choosing the next speaker: group chat. The agents react to each other, not just to the input.',
  },
  {
    id: 'sales',
    text: '"Figure out why European sales dropped last quarter." The agent may need web research, spreadsheet analysis, and internal files, and nobody can script the steps in advance.',
    answer: 'magentic',
    why: 'Open-ended, dynamic planning across web, code, and files with replanning when a path dead-ends: that is the magentic pattern from Magentic-One.',
  },
];

function OrchestrationDemo() {
  const [pattern, setPattern] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});

  const p = PATTERNS[pattern];

  return (
    <div className="rag-demo">
      <p className="demo-intro">
        Microsoft Agent Framework gives Foundry five ways to coordinate agents. The exam wants you
        to pick the right one from a scenario, so learn the shapes first, then drill below.
      </p>

      <div className="rag-track">
        {PATTERNS.map((pt, i) => (
          <button
            key={pt.id}
            className={'rag-stage' + (i === pattern ? ' active' : '')}
            onClick={() => setPattern(i)}
          >
            {pt.name}
          </button>
        ))}
      </div>

      <div className="rag-detail card card-pad">
        <h3>{p.name}</h3>
        {p.diagram}
        <p>{p.what}</p>
        <p>
          <strong>Reach for it when:</strong> {p.when}
        </p>
        <p className="orc-meta">{p.real}</p>
      </div>

      <div className="card card-pad">
        <h3>Which pattern fits?</h3>
        {CASES.map((c) => {
          const picked = picks[c.id];
          return (
            <div key={c.id} className="orc-case">
              <p className="qf-text">{c.text}</p>
              <div className="orc-picks">
                {PATTERNS.map((pt) => {
                  const cls =
                    picked && pt.id === c.answer
                      ? 'orc-pick ok'
                      : picked === pt.id
                        ? 'orc-pick bad'
                        : 'orc-pick';
                  return (
                    <button
                      key={pt.id}
                      className={cls}
                      disabled={!!picked}
                      onClick={() => setPicks((m) => ({ ...m, [c.id]: pt.id }))}
                    >
                      {pt.name}
                    </button>
                  );
                })}
              </div>
              {picked && <div className="orc-why">{c.why}</div>}
            </div>
          );
        })}
      </div>

      <div className="demo-teachback">
        <strong>Teach it back:</strong> fixed order is sequential, independent fan-out is
        concurrent, topic-owns-the-conversation is handoff, rounds-of-debate is group chat, and
        open-ended dynamic planning is magentic.
      </div>
    </div>
  );
}

export const demo: Demo = {
  id: 'orchestration-patterns',
  title: 'Pick the multi-agent orchestration pattern',
  domain: 'genai-agents',
  component: OrchestrationDemo,
};
