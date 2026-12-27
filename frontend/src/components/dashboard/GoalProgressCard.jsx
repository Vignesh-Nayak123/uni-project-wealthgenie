import './dashboard-composition.css';
import React from 'react';
import {
  Target,
  ArrowUpRight,
  ShieldCheck,
  Home,
  TrendingUp,
  Compass,
  Plus,
} from 'lucide-react';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import { formatINR } from '../../utils/formatters';
import {
  formatGoalDate,
  goalCategoryStyle,
  goalProgressPercent,
} from '../../utils/goalDisplay';

const iconMap = {
  ShieldCheck,
  Home,
  TrendingUp,
  Compass,
  Target,
};

export default function GoalProgressCard({ goals = [], onNavigate, onOpenNewGoalModal }) {
  return (
    <Card className="flex min-w-0 flex-col xl:rounded-none xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none">
      <div className="mb-3 flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-surface-line pb-4 xl:pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-genie-50 text-genie-700 flex items-center justify-center lg:rounded-[.65rem] lg:border lg:border-action/25 lg:bg-gradient-to-br lg:from-surface-raised lg:to-surface lg:text-action wg-dash-icon-depth forced-colors:shadow-none" aria-hidden="true">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-ink">My savings goals</h3>
            <p className="text-[13px] text-muted">How close you are to each goal</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('goals')}
          className="shrink-0 inline-flex min-h-11 whitespace-nowrap items-center text-[13px] font-semibold text-genie-700 hover:text-genie-900 inline-flex items-center gap-1 group lg:rounded-control lg:px-2 lg:-mr-2 lg:hover:bg-action/10 motion-safe:xl:transition-[color,background-color,box-shadow] wg-dash-link-edge"
        >
          <span>All goals</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="py-4">
          <p className="text-sm font-medium text-navy-900">No goals yet</p>
          <p className="mt-1 text-[13px] text-muted">Saving is easier when you know what it is for.</p>
          <button
            type="button"
            onClick={onOpenNewGoalModal}
            className="wg-action-secondary mt-4 lg:hover:border-action wg-dash-secondary-glint"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add my first goal</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4 flex-1">
          {goals.slice(0, 3).map((goal) => {
            const style = goalCategoryStyle(goal.category);
            const Icon = iconMap[style.iconName] || Target;
            const percentage = goalProgressPercent(goal);
            const remaining = Math.max(
              0,
              (Number(goal.targetAmount) || 0) - (Number(goal.currentAmount) || 0)
            );
            return (
              <div
                key={goal.id}
                className="min-w-0 border-b border-surface-line py-3 last:border-b-0"
              >
                <div className="mb-2 grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(6.25rem,auto)] items-start gap-x-3 gap-y-2">
                  <div className="flex min-w-0 items-start gap-2">
                    <div className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center text-navy-700 shrink-0 lg:rounded-[.65rem] lg:border lg:border-action/25 lg:bg-gradient-to-br lg:from-surface-raised lg:to-surface lg:text-action wg-dash-icon-depth forced-colors:shadow-none" aria-hidden="true">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-ink [overflow-wrap:anywhere]">
                        {goal.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                        <span>{goal.category}</span>
                        <span className="inline-flex min-w-0 items-baseline gap-1.5"><span aria-hidden="true">•</span><span>Target: {formatGoalDate(goal.targetDate)}</span></span>
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0 max-w-[11rem] text-right tabular-nums [overflow-wrap:anywhere]">
                    <span className="text-sm font-semibold text-ink">
                      {formatINR(goal.currentAmount)}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                      of {formatINR(goal.targetAmount)}
                    </span>
                  </div>
                </div>

                <ProgressBar
                  value={goal.currentAmount}
                  max={goal.targetAmount || 1}
                  color={style.color}
                  size="sm"
                  showPercentage={false}
                  className="lg:[&_[role=progressbar]]:h-2 lg:[&_[role=progressbar]]:rounded-full lg:[&_[role=progressbar]]:bg-surface-raised wg-dash-progress-track lg:[&_[role=progressbar]>div]:h-full lg:[&_[role=progressbar]>div]:rounded-full wg-dash-progress-fill forced-colors:[&_[role=progressbar]]:shadow-none forced-colors:[&_[role=progressbar]>div]:shadow-none"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span className="font-medium text-genie-700">{percentage}% saved</span>
                  <span className="ml-auto text-right tabular-nums [overflow-wrap:anywhere]">{formatINR(remaining)} to go</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-surface-line pt-3">
        <span className="text-[13px] text-muted">Saving for something new?</span>
        <button
          type="button"
          onClick={onOpenNewGoalModal}
          className="inline-flex min-h-11 items-center gap-1 text-[13px] font-medium text-muted hover:text-ink hover:underline lg:rounded-control lg:px-2 lg:-mr-2 lg:hover:bg-action/10 motion-safe:xl:transition-[color,background-color,box-shadow] wg-dash-link-edge"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add goal</span>
        </button>
      </div>
    </Card>
  );
}
