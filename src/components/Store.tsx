import { useState } from 'react';
import type { ComponentType, SVGProps } from 'react';
import { DEMOS } from '../demos';
import { QUIZ } from '../quizData';
import { CASE_STUDIES } from '../caseStudyData';
import { PBQS } from '../pbqData';
import { FLASHCARDS } from '../flashcardData';
import { SCENARIOS } from '../architect/scenarios';
import { TEMPLATES } from '../architect/templates';
import type { ProgressState } from '../study';
import type { Section } from '../sections';
import {
  DemoIcon,
  QuizIcon,
  CaseIcon,
  PbqIcon,
  FlashIcon,
  ArchitectIcon,
  SearchIcon,
} from '../icons';
import { agentMeta } from '../agentMeta';

interface StoreCard {
  id: string;
  section: Section;
  templateId?: string;
  name: string;
  desc: string;
  stat: string;
  grad: string; // CSS class suffix picking the card's gradient
  icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
}

// The Agent Store: every drill mode and predefined agent presented as an
// installable "agent", the way the Copilot Agent Store presents Plan My Day
// or SME Finder. Clicking a card drops you straight into that mode.
export function Store({
  progress,
  onNavigate,
  onOpenAgent,
}: {
  progress: ProgressState;
  onNavigate: (s: Section) => void;
  onOpenAgent: (templateId: string) => void;
}) {
  const [q, setQ] = useState('');

  const drills: StoreCard[] = [
    {
      id: 'quiz',
      section: 'quiz',
      name: 'Quiz Coach',
      desc: `${QUIZ.length} scenario questions at real exam difficulty, with the reasoning behind every option.`,
      stat: progress.quizAnswered
        ? `${progress.quizCorrect}/${progress.quizAnswered} correct so far`
        : 'Not started',
      grad: 'g-blue',
      icon: QuizIcon,
    },
    {
      id: 'pbqs',
      section: 'pbqs',
      name: 'PBQ Builder',
      desc: `${PBQS.length} performance-based questions: ordering, matching, and category sorts graded in the browser.`,
      stat: `${progress.pbqCompleted.length}/${PBQS.length} completed`,
      grad: 'g-orange',
      icon: PbqIcon,
    },
    {
      id: 'cases',
      section: 'cases',
      name: 'Case Study Panel',
      desc: `${CASE_STUDIES.length} mini case studies with chained questions over one shared scenario, like the real exam.`,
      stat: `${progress.caseCompleted.length}/${CASE_STUDIES.length} completed`,
      grad: 'g-teal',
      icon: CaseIcon,
    },
    {
      id: 'flashcards',
      section: 'flashcards',
      name: 'Flashcard Tutor',
      desc: `${FLASHCARDS.length} cards on model types, metrics, deployments, safety tooling, and acronyms.`,
      stat: `${progress.flashcardsSeen.length}/${FLASHCARDS.length} reviewed`,
      grad: 'g-pink',
      icon: FlashIcon,
    },
    {
      id: 'demos',
      section: 'demos',
      name: 'Pattern Demos',
      desc: 'Interactive walkthroughs: the RAG pipeline, orchestration patterns, deep research agents, and computer use.',
      stat: `${progress.demosVisited.length}/${DEMOS.length} visited`,
      grad: 'g-green',
      icon: DemoIcon,
    },
    {
      id: 'architect',
      section: 'architect',
      name: 'Agent Builder',
      desc: `The Foundry-style canvas: assemble agents from ${SCENARIOS.length} exam challenges or free build.`,
      stat: `${progress.architectSolved.length}/${SCENARIOS.length} challenges solved`,
      grad: 'g-purple',
      icon: ArchitectIcon,
    },
  ];

  const AGENT_GRADS: Record<string, string> = {
    'rag-agent': 'g-purple',
    'multi-agent': 'g-teal',
    'doc-intelligence': 'g-orange',
    'market-research-workflow': 'g-green',
  };
  const agents: StoreCard[] = TEMPLATES.map((t) => ({
    id: t.id,
    section: 'architect',
    templateId: t.id,
    name: t.title,
    desc: t.tagline,
    stat: `${t.steps.length}-step guided walkthrough`,
    grad: AGENT_GRADS[t.id] ?? 'g-purple',
    icon: agentMeta(t.id).icon,
  }));

  const needle = q.trim().toLowerCase();
  const match = (c: StoreCard) =>
    !needle || `${c.name} ${c.desc}`.toLowerCase().includes(needle);

  const open = (c: StoreCard) =>
    c.templateId ? onOpenAgent(c.templateId) : onNavigate(c.section);

  const renderGrid = (cards: StoreCard[]) => (
    <div className="store-grid">
      {cards.filter(match).map((c) => {
        const Icon = c.icon;
        return (
          <button key={c.id} className={`store-card ${c.grad}`} onClick={() => open(c)}>
            <span className="store-card-icon" aria-hidden="true">
              <Icon size={20} />
            </span>
            <span className="store-card-body">
              <span className="store-card-name">{c.name}</span>
              <span className="store-card-desc">{c.desc}</span>
              <span className="store-card-stat">{c.stat}</span>
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="store">
      <h1 className="store-title">Agent Store</h1>
      <p className="store-lead">
        Find the drill with the expertise to get you through AI-103. Everything tracks your
        progress in the browser.
      </p>

      <div className="store-search">
        <SearchIcon size={16} />
        <input
          type="text"
          placeholder="Search drills and agents"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <h2 className="store-section">Your agents</h2>
      <div className="store-chips">
        {TEMPLATES.map((t) => {
          const meta = agentMeta(t.id);
          const AgentIcon = meta.icon;
          return (
            <button key={t.id} className="store-chip" onClick={() => onOpenAgent(t.id)}>
              <AgentIcon size={15} style={{ color: meta.tint }} />
              <span>{t.title}</span>
            </button>
          );
        })}
      </div>

      <h2 className="store-section">Built for AI-103</h2>
      {renderGrid(drills)}

      <h2 className="store-section">Guided agent walkthroughs</h2>
      {renderGrid(agents)}
    </div>
  );
}
