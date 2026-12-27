import React from 'react';

// A consistent entry point for long-form pages. Data source and status stay
// alongside the content they qualify; no decorative, simulated status badges.
export default function WorkspaceHeading({ section, title, children, action }) {
  return (
    <header className="grid min-w-0 gap-2 sm:gap-3 border-b border-rule pb-3 sm:pb-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
      <div className="min-w-0">
        <p className="wg-kicker mb-1.5 sm:mb-2 flex items-center gap-2">
          <span className="h-px w-5 bg-action" aria-hidden="true" />{section}
        </p>
        <h1 className="wg-title">{title}</h1>
        {children && <p className="mt-1.5 sm:mt-2 max-w-[66ch] text-[15px] leading-[1.5] text-muted">{children}</p>}
      </div>
      {action && <div className="min-w-0">{action}</div>}
    </header>
  );
}
