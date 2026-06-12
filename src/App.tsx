import { useEffect, useState } from 'react';
import { useProgress, addUnique } from './study';
import { SECTIONS } from './sections';
import type { Section } from './sections';
import {
  SECTION_ICONS,
  MenuIcon,
  SunIcon,
  MoonIcon,
  GearIcon,
  SearchIcon,
  ArchitectIcon,
  BriefcaseIcon,
} from './icons';
import { agentMeta } from './agentMeta';
import { DEMOS } from './demos';
import { QUIZ } from './quizData';
import { CASE_STUDIES } from './caseStudyData';
import { PBQS } from './pbqData';
import { FLASHCARDS } from './flashcardData';
import { Home } from './components/Home';
import { Store } from './components/Store';
import { Demos } from './components/Demos';
import { QuizMode } from './components/QuizMode';
import { CaseStudies } from './components/CaseStudies';
import { Pbqs } from './components/Pbqs';
import { Flashcards } from './components/Flashcards';
import { Architect } from './components/Architect';
import { Portfolio } from './components/Portfolio';
import { SettingsModal } from './components/SettingsModal';
import { GuidedTour } from './components/GuidedTour';
import { SearchBar } from './components/SearchBar';
import type { SearchResult } from './search';
import { SCENARIOS } from './architect/scenarios';
import { TEMPLATES } from './architect/templates';
import { applyTheme, loadTheme, saveTheme } from './theme';
import type { Theme } from './theme';

const NAV_KEY = 'ai103-nav-open';

function loadNavOpen(): boolean {
  try {
    return localStorage.getItem(NAV_KEY) !== '0';
  } catch {
    return true;
  }
}

const COUNTS: Partial<Record<Section, number>> = {
  architect: SCENARIOS.length,
  demos: DEMOS.length,
  quiz: QUIZ.length,
  cases: CASE_STUDIES.length,
  pbqs: PBQS.length,
  flashcards: FLASHCARDS.length,
};

// Page headers for the drill modes. Home, the Agent Store, and the Agent
// Builder draw their own chrome, so they're absent here on purpose.
const HEAD: Partial<Record<Section, { title: string; lead: string }>> = {
  demos: {
    title: 'Demos',
    lead: 'Interactive walkthroughs of the patterns the exam tests: the RAG pipeline, multi-agent orchestration patterns, deep research agents, and computer use.',
  },
  quiz: {
    title: 'Quiz',
    lead: 'Scenario multiple-choice and multi-select at real exam difficulty. Every option explains why it wins or loses.',
  },
  cases: {
    title: 'Case Studies',
    lead: 'Mini case studies with chained questions over a shared scenario. The real AI-103 includes at least one case study.',
  },
  pbqs: {
    title: 'Performance-Based Questions',
    lead: 'Ordering, matching, and category-sort builders, graded in the browser with per-item feedback.',
  },
  flashcards: {
    title: 'Flashcards',
    lead: 'Model types, benchmark metrics, deployment options, safety tooling, and acronym expansions.',
  },
  portfolio: {
    title: 'Portfolio',
    lead: 'A live preview of johnnynguyen.cloud, the portfolio this lab family belongs to.',
  },
};

// Deep-link support: #architect opens the Agent Builder, #quiz the quiz, and
// so on, so a mode can be shared or bookmarked directly.
function sectionFromHash(): Section {
  const h = window.location.hash.replace('#', '');
  return SECTIONS.some((s) => s.id === h) ? (h as Section) : 'home';
}

// The drill modes shown in the sidebar's own group.
const DRILLS: Section[] = ['demos', 'quiz', 'cases', 'pbqs', 'flashcards'];

export default function App() {
  const [section, setSectionState] = useState<Section>(sectionFromHash);
  const setSection = (s: Section) => {
    setSectionState(s);
    try {
      history.replaceState(null, '', s === 'home' ? '#' : `#${s}`);
    } catch {
      /* ignore */
    }
  };
  const [navOpen, setNavOpen] = useState<boolean>(loadNavOpen);
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [archSearch, setArchSearch] = useState('');
  // Requests handed to the Agent Builder: load a predefined agent's template
  // (with its walkthrough), or turn a typed description into an AI scenario.
  // The counter makes repeat clicks on the same agent fire again.
  const [tplRequest, setTplRequest] = useState<{ id: string; n: number } | null>(null);
  const [ideaRequest, setIdeaRequest] = useState<{ text: string; n: number } | null>(null);
  const [progress, update, reset] = useProgress();

  function openAgent(templateId: string) {
    setTplRequest((r) => ({ id: templateId, n: (r?.n ?? 0) + 1 }));
    setSection('architect');
  }

  function describeAgent(text: string) {
    setIdeaRequest((r) => ({ text, n: (r?.n ?? 0) + 1 }));
    setSection('architect');
  }

  function handleSearchSelect(r: SearchResult) {
    setArchSearch(r.section === 'architect' && r.serviceName ? r.serviceName : '');
    setSection(r.section);
    setSearchOpen(false);
  }

  // Back/forward and manual hash edits navigate too, not just first load.
  useEffect(() => {
    const onHash = () => setSectionState(sectionFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    applyTheme(theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(NAV_KEY, navOpen ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, [navOpen]);

  // Cmd/Ctrl+K opens the search overlay from anywhere, Copilot style.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const head = HEAD[section];
  const isCanvas = section === 'architect';

  return (
    <div className="app">
      <GuidedTour />

      {/* ---- Copilot-style rail ---- */}
      <aside className={navOpen ? 'rail' : 'rail collapsed'}>
        <div className="rail-top">
          <button
            className="rail-burger"
            onClick={() => setNavOpen((v) => !v)}
            title={navOpen ? 'Collapse the menu' : 'Expand the menu'}
            aria-label="Toggle navigation"
          >
            <MenuIcon size={18} />
          </button>
          <svg className="rail-logo" viewBox="0 0 96 96" aria-hidden="true">
            <defs>
              <linearGradient id="cs-spark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#9b8cff" />
                <stop offset="1" stopColor="#5b5fc7" />
              </linearGradient>
            </defs>
            <path
              d="M48 8c4 22 10 28 32 32-22 4-28 10-32 32-4-22-10-28-32-32 22-4 28-10 32-32z"
              fill="url(#cs-spark)"
            />
            <path
              d="M78 56c1.8 9 4.2 11.4 13 13-8.8 1.6-11.2 4-13 13-1.8-9-4.2-11.4-13-13 8.8-1.6 11.2-4 13-13z"
              fill="#62D5C4"
            />
          </svg>
          <span className="rail-title">AI-103 Lab</span>
        </div>

        <button
          className="rail-item rail-search"
          onClick={() => setSearchOpen(true)}
          title="Search everything (Ctrl+K)"
        >
          <SearchIcon size={17} />
          <span>Search</span>
          <kbd>⌘K</kbd>
        </button>

        {(['home', 'store'] as Section[]).map((id) => {
          const meta = SECTIONS.find((s) => s.id === id)!;
          const Icon = SECTION_ICONS[id];
          return (
            <button
              key={id}
              className={section === id ? 'rail-item active' : 'rail-item'}
              onClick={() => setSection(id)}
              title={meta.label}
            >
              {Icon && <Icon size={17} />}
              <span>{meta.label}</span>
            </button>
          );
        })}

        <div className="rail-group">Agents</div>
        <button
          className={section === 'architect' ? 'rail-item active' : 'rail-item'}
          onClick={() => setSection('architect')}
          title="Agent Builder"
        >
          <ArchitectIcon size={17} />
          <span>New agent</span>
          <span className="rail-count">{SCENARIOS.length}</span>
        </button>
        {TEMPLATES.map((t) => {
          const meta = agentMeta(t.id);
          const AgentIcon = meta.icon;
          return (
            <button
              key={t.id}
              className="rail-item rail-agent"
              onClick={() => openAgent(t.id)}
              title={`${t.title}. Opens the builder with a guided walkthrough.`}
            >
              <AgentIcon size={17} style={{ color: meta.tint }} />
              <span>{t.title}</span>
            </button>
          );
        })}

        <div className="rail-group">Drills</div>
        {DRILLS.map((id) => {
          const meta = SECTIONS.find((s) => s.id === id)!;
          const Icon = SECTION_ICONS[id];
          const count = COUNTS[id];
          return (
            <button
              key={id}
              className={section === id ? 'rail-item active' : 'rail-item'}
              onClick={() => setSection(id)}
              title={meta.label}
            >
              {Icon && <Icon size={17} />}
              <span>{meta.label}</span>
              {count !== undefined && <span className="rail-count">{count}</span>}
            </button>
          );
        })}

        <div className="rail-group">More</div>
        <button
          className={section === 'portfolio' ? 'rail-item active' : 'rail-item'}
          onClick={() => setSection('portfolio')}
          title="Portfolio"
        >
          <BriefcaseIcon size={17} />
          <span>Portfolio</span>
        </button>

        <div className="rail-foot">
          <div className="rail-profile">
            <span className="rail-avatar" aria-hidden="true">
              AI
            </span>
            <span className="rail-profile-text">
              <strong>AI-103 Agent Lab</strong>
              <em>Copilot drill (beta)</em>
            </span>
          </div>
          <div className="rail-foot-actions">
            <button
              className="rail-iconbtn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            </button>
            <button
              className="rail-iconbtn"
              onClick={() => setSettingsOpen(true)}
              title="Azure OpenAI settings"
              aria-label="Open settings"
            >
              <GearIcon size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ---- Stage ---- */}
      <main className={isCanvas ? 'main-stage canvas-stage' : 'main-stage'}>
        {section === 'home' && (
          <Home
            progress={progress}
            onNavigate={setSection}
            onReset={reset}
            onOpenAgent={openAgent}
            onDescribe={describeAgent}
          />
        )}
        {section === 'store' && (
          <Store progress={progress} onNavigate={setSection} onOpenAgent={openAgent} />
        )}
        {section === 'architect' && (
          <Architect
            search={archSearch}
            onSearch={setArchSearch}
            tplRequest={tplRequest}
            ideaRequest={ideaRequest}
            onSolved={(id) =>
              update({ architectSolved: addUnique(progress.architectSolved, id) })
            }
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}
        {head && (
          <div className="page">
            <div className="page-head">
              <div className="crumb">AI-103 Agent Lab</div>
              <h1>{head.title}</h1>
              <p className="lead">{head.lead}</p>
            </div>
            {section === 'demos' && (
              <Demos
                onVisited={(id) => update({ demosVisited: addUnique(progress.demosVisited, id) })}
              />
            )}
            {section === 'quiz' && (
              <QuizMode
                onAnswered={(correct, domain) =>
                  update({
                    quizAnswered: progress.quizAnswered + 1,
                    quizCorrect: progress.quizCorrect + (correct ? 1 : 0),
                    domainAnswered: {
                      ...progress.domainAnswered,
                      [domain]: (progress.domainAnswered[domain] ?? 0) + 1,
                    },
                    domainCorrect: {
                      ...progress.domainCorrect,
                      [domain]: (progress.domainCorrect[domain] ?? 0) + (correct ? 1 : 0),
                    },
                  })
                }
              />
            )}
            {section === 'cases' && (
              <CaseStudies
                onCompleted={(id) =>
                  update({ caseCompleted: addUnique(progress.caseCompleted, id) })
                }
              />
            )}
            {section === 'pbqs' && (
              <Pbqs
                onCompleted={(id) => update({ pbqCompleted: addUnique(progress.pbqCompleted, id) })}
              />
            )}
            {section === 'flashcards' && (
              <Flashcards
                onSeen={(id) => update({ flashcardsSeen: addUnique(progress.flashcardsSeen, id) })}
              />
            )}
            {section === 'portfolio' && <Portfolio />}
          </div>
        )}
      </main>

      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="search-panel" onClick={(e) => e.stopPropagation()}>
            <SearchBar onSelect={handleSearchSelect} autoFocus />
            <p className="search-hint">
              Search every service, demo, question, and flashcard in the lab. Esc closes.
            </p>
          </div>
        </div>
      )}

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
