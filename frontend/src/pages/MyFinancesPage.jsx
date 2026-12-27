import './route-material.css';
import React from 'react';
import {
  Wallet,
  ArrowUpRight,
  BookOpen,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Calculator,
  Target,
  Calendar,
} from 'lucide-react';
import WorkspaceHeading from '../components/layout/WorkspaceHeading';
import { StatementMaterial } from '../components/dashboard/FinancialSummary';
import Card from '../components/common/Card';
import ProgressBar from '../components/common/ProgressBar';
import { formatINR } from '../utils/formatters';
import {
  assessmentGoalLabel,
  formatAssessmentDate,
} from '../utils/assessmentDisplay';
import { useUserData } from '../context/UserDataContext';

// Bar lengths compare the two monthly amounts from the saved result. They are
// presentation only; the stored cash-flow and assessment calculations are unchanged.
function LedgerRow({ label, value, hint, barWidth, barTone = 'bg-data-blue' }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,auto)] items-baseline gap-x-4 gap-y-1 border-b border-surface-line py-3.5 last:border-b-0">
      <dt className="text-sm font-medium leading-relaxed text-ink">{label}</dt>
      <dd className="min-w-0 text-right text-base font-semibold tabular-nums tracking-tight text-ink [overflow-wrap:anywhere] xl:text-xl">{value}</dd>
      {barWidth !== undefined && (
        <dd aria-hidden="true" className="col-span-2 my-1 h-1.5 overflow-hidden rounded-full bg-surface-raised">
          <div className={`h-full rounded-full ${barTone}`} style={{ width: `${barWidth}%` }} />
        </dd>
      )}
      {hint && <dd className="col-span-2 text-[13px] leading-relaxed text-muted">{hint}</dd>}
    </div>
  );
}
export default function MyFinancesPage({ onNavigate }) {
  const { latestAssessment, assessments, goals, loading, error, refresh } =
    useUserData();

  const result = latestAssessment?.result;
  const metrics = result?.metrics;

  const totalTargeted = goals.reduce(
    (acc, goal) => acc + (Number(goal.targetAmount) || 0),
    0
  );
  const totalSaved = goals.reduce(
    (acc, goal) => acc + (Number(goal.currentAmount) || 0),
    0
  );
  const totalPercentage =
    totalTargeted > 0 ? Math.round((totalSaved / totalTargeted) * 100) : 0;


  // A shared zero-to-maximum visual scale, not an additional financial metric.
  const inflow = Number(metrics?.monthlyIncome);
  const outflow = Number(metrics?.monthlyOutflows);
  const validComparison = Number.isFinite(inflow) && inflow >= 0 &&
    Number.isFinite(outflow) && outflow >= 0 && Math.max(inflow, outflow) > 0;
  const flowWidth = amount => validComparison ? (amount / Math.max(inflow, outflow)) * 100 : undefined;

  return (
    <div className="wg-page min-w-0">
      <WorkspaceHeading section="Plan my money" title="My Finances" action={
        <div className="flex flex-wrap items-center gap-2 self-start">
          <button type="button" onClick={() => onNavigate('assessment')} className={metrics ? "wg-action" : "wg-action-secondary"}>
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>{latestAssessment ? 'Update check-up' : 'Start check-up'}</span>
          </button>
          <button type="button" onClick={refresh} className="wg-action-secondary">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      }>A record of your monthly cash flow, savings and check-ups.</WorkspaceHeading>

      {error && (
        <div className="flex items-start justify-between gap-3 rounded-panel border border-amber-200 bg-amber-50 p-3 text-[13px] text-amber-900">
          <span className="flex min-w-0 items-start gap-2"><AlertTriangle className="h-4 w-4 shrink-0" />{error}</span>
          <button type="button" onClick={refresh} className="wg-action-secondary shrink-0">
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 p-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-action" /> Loading your saved financial data…
        </Card>
      ) : !metrics ? (
        <Card className="border-l-2 border-l-action px-5 py-6 sm:px-7 sm:py-7 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-start lg:gap-5 lg:py-5">
          <Wallet className="mb-3 h-7 w-7 text-action lg:mb-0 lg:mt-1" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="mb-1 text-lg font-semibold text-ink">No money check-up yet</h3>
            <p className="mb-6 max-w-lg text-sm leading-relaxed text-muted lg:mb-0">
              Do a quick money check-up with your income, spending and savings.
              This page then shows where your money goes, using only the numbers you enter.
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('assessment')} className="wg-action lg:self-center lg:justify-self-end">
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Start money check-up
          </button>
        </Card>
      ) : (
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* One monthly statement with a distinct principal amount and a flat ledger. */}
          <section className="min-w-0 rounded-panel border border-surface-line border-t-action/40 bg-surface xl:rounded-none xl:border-x-0 xl:border-t-0 xl:bg-transparent" aria-labelledby="snapshot-heading">
            <header className="wg-focal wg-statement-jewel wg-route-jewel relative isolate min-w-0 overflow-hidden rounded-t-panel border-b border-surface-line bg-surface px-4 py-5 sm:px-6 sm:py-6">
              <StatementMaterial />
              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <h2 id="snapshot-heading" className="text-lg font-semibold tracking-tight text-ink">Latest check-up</h2>
                <span className="text-[13px] text-muted">{formatAssessmentDate(latestAssessment.createdAt)}</span>
              </div>
              <div className="relative mt-5 lg:mt-3">
                <p className="text-sm font-medium text-muted">{metrics.monthlySurplus >= 0 ? 'Monthly surplus' : 'Monthly shortfall'}</p>
                <p className={`wg-route-display mt-2 text-[clamp(2rem,4.7vw,3.5rem)] font-medium leading-tight tracking-[-.05em] tabular-nums [overflow-wrap:anywhere] ${metrics.monthlySurplus >= 0 ? 'text-data-positive' : 'text-data-negative'}`}>
                  {metrics.monthlySurplus >= 0 ? '+' : '-'}{formatINR(Math.abs(metrics.monthlySurplus))}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">After the saved monthly outflows.</p>
              </div>
            </header>
            <div className="px-4 py-4 sm:px-6 xl:px-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">Monthly ledger</h3>
                {validComparison && <span className="text-xs text-muted">Income and outflows · same scale</span>}
              </div>
              <dl className="mt-2">
                <LedgerRow label="Monthly income" value={formatINR(metrics.monthlyIncome)} hint="Take-home inflow" barWidth={flowWidth(inflow)} />
                <LedgerRow label="Monthly outflows" value={formatINR(metrics.monthlyOutflows)} hint={metrics.emiIncludedInExpenses ? 'Expenses include EMI payments' : 'Expenses plus separate EMI payments'} barWidth={flowWidth(outflow)} barTone="bg-data-secondary" />
                <LedgerRow label="EMI payments" value={formatINR(metrics.emiPayments)} hint="Monthly debt obligations" />
                <LedgerRow label="Accessible savings" value={formatINR(metrics.accessibleSavings)} hint={metrics.expenseCoverageMonths === null ? 'Coverage unavailable' : `${metrics.expenseCoverageMonths.toFixed(1)} months of expenses`} />
                <LedgerRow label="Savings rate" value={metrics.savingsRatePct === null ? 'Not available' : `${metrics.savingsRatePct.toFixed(1)}%`} hint={metrics.savingsRatePct !== null && metrics.savingsRatePct >= 20 ? 'Your savings rate meets the common 20% guideline.' : 'Review your budget to see whether you can increase your monthly surplus.'} />
              </dl>
            </div>
          </section>

          {/* Independent stacked rail avoids forcing unrelated cards to equal height. */}
          <div className="grid min-w-0 content-start gap-5">
            <Card as="section" aria-labelledby="finance-goals-heading" className="xl:border-x-0 xl:border-b-0 xl:rounded-none xl:bg-transparent xl:px-0 xl:shadow-none">
              <div className="flex items-center justify-between gap-3">
                <h2 id="finance-goals-heading" className="text-lg font-semibold tracking-tight text-ink">Savings Goals</h2>
                <Target className="h-5 w-5 text-action" aria-hidden="true" />
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                {goals.length === 0 ? 'No goals saved yet.' : `${goals.length} goal${goals.length === 1 ? '' : 's'} saved to your account`}
              </p>
              {goals.length === 0 ? (
                <button type="button" onClick={() => onNavigate('goals')} className="wg-action-secondary mt-4 w-full">
                  Create your first goal
                </button>
              ) : (
                <>
                  <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
                    <span className="min-w-0 text-2xl font-semibold tracking-tight text-ink [overflow-wrap:anywhere]">{formatINR(totalSaved)}</span>
                    <span className="min-w-0 text-[13px] text-muted [overflow-wrap:anywhere]">of {formatINR(totalTargeted)}</span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    <div className="flex flex-wrap justify-between gap-2 text-[13px]">
                      <span className="text-muted">Funded</span>
                      <span className="font-semibold tabular-nums text-action">{totalPercentage}%</span>
                    </div>
                    <ProgressBar value={totalSaved} max={totalTargeted || 1} size="md" />
                  </div>
                </>
              )}
              <button type="button" onClick={() => onNavigate('goals')}
                className="mt-4 inline-flex min-h-11 w-full items-center justify-between gap-2 border-t border-surface-line pt-3 text-sm font-semibold text-action hover:underline">
                Manage goals <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </Card>

            <Card as="section" aria-labelledby="history-heading" padding="none" className="min-w-0 xl:rounded-none xl:border-x-0 xl:border-b-0 xl:bg-transparent xl:shadow-none">
              <header className="flex items-center justify-between gap-3 border-b border-surface-line px-4 py-4 sm:px-5 xl:px-0">
                <h2 id="history-heading" className="text-base font-semibold tracking-tight text-ink">Past check-ups</h2>
                <span className="text-[13px] text-muted">{assessments.length} saved</span>
              </header>
              <div className="divide-y divide-surface-line">
                {assessments.slice(0, 5).map((assessment) => {
                  const rowMetrics = assessment.result?.metrics;
                  return (
                    <div key={assessment.id} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,auto)] xl:px-0">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-surface-raised text-action">
                          <Calculator className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink [overflow-wrap:anywhere]">{assessmentGoalLabel(assessment.goal)}</p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                            <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" /> {formatAssessmentDate(assessment.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="min-w-0 tabular-nums xl:text-right">
                        <p className="text-xs text-muted">Monthly surplus</p>
                        <p className={`mt-1 text-sm font-semibold [overflow-wrap:anywhere] ${(rowMetrics?.monthlySurplus ?? 0) >= 0 ? 'text-data-positive' : 'text-data-negative'}`}>
                          {(rowMetrics?.monthlySurplus ?? 0) >= 0 ? '+' : '-'}{formatINR(Math.abs(rowMetrics?.monthlySurplus ?? 0))}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
