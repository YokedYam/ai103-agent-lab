import type { ReactNode } from 'react';

// Shared placeholder shown while a data module is still empty. The content is
// generated from the video digests in a later build pass.
export function EmptyState({
  title,
  module,
  children,
}: {
  title: string;
  module: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <svg
        className="empty-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18" />
        <path d="M8 14h8M8 17h5" />
      </svg>
      <h2>{title}</h2>
      <p>
        {children ?? (
          <>
            Content is generated from the video digests in a later build pass. Add items to{' '}
            <code>{module}</code> and they will appear here automatically.
          </>
        )}
      </p>
    </div>
  );
}
