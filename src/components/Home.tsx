import { useState } from 'react';
import { DEMOS } from '../demos';
import { QUIZ } from '../quizData';
import { CASE_STUDIES } from '../caseStudyData';
import { PBQS } from '../pbqData';
import { FLASHCARDS } from '../flashcardData';
import { SCENARIOS } from '../architect/scenarios';
import { TEMPLATES } from '../architect/templates';
import { DOMAINS, weakestDomain, domainName } from '../study';
import type { ProgressState } from '../study';
import type { Section } from '../sections';
import {
  DemoIcon,
  QuizIcon,
  CaseIcon,
  PbqIcon,
  FlashIcon,
  ArchitectIcon,
  PlusIcon,
  SendIcon,
  SparkleIcon,
} from '../icons';
import { agentMeta } from '../agentMeta';

interface TileDef {
  section: Section;
  label: string;
  icon: typeof DemoIcon;
  stat: string;
  sub: string;
}

// The Copilot Agent Builder landing: describe the agent you want to practice
// building (the text becomes an AI scenario in the builder), or start from a
// predefined agent that walks you through its own architecture.
export function Home({
  progress,
  onNavigate,
  onReset,
  onOpenAgent,
  onDescribe,
}: {
  progress: ProgressState;
  onNavigate: (s: Section) => void;
  onReset: () => void;
  onOpenAgent: (templateId: string) => void;
  onDescribe: (text: string) => void;
}) {
  const [tab, setTab] = useState<'templates' | 'progress'>('templates');
  const [idea, setIdea] = useState('');

  const accuracy = progress.quizAnswered
    ? Math.round((progress.quizCorrect / progress.quizAnswered) * 100)
    : 0;

  const weakest = weakestDomain(progress);

  const tiles: TileDef[] = [
    {
      section: 'architect',
      label: 'Agent Builder',
      icon: ArchitectIcon,
      stat: `${progress.architectSolved.length}/${SCENARIOS.length}`,
      sub: 'agent challenges solved',
    },
    {
      section: 'demos',
      label: 'Demos',
      icon: DemoIcon,
      stat: `${progress.demosVisited.length}/${DEMOS.length}`,
      sub: 'pattern walkthroughs',
    },
    {
      section: 'quiz',
      label: 'Quiz',
      icon: QuizIcon,
      stat: progress.quizAnswered ? `${accuracy}%` : `${QUIZ.length}`,
      sub: progress.quizAnswered
        ? `${progress.quizCorrect}/${progress.quizAnswered} correct`
        : 'scenario questions ready',
    },
    {
      section: 'cases',
      label: 'Case Studies',
      icon: CaseIcon,
      stat: `${progress.caseCompleted.length}/${CASE_STUDIES.length}`,
      sub: 'chained-question sets',
    },
    {
      section: 'pbqs',
      label: 'PBQs',
      icon: PbqIcon,
      stat: `${progress.pbqCompleted.length}/${PBQS.length}`,
      sub: 'performance-based questions',
    },
    {
      section: 'flashcards',
      label: 'Flashcards',
      icon: FlashIcon,
      stat: `${progress.flashcardsSeen.length}/${FLASHCARDS.length}`,
      sub: 'cards reviewed',
    },
  ];

  const submitIdea = () => {
    const text = idea.trim();
    if (!text) return;
    onDescribe(text);
    setIdea('');
  };

  return (
    <div className="hero-page">
      <div className="hero-crumb">
        Agent Builder <span aria-hidden="true">›</span> New Agent
      </div>

      <div className="hero">
        <div className="hero-mark" aria-hidden="true">
          <SparkleIcon size={30} />
        </div>
        <h1 className="hero-title">
          Build your own <span>specialist agent</span>
        </h1>
        <p className="hero-sub">
          Describe the agent and the AI writes you an exam-style challenge to build it against.
        </p>

        <div className="hero-box">
          <textarea
            rows={2}
            placeholder="Describe the agent you want to create"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitIdea();
              }
            }}
          />
          <div className="hero-box-foot">
            <span className="hero-plus" title="Models, knowledge, tools, and guardrails live in the builder palette">
              <PlusIcon size={16} />
            </span>
            <button
              className="hero-send"
              onClick={submitIdea}
              disabled={!idea.trim()}
              title="Create an exam scenario from this idea and open the builder"
              aria-label="Create scenario"
            >
              <SendIcon size={16} />
            </button>
          </div>
        </div>
        <button className="hero-skip" onClick={() => onNavigate('architect')}>
          Skip to configure <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="hero-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'templates'}
          className={tab === 'templates' ? 'hero-tab on' : 'hero-tab'}
          onClick={() => setTab('templates')}
        >
          Templates
        </button>
        <button
          role="tab"
          aria-selected={tab === 'progress'}
          className={tab === 'progress' ? 'hero-tab on' : 'hero-tab'}
          onClick={() => setTab('progress')}
        >
          My progress
        </button>
      </div>

      {tab === 'templates' && (
        <div className="hero-cards">
          {TEMPLATES.map((t) => {
            const meta = agentMeta(t.id);
            const AgentIcon = meta.icon;
            return (
              <button key={t.id} className="agent-tpl" onClick={() => onOpenAgent(t.id)}>
                <span
                  className="agent-tpl-icon"
                  style={{ background: meta.grad }}
                  aria-hidden="true"
                >
                  <AgentIcon size={18} />
                </span>
                <span className="agent-tpl-name">{t.title}</span>
                <span className="agent-tpl-desc">{t.tagline}</span>
                <span className="agent-tpl-meta">
                  {t.nodes.length} components · {t.steps.length}-step walkthrough
                </span>
              </button>
            );
          })}
          <button className="agent-tpl blank" onClick={() => onNavigate('architect')}>
            <span className="agent-tpl-icon" aria-hidden="true">
              <PlusIcon size={18} />
            </span>
            <span className="agent-tpl-name">Blank agent</span>
            <span className="agent-tpl-desc">
              Start from an empty canvas and assemble models, knowledge, tools, and guardrails
              yourself.
            </span>
            <span className="agent-tpl-meta">{SCENARIOS.length} challenges available</span>
          </button>
        </div>
      )}

      {tab === 'progress' && (
        <div className="hero-progress">
          <div className="tile-grid">
            {tiles.map((t) => {
              const Icon = t.icon;
              return (
                <button key={t.section} className="tile" onClick={() => onNavigate(t.section)}>
                  <div className="tile-top">
                    <span className="tile-icon">
                      <Icon size={18} />
                    </span>
                    <span className="tile-label">{t.label}</span>
                  </div>
                  <span className="tile-stat">{t.stat}</span>
                  <span className="tile-sub">{t.sub}</span>
                </button>
              );
            })}
          </div>

          {weakest && (
            <div
              className="weakest-callout"
              onClick={() => onNavigate('quiz')}
              role="button"
              tabIndex={0}
            >
              <span className="wc-tag">Focus here</span>
              <span className="wc-body">
                Your weakest domain so far is <strong>{domainName(weakest.id)}</strong> at{' '}
                {weakest.accuracy}% accuracy. Keep drilling the quiz to lift it.
              </span>
            </div>
          )}

          <p className="section-title">Exam domains</p>
          <div className="domain-grid">
            {DOMAINS.map((d) => {
              const acc = progress.domainAnswered[d.id]
                ? Math.round(
                    ((progress.domainCorrect[d.id] ?? 0) / (progress.domainAnswered[d.id] ?? 1)) *
                      100,
                  )
                : null;
              return (
                <div
                  key={d.id}
                  className="domain-card"
                  style={{ '--accent': d.color } as React.CSSProperties}
                >
                  <div className="dc-weight">{d.weight} of the exam</div>
                  <h3>{d.name}</h3>
                  <p>Episodes {d.episodes.join(', ')} from the Microsoft Learn series.</p>
                  {acc !== null && (
                    <div className="dc-acc">
                      {acc}% accuracy ({progress.domainAnswered[d.id]} answered)
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 28 }}>
            <button className="btn small" onClick={onReset}>
              Reset progress
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
