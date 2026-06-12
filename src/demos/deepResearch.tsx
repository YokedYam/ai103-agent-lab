import { useState } from 'react';
import type { Demo } from '../model';

// Inside a deep research agent: the pattern behind ChatGPT deep research and
// Claude's research mode. These agents run 5 to 30 minutes unattended, browse
// dozens of sources, and return a cited report. The stages map cleanly onto
// Foundry building blocks, which is why it makes a good study walkthrough.

interface Stage {
  id: string;
  label: string;
  side: 'plan' | 'run';
  text: string;
  detail: string;
}

const STAGES: Stage[] = [
  {
    id: 'clarify',
    label: '1 · Clarify the brief',
    side: 'plan',
    text: 'The agent asks scoping questions before it burns any time: which markets, which years, how deep?',
    detail:
      'One clarifying round up front beats thirty minutes of research aimed at the wrong question. In Foundry terms this is just the agent instructions doing their job: require a scoped brief before starting work.',
  },
  {
    id: 'plan',
    label: '2 · Plan and decompose',
    side: 'plan',
    text: 'A reasoning model breaks the brief into sub-questions and decides what evidence would answer each one.',
    detail:
      'This is where reasoning models earn their cost: multi-step planning, not just generation. The plan is a living document; it gets revised as evidence comes in.',
  },
  {
    id: 'fanout',
    label: '3 · Fan out searches',
    side: 'run',
    text: 'The agent fires many web searches in parallel, one per sub-question, instead of browsing one tab like a human.',
    detail:
      'That is the concurrent orchestration pattern inside one agent. In Foundry the web grounding tool provides the live searches; the agent loops over results, opening what looks credible.',
  },
  {
    id: 'read',
    label: '4 · Read and verify',
    side: 'run',
    text: 'It opens dozens of pages, extracts claims, and cross-checks them against each other.',
    detail:
      'The quality move is verification: a claim that appears in one blog post is a lead, a claim confirmed by three independent sources is a finding. Source quality ranking is what separates deep research from a long summary.',
  },
  {
    id: 'iterate',
    label: '5 · Notice gaps, loop back',
    side: 'run',
    text: 'Where the evidence is thin or contradictory, the agent generates new searches and goes around again.',
    detail:
      'This loop is why runs take minutes, not seconds. It is also where budgets matter: real systems cap iterations and tokens, the same quota thinking the exam tests under plan-and-manage.',
  },
  {
    id: 'synthesize',
    label: '6 · Synthesize with citations',
    side: 'run',
    text: 'A final pass writes the report: structured sections, every claim tied to a source link.',
    detail:
      'Citations are not decoration, they are the groundedness contract. The same idea you drill in RAG: answers must trace back to retrieved evidence. Code interpreter can chart the numbers it gathered.',
  },
  {
    id: 'review',
    label: '7 · Self-review before delivery',
    side: 'run',
    text: 'The agent critiques its own draft against the brief, then delivers: a cited report, 5 to 30 minutes after you asked.',
    detail:
      'In production you would wire evaluations here: groundedness and relevance evaluators scoring the report before a human ever sees it. Autonomy without evaluation is how agents ship confident nonsense.',
  },
];

function DeepResearchDemo() {
  const [step, setStep] = useState(0);
  const stage = STAGES[step];
  return (
    <div className="rag-demo">
      <p className="demo-intro">
        Deep research agents (ChatGPT deep research, Claude research) are the most capable
        research systems shipping today. Walk the loop they all share and map each stage to the
        Foundry pieces you already know.
      </p>
      <div className="rag-track">
        {STAGES.map((s, i) => (
          <button
            key={s.id}
            className={
              'rag-stage' +
              (i === step ? ' active' : '') +
              (i < step ? ' done' : '') +
              (s.side === 'run' ? ' query' : '')
            }
            onClick={() => setStep(i)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="rag-detail card card-pad">
        <span className={'rag-side ' + (stage.side === 'plan' ? 'ingest' : 'query')}>
          {stage.side === 'plan' ? 'Planning (before the run)' : 'Autonomous run (no human steering)'}
        </span>
        <h3>{stage.text}</h3>
        <p>{stage.detail}</p>
        <div className="q-actions">
          <button className="btn" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Back
          </button>
          <button
            className="btn primary"
            disabled={step === STAGES.length - 1}
            onClick={() => setStep((s) => s + 1)}
          >
            Next stage
          </button>
        </div>
      </div>
      <div className="demo-teachback">
        <strong>Teach it back:</strong> a deep research agent is plan, fan out, verify, loop,
        synthesize with citations. Foundry mapping: reasoning model for the plan, web grounding
        tool for the searches, code interpreter for the numbers, evaluations on the way out.
      </div>
    </div>
  );
}

export const demo: Demo = {
  id: 'deep-research-agent',
  title: 'Inside a deep research agent',
  domain: 'genai-agents',
  component: DeepResearchDemo,
};
