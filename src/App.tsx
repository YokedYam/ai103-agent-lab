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
  ChevronLeftIcon,
  ChevronRightIcon,
} from './icons';
import { DEMOS } from './demos';
import { QUIZ } from './quizData';
import { CASE_STUDIES } from './caseStudyData';
import { PBQS } from './pbqData';
import { FLASHCARDS } from './flashcardData';
import { Home } from './components/Home';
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

const COUNTS: Record<Section, number | null> = {
  home: null,
  architect: SCENARIOS.length,
  demos: DEMOS.length,
  quiz: QUIZ.length,
  cases: CASE_STUDIES.length,
  pbqs: PBQS.length,
  flashcards: FLASHCARDS.length,
  portfolio: null,
};

const HEAD: Record<Section, { title: string; lead: string }> = {
  home: {
    title: 'AI-103 Agent Lab',
    lead: 'An interactive study lab for the Azure AI Apps and Agents Developer Associate (AI-103) exam. Pick a mode to start drilling.',
  },
  architect: {
    title: 'Agent Builder',
    lead: 'Assemble an AI agent the way Copilot Studio does: pick models, wire in knowledge, tools, and guardrails, then check whether your build solves the scenario.',
  },
  demos: {
    title: 'Demos',
    lead: 'Interactive walkthroughs of the patterns the exam tests, starting with the retrieval-augmented generation pipeline.',
  },
  quiz: {
    title: 'Quiz',
    lead: 'Scenario multiple-choice and multi-select at real exam difficulty. Every option explains why it wins or loses.',
  },
  cases: {
    title: 'Case Studies',
    lead: "Mini case studies with chained questions over a shared scenario. The real AI-103 includes at least one case study.",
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

// Deep-link support: #architect opens the Architect, #quiz the quiz, and so
// on, so a mode can be shared or bookmarked directly.
function sectionFromHash(): Section {
  const h = window.location.hash.replace('#', '');
  return SECTIONS.some((s) => s.id === h) ? (h as Section) : 'home';
}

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
  const [archSearch, setArchSearch] = useState('');
  const [progress, update, reset] = useProgress();

  function handleSearchSelect(r: SearchResult) {
    setArchSearch(r.section === 'architect' && r.serviceName ? r.serviceName : '');
    setSection(r.section);
  }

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

  const head = HEAD[section];

  return (
    <div className="app">
      <GuidedTour />
      <header className="topbar">
        <div className="brand">
          <button
            className="nav-toggle"
            onClick={() => setNavOpen((v) => !v)}
            title={navOpen ? 'Collapse the menu' : 'Expand the menu'}
            aria-label="Toggle navigation"
          >
            <MenuIcon size={18} />
          </button>
          <svg className="brand-logo" viewBox="0 0 96 96" aria-hidden="true">
            <defs>
              <linearGradient id="cs-spark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#7B83EB" />
                <stop offset="1" stopColor="#4C52B8" />
              </linearGradient>
            </defs>
            <path d="M48 8c4 22 10 28 32 32-22 4-28 10-32 32-4-22-10-28-32-32 22-4 28-10 32-32z" fill="url(#cs-spark)" />
            <path d="M78 56c1.8 9 4.2 11.4 13 13-8.8 1.6-11.2 4-13 13-1.8-9-4.2-11.4-13-13 8.8-1.6 11.2-4 13-13z" fill="#62D5C4" />
          </svg>
          <span className="brand-title">
            AI-103 <span className="light">Agent Lab</span>
          </span>
        </div>
        <SearchBar onSelect={handleSearchSelect} />
        <div className="topbar-right">
          <button
            className="iconbtn"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>
          <button
            className="iconbtn"
            onClick={() => setSettingsOpen(true)}
            title="Azure OpenAI settings"
            aria-label="Open settings"
          >
            <GearIcon size={18} />
          </button>
        </div>
      </header>

      <div className="shell">
        <aside className={navOpen ? 'sidebar' : 'sidebar collapsed'}>
          <div className="sidebar-section">Study modes</div>
          {SECTIONS.map((s) => {
            const Icon = SECTION_ICONS[s.id];
            const count = COUNTS[s.id];
            return (
              <button
                key={s.id}
                className={section === s.id ? 'navitem active' : 'navitem'}
                onClick={() => setSection(s.id)}
                title={s.label}
              >
                {Icon && <Icon size={18} />}
                <span>{s.label}</span>
                {count !== null && <span className="count">{count}</span>}
              </button>
            );
          })}
          <button
            className="sidebar-collapse"
            onClick={() => setNavOpen((v) => !v)}
            title={navOpen ? 'Collapse the menu' : 'Expand the menu'}
            aria-label="Toggle navigation"
          >
            {navOpen ? <ChevronLeftIcon size={16} /> : <ChevronRightIcon size={16} />}
            <span>Collapse</span>
          </button>
          <div className="sidebar-foot">
            Content weighted by the real AI-103 blueprint. Progress is saved in your browser.
          </div>
        </aside>

        <main className="content">
          {/* The Architect gets a full-bleed blade with a one-line header so the
              canvas owns the screen; every other mode keeps the roomy head. */}
          <div className={section === 'architect' ? 'blade blade-full' : 'blade'}>
            <div className="blade-head">
              <div className="crumb">AI-103 Agent Lab</div>
              <h1>{head.title}</h1>
              <p className="lead">{head.lead}</p>
            </div>

            {section === 'home' && (
              <Home progress={progress} onNavigate={setSection} onReset={reset} />
            )}
            {section === 'architect' && (
              <Architect
                search={archSearch}
                onSearch={setArchSearch}
                onSolved={(id) =>
                  update({ architectSolved: addUnique(progress.architectSolved, id) })
                }
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}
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
        </main>
      </div>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
