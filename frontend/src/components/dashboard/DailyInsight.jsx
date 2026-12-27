import './dashboard-composition.css';
import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function DailyInsight({ insight, onExploreMore, compact = false }) {
  return (
    <article className={`grid min-w-0 items-start gap-4 rounded-panel border border-surface-line bg-surface px-4 py-4 sm:px-6 sm:py-5 xl:rounded-none xl:border-x-0 xl:bg-transparent xl:px-1 xl:py-3.5 ${compact ? 'xl:grid-cols-1 xl:gap-3' : 'xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] xl:gap-6'}`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="text-[13px] font-semibold text-action">{insight.tag}</p>
          <span aria-hidden="true" className="text-muted">·</span>
          <p className="text-xs text-muted">{insight.date}</p>
        </div>
        <h3 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-ink xl:mt-1.5">{insight.title}</h3>
        <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted xl:mt-1">{insight.summary}</p>
      </div>
      <div className={`min-w-0 border-t border-surface-line pt-4 ${compact ? 'xl:flex xl:flex-wrap xl:items-end xl:gap-x-4 xl:gap-y-2 xl:border-surface-line xl:pt-3' : "xl:relative xl:isolate xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0 xl:before:pointer-events-none xl:before:absolute xl:before:inset-x-0 xl:before:-inset-y-1.5 xl:before:-z-10 xl:before:rounded-r-[.7rem] xl:before:bg-gradient-to-r xl:before:from-surface-raised xl:before:to-surface wg-dash-insight-edge xl:before:content-[''] forced-colors:before:hidden"}`}>
        <div className={compact ? 'min-w-0 xl:flex-1 xl:basis-56' : undefined}>
          <p className="text-[13px] font-semibold text-action">Next step</p>
          <p className="mt-1 text-sm leading-relaxed text-ink">{insight.actionStep}</p>
        </div>
        <button type="button" onClick={onExploreMore} className={`wg-action mt-3 w-full sm:w-auto ${compact ? 'xl:mt-0 xl:max-w-full xl:shrink-0' : 'xl:mt-2'} wg-dash-primary-glint motion-safe:lg:hover:-translate-y-px motion-safe:lg:transition-[background-color,transform,box-shadow]`}>
          {insight.actionLabel || 'More Habits'} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
