import { useState } from 'react';
import type { Demo } from '../model';

// How a computer-use agent works: the see-think-act loop behind OpenAI's
// Operator (browser-native) and Claude's computer use (full desktop), and the
// computer-use tool in Azure OpenAI. Vision-based UI control plus the safety
// gates that make it shippable.

interface Stage {
  id: string;
  label: string;
  side: 'setup' | 'loop';
  text: string;
  detail: string;
}

const STAGES: Stage[] = [
  {
    id: 'goal',
    label: '1 · Get a goal, not a script',
    side: 'setup',
    text: '"Book the 9am flight to Dallas and expense it." No selectors, no recorded macro, just the goal.',
    detail:
      'Older UI automation broke whenever a button moved because it was keyed to pixel positions or element ids. A computer-use agent is given the outcome and works the interface like a person would.',
  },
  {
    id: 'screenshot',
    label: '2 · See: take a screenshot',
    side: 'loop',
    text: 'The agent captures the current screen. That image is its only window into the world.',
    detail:
      'Every iteration starts with fresh pixels. No DOM access, no API shortcut: if a human could not see it on screen, the agent cannot either. This is what makes the approach general across any app.',
  },
  {
    id: 'understand',
    label: '3 · Understand the UI',
    side: 'loop',
    text: 'A multimodal model reads the screenshot: buttons, fields, prices, error banners, and where things sit.',
    detail:
      'This is the vision skill from the exam doing real work: the model grounds "the blue Confirm button under the fare summary" to coordinates. UI changes do not break it because it re-reads the screen every cycle.',
  },
  {
    id: 'decide',
    label: '4 · Think: pick one action',
    side: 'loop',
    text: 'Given the goal, the history, and what it sees, the model picks the next small action: click, type, scroll.',
    detail:
      'Actions are deliberately tiny. One click per cycle keeps the agent correctable: if the screen changes unexpectedly, the next screenshot reveals it before the plan derails further.',
  },
  {
    id: 'act',
    label: '5 · Act: virtual mouse and keys',
    side: 'loop',
    text: 'The runtime executes the action with a virtual mouse and keyboard, in a sandboxed browser or VM.',
    detail:
      'Operator runs a hosted browser; Claude computer use drives a full desktop in a container. Sandboxing matters: the agent gets a disposable machine, not your actual session and cookies.',
  },
  {
    id: 'observe',
    label: '6 · Observe and repeat',
    side: 'loop',
    text: 'New screenshot, compare against expectation, loop back to step 2 until the goal is done.',
    detail:
      'See, think, act, observe: the whole trick is this loop running dozens of times. Each cycle is cheap; the capability comes from the iteration, the same way an agent run is many small tool calls.',
  },
  {
    id: 'gate',
    label: '7 · Gate the irreversible',
    side: 'loop',
    text: 'Before paying, deleting, or sending, the agent stops and asks a human to confirm.',
    detail:
      'Every production computer-use system ships with confirmation gates. This is human-in-the-loop as a guardrail, the exact pattern Foundry workflows give you as a node, and the blueprint tests as approval workflows.',
  },
];

function ComputerUseDemo() {
  const [step, setStep] = useState(0);
  const stage = STAGES[step];
  return (
    <div className="rag-demo">
      <p className="demo-intro">
        Computer-use agents went from demo to product in about a year: they see the screen, move
        the mouse, and work any interface. Walk the loop and note where the safety gates sit.
      </p>
      <div className="rag-track">
        {STAGES.map((s, i) => (
          <button
            key={s.id}
            className={
              'rag-stage' +
              (i === step ? ' active' : '') +
              (i < step ? ' done' : '') +
              (s.side === 'loop' ? ' query' : '')
            }
            onClick={() => setStep(i)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="rag-detail card card-pad">
        <span className={'rag-side ' + (stage.side === 'setup' ? 'ingest' : 'query')}>
          {stage.side === 'setup' ? 'Setup (once per task)' : 'The loop (repeats until done)'}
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
        <strong>Teach it back:</strong> screenshot in, one small action out, repeat. A multimodal
        model supplies the eyes, a sandbox supplies the hands, and a human approval gate sits in
        front of anything irreversible.
      </div>
    </div>
  );
}

export const demo: Demo = {
  id: 'computer-use-agent',
  title: 'How a computer-use agent works',
  domain: 'genai-agents',
  component: ComputerUseDemo,
};
