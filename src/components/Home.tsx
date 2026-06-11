import { DEMOS } from '../demos';
import { QUIZ } from '../quizData';
import { CASE_STUDIES } from '../caseStudyData';
import { PBQS } from '../pbqData';
import { FLASHCARDS } from '../flashcardData';
import { SCENARIOS } from '../architect/scenarios';
import { DOMAINS, weakestDomain, domainName } from '../study';
import type { ProgressState } from '../study';
import type { Section } from '../sections';
import { DemoIcon, QuizIcon, CaseIcon, PbqIcon, FlashIcon, ArchitectIcon } from '../icons';

interface TileDef {
  section: Section;
  label: string;
  icon: typeof DemoIcon;
  stat: string;
  sub: string;
}

export function Home({
  progress,
  onNavigate,
  onReset,
}: {
  progress: ProgressState;
  onNavigate: (s: Section) => void;
  onReset: () => void;
}) {
  const accuracy = progress.quizAnswered
    ? Math.round((progress.quizCorrect / progress.quizAnswered) * 100)
    : 0;

  const weakest = weakestDomain(progress);

  const tiles: TileDef[] = [
    {
      section: 'architect',
      label: 'Architect',
      icon: ArchitectIcon,
      stat: `${progress.architectSolved.length}/${SCENARIOS.length}`,
      sub: 'architecture challenges solved',
    },
    {
      section: 'demos',
      label: 'Demos',
      icon: DemoIcon,
      stat: `${progress.demosVisited.length}/${DEMOS.length}`,
      sub: 'decision-framework visualizations',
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

  return (
    <div>
      <p className="section-title">Your progress</p>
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
        <div className="weakest-callout" onClick={() => onNavigate('quiz')} role="button" tabIndex={0}>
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
            ? Math.round(((progress.domainCorrect[d.id] ?? 0) / (progress.domainAnswered[d.id] ?? 1)) * 100)
            : null;
          return (
            <div key={d.id} className="domain-card" style={{ '--accent': d.color } as React.CSSProperties}>
              <div className="dc-weight">{d.weight} of the exam</div>
              <h3>{d.name}</h3>
              <p>Episodes {d.episodes.join(', ')} from the Microsoft Learn series.</p>
              {acc !== null && <div className="dc-acc">{acc}% accuracy ({progress.domainAnswered[d.id]} answered)</div>}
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
  );
}
