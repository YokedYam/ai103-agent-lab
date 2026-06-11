import { useState } from 'react';

// First-visit walkthrough. Gated by localStorage so it shows once, with a
// "show again" path via the Home reset. Four quick cards, no dependencies.

const TOUR_KEY = 'ai103-tour-seen-v1';

interface Step {
  title: string;
  body: string;
}

const STEPS: Step[] = [
  {
    title: 'Welcome to the AI-103 Agent Lab',
    body: 'This is a hands-on study lab for the Azure AI Apps and Agents Developer Associate (AI-103) beta exam. Content is built from the official study guide, the AI-103 video course, and a real beta-taker review, weighted by the exam blueprint.',
  },
  {
    title: 'Five ways to drill',
    body: 'Use the left rail to switch modes. Agent Builder is the canvas where you assemble agents from models, knowledge, tools, and guardrails. Demos walk the key patterns, Quiz and Case Studies test judgment, PBQs are build-and-grade tasks, and Flashcards drill the hard facts.',
  },
  {
    title: 'Your progress is tracked',
    body: 'The Home dashboard tallies what you have answered and flags your weakest domain so you know where to focus next. Everything saves in your browser, nothing leaves your machine.',
  },
  {
    title: 'Start by building something',
    body: 'Open Agent Builder, pick a scenario, then drag components from the palette and wire them together. Hit Check to see if your agent design solves it. Close this and dive in.',
  },
];

function hasSeenTour(): boolean {
  if (typeof localStorage === 'undefined') return true;
  // Template deep links are preview embeds (the portfolio's Architecture
  // blade); the welcome tour would just clutter the frame there.
  try {
    if (new URLSearchParams(window.location.search).has('template')) return true;
  } catch {
    /* ignore */
  }
  try {
    return localStorage.getItem(TOUR_KEY) === '1';
  } catch {
    return true;
  }
}

export function GuidedTour() {
  const [open, setOpen] = useState(() => !hasSeenTour());
  const [step, setStep] = useState(0);

  if (!open) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(TOUR_KEY, '1');
    } catch {
      // Ignore storage failures; the tour just shows again next visit.
    }
    setOpen(false);
  };

  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="tour-overlay" role="dialog" aria-modal="true" aria-label="Guided tour">
      <div className="tour-card">
        <div className="tour-dots">
          {STEPS.map((_, i) => (
            <span key={i} className={i === step ? 'tour-dot on' : 'tour-dot'} />
          ))}
        </div>
        <h2>{s.title}</h2>
        <p>{s.body}</p>
        <div className="tour-actions">
          <button className="btn small" onClick={dismiss}>
            Skip tour
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            {step > 0 && (
              <button className="btn small" onClick={() => setStep((i) => i - 1)}>
                Back
              </button>
            )}
            {last ? (
              <button className="btn primary small" onClick={dismiss}>
                Start studying
              </button>
            ) : (
              <button className="btn primary small" onClick={() => setStep((i) => i + 1)}>
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
