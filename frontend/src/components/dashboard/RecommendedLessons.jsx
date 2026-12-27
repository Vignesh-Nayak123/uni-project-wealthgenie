import './dashboard-composition.css';
import React from 'react';
import { BookOpen, Clock, ArrowUpRight, ArrowRight, PartyPopper, Loader2 } from 'lucide-react';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';

/**
 * "Continue learning" on Home: the learner's real roadmap progress and the
 * lessons they can open right now (prerequisites already finished).
 */
export default function RecommendedLessons({
  nextConcepts = [],
  lessons = {},
  summary,
  loading = false,
  onOpenLesson,
  onNavigate,
}) {
  const total = summary?.total || 0;
  const done = summary?.completedCount || 0;
  const allDone = total > 0 && done === total;

  return (
    <Card className="flex min-w-0 flex-col xl:rounded-none xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none">
      <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-surface-line pb-4 xl:mb-3 xl:pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-genie-50 text-genie-800 flex items-center justify-center lg:rounded-[.65rem] lg:border lg:border-action/25 lg:bg-gradient-to-br lg:from-surface-raised lg:to-surface lg:text-action wg-dash-icon-depth forced-colors:shadow-none" aria-hidden="true">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-ink">Continue learning</h3>
            <p className="text-[13px] text-muted">Short lessons, a few minutes each</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('learn')}
          className="shrink-0 min-h-11 whitespace-nowrap text-[13px] font-semibold text-genie-700 hover:text-genie-900 inline-flex items-center gap-1 group lg:rounded-control lg:px-2 lg:-mr-2 lg:hover:bg-action/10 motion-safe:xl:transition-[color,background-color,box-shadow] wg-dash-link-edge"
        >
          <span>All lessons</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>

      {loading ? (
        <div className="flex flex-1 items-center justify-center gap-2 py-10 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-genie-600" />
          Loading your lessons…
        </div>
      ) : total === 0 ? (
        <div className="flex-1 py-8 text-center text-sm text-slate-500">
          Lessons could not be loaded right now.{' '}
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="font-semibold text-genie-700 hover:underline"
          >
            Open the Learn page
          </button>
        </div>
      ) : (
        <>
          <ProgressBar
            value={done}
            max={total}
            size="sm"
            label={`${done} of ${total} lessons finished`}
            showPercentage
            className="mb-4 lg:[&_[role=progressbar]]:h-2 lg:[&_[role=progressbar]]:rounded-full lg:[&_[role=progressbar]]:bg-surface-raised wg-dash-progress-track lg:[&_[role=progressbar]>div]:h-full lg:[&_[role=progressbar]>div]:rounded-full wg-dash-progress-fill forced-colors:[&_[role=progressbar]]:shadow-none forced-colors:[&_[role=progressbar]>div]:shadow-none"
          />

          {allDone ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-control bg-surface-raised/50 p-6 text-center">
              <PartyPopper className="h-8 w-8 text-genie-600" />
              <p className="mt-2 text-sm font-semibold text-navy-950">
                You have finished every lesson.
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Revisit any lesson on the Learn page whenever you need a refresher.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 flex-1">
              {nextConcepts.slice(0, 3).map((concept, index) => {
                const meta = lessons[concept.id];
                return (
                  <li key={concept.id}>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(concept.id)}
                      className="w-full rounded-control text-left px-2 py-4 bg-surface hover:bg-surface-raised/65 xl:bg-transparent xl:px-0 transition-colors wg-dash-lesson-edge lg:hover:bg-surface-raised/80 motion-safe:lg:transition-[background-color,box-shadow] group focus:outline-none focus-visible:ring-2 focus-visible:ring-genie-500"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
                            {index === 0 && (
                              <span className="border-l-2 border-genie-700 pl-2 text-xs font-semibold text-genie-800">
                                Up next
                              </span>
                            )}
                            <span>{concept.category}</span>
                            {meta?.estimatedMinutes && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {meta.estimatedMinutes} min
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-semibold text-ink group-hover:text-action">
                            {concept.title}
                          </h4>
                          {meta?.summary && (
                            <p className="mt-1 text-[13px] text-muted leading-relaxed line-clamp-2">
                              {meta.summary}
                            </p>
                          )}
                        </div>
                        <ArrowRight className="mt-1 w-4 h-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-genie-600" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </Card>
  );
}
