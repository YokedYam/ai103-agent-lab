import type { ComponentType, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function svg(path: React.ReactNode) {
  return function Icon({ size = 18, ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...rest}
      >
        {path}
      </svg>
    );
  };
}

export const HomeIcon = svg(
  <>
    <path d="M3 11.5 12 4l9 7.5" />
    <path d="M5 10v10h14V10" />
  </>
);

export const DemoIcon = svg(
  <>
    <rect x="3" y="4" width="18" height="13" rx="1.5" />
    <path d="M10 9l4 2.5L10 14z" fill="currentColor" stroke="none" />
    <path d="M8 21h8" />
  </>
);

export const QuizIcon = svg(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 0 1 4 1.8c0 1.7-2.5 2-2.5 3.2" />
    <circle cx="12" cy="17" r="0.6" fill="currentColor" stroke="none" />
  </>
);

export const CaseIcon = svg(
  <>
    <rect x="3" y="7" width="18" height="13" rx="1.5" />
    <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
    <path d="M3 12h18" />
  </>
);

export const PbqIcon = svg(
  <>
    <rect x="3" y="4" width="7" height="7" rx="1" />
    <rect x="14" y="4" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="6" rx="1" />
    <path d="M14 17h7" />
  </>
);

export const FlashIcon = svg(
  <>
    <rect x="3" y="6" width="14" height="10" rx="1.5" />
    <path d="M7 18h14V8" />
  </>
);

export const SearchIcon = svg(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.2-3.2" />
  </>
);

export const ArrowLeft = svg(<path d="M15 5l-7 7 7 7" />);

export const MenuIcon = svg(
  <>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </>
);

export const CursorIcon = svg(
  <path d="M5 3l6.5 16 2.2-6.6L20 10.3z" fill="currentColor" stroke="currentColor" strokeWidth={1.2} />
);

export const LinkIcon = svg(
  <>
    <path d="M9 15l6-6" />
    <path d="M11 6.5l1.5-1.5a3.5 3.5 0 0 1 5 5L16 11.5" />
    <path d="M13 17.5 11.5 19a3.5 3.5 0 0 1-5-5L8 12.5" />
  </>
);

export const PlusIcon = svg(<path d="M12 5v14M5 12h14" />);
export const MinusIcon = svg(<path d="M5 12h14" />);

export const FitIcon = svg(
  <>
    <path d="M4 9V5a1 1 0 0 1 1-1h4" />
    <path d="M20 9V5a1 1 0 0 0-1-1h-4" />
    <path d="M4 15v4a1 1 0 0 0 1 1h4" />
    <path d="M20 15v4a1 1 0 0 1-1 1h-4" />
  </>
);

export const TargetIcon = svg(
  <>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
  </>
);

export const TrashIcon = svg(
  <>
    <path d="M4 7h16" />
    <path d="M9 7V5h6v2" />
    <path d="M6 7l1 13h10l1-13" />
  </>
);

export const PanelLeftIcon = svg(
  <>
    <rect x="3" y="4" width="18" height="16" rx="1.5" />
    <path d="M9 4v16" />
  </>
);

export const PanelRightIcon = svg(
  <>
    <rect x="3" y="4" width="18" height="16" rx="1.5" />
    <path d="M15 4v16" />
  </>
);

export const SunIcon = svg(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
  </>
);

export const MoonIcon = svg(<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />);

export const GearIcon = svg(
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </>
);

export const SparkleIcon = svg(
  <>
    <path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15l-1.8-4.2L5.5 9l4.7-1.3z" fill="currentColor" stroke="none" />
    <path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor" stroke="none" />
  </>
);

export const BriefcaseIcon = svg(
  <>
    <rect x="3" y="7" width="18" height="13" rx="1.5" />
    <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
    <path d="M3 12h18" />
    <path d="M12 12v2" />
  </>
);

export const ChevronLeftIcon = svg(<path d="M15 5l-7 7 7 7" />);
export const ChevronRightIcon = svg(<path d="M9 5l7 7-7 7" />);

export const CopyIcon = svg(
  <>
    <rect x="9" y="9" width="11" height="11" rx="1.5" />
    <path d="M5 15V5a1 1 0 0 1 1-1h9" />
  </>
);

export const CloseIcon = svg(<path d="M6 6l12 12M18 6 6 18" />);

export const LayersIcon = svg(
  <>
    <path d="M12 3 3 8l9 5 9-5z" />
    <path d="m3 13 9 5 9-5" />
  </>
);

export const UndoIcon = svg(
  <>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
  </>
);

export const RedoIcon = svg(
  <>
    <path d="m15 14 5-5-5-5" />
    <path d="M20 9H10a6 6 0 0 0 0 12h3" />
  </>
);

export const ExternalIcon = svg(
  <>
    <path d="M14 4h6v6" />
    <path d="M20 4l-9 9" />
    <path d="M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6" />
  </>
);

export const ArchitectIcon = svg(
  <>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <path d="M10 6.5h4M17.5 10v4M10.5 10l6 6" />
  </>
);

export const StoreIcon = svg(
  <>
    <path d="M4 9 5.2 4.6A1 1 0 0 1 6.2 4h11.6a1 1 0 0 1 1 .6L20 9" />
    <path d="M4 9h16v2.5a2.5 2.5 0 0 1-5 0A2.5 2.5 0 0 1 12 11a2.5 2.5 0 0 1-2.5.5A2.5 2.5 0 0 1 4 11.5z" fill="none" />
    <path d="M5 13v7h14v-7" />
    <path d="M9 20v-4h6v4" />
  </>
);

export const BotIcon = svg(
  <>
    <rect x="5" y="8" width="14" height="10" rx="3" />
    <path d="M12 8V5" />
    <circle cx="12" cy="4" r="1" fill="currentColor" stroke="none" />
    <circle cx="9.5" cy="13" r="1" fill="currentColor" stroke="none" />
    <circle cx="14.5" cy="13" r="1" fill="currentColor" stroke="none" />
  </>
);

export const SendIcon = svg(
  <path d="M4 11.5 19.5 4.5 14 20l-2.5-6.5z" />
);

// ---- Predefined-agent icons: one distinct glyph per agent ----

// RAG chat agent: an open book with a search lens over it.
export const RagAgentIcon = svg(
  <>
    <path d="M4 5.5C6 4.5 8 4.5 10 5.5v12c-2-1-4-1-6 0z" />
    <path d="M10 5.5c2-1 4-1 6 0V10" />
    <circle cx="15.5" cy="14.5" r="3.2" />
    <path d="m18 17 2.5 2.5" />
  </>
);

// Multi-agent orchestration: a coordinator hub with three spokes.
export const MultiAgentIcon = svg(
  <>
    <circle cx="12" cy="7" r="2.6" />
    <circle cx="5.5" cy="17" r="2.4" />
    <circle cx="18.5" cy="17" r="2.4" />
    <path d="M10.7 9.2 7 14.8M13.3 9.2 17 14.8M8 17h8" />
  </>
);

// Document pipeline: a page with lines and an arrow flowing out.
export const DocAgentIcon = svg(
  <>
    <path d="M6 3.5h8l4 4V17a1.5 1.5 0 0 1-1.5 1.5H12" />
    <path d="M14 3.5V8h4" />
    <path d="M9 11h6M9 14h4" />
    <path d="M3 18.5h6" />
    <path d="m6.8 16.3 2.2 2.2-2.2 2.2" />
  </>
);

// Workflow agent: a branching flow with two terminal nodes.
export const FlowAgentIcon = svg(
  <>
    <circle cx="12" cy="5" r="2.2" />
    <path d="M12 7.2v3.3M12 10.5 7 14M12 10.5l5 3.5" />
    <rect x="4.5" y="14.5" width="5" height="4.5" rx="1.2" />
    <rect x="14.5" y="14.5" width="5" height="4.5" rx="1.2" />
  </>
);

export const PlayIcon = svg(
  <path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none" />
);

export const SECTION_ICONS: Record<string, ComponentType<IconProps>> = {
  home: HomeIcon,
  store: StoreIcon,
  architect: ArchitectIcon,
  demos: DemoIcon,
  quiz: QuizIcon,
  cases: CaseIcon,
  pbqs: PbqIcon,
  flashcards: FlashIcon,
  portfolio: BriefcaseIcon,
};
