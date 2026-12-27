import '../../pages/route-material.css';
import React from 'react';
import { ArrowRight, Wallet, Calculator } from 'lucide-react';
import Card from '../common/Card';
import { formatINR } from '../../utils/formatters';
import './dashboard-composition.css';

function percentOf(value, total) {
  if (!total || total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((value / total) * 100)));
}

// Display the saved check-up as one statement, with the accessible balance
// distinguished from monthly cash flows. No inferred historical series.
function CashMetric({ label, value, tone = 'text-ink' }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,auto)] items-baseline gap-x-3 px-0 py-2.5 sm:grid-cols-1 sm:content-start sm:py-0">
      <dt className="text-[13px] font-medium leading-5 text-muted sm:min-h-[2.5rem] xl:min-h-5">{label}</dt>
      <dd className={`m-0 min-w-0 text-right text-lg font-semibold tabular-nums tracking-tight [overflow-wrap:anywhere] sm:text-left sm:text-xl lg:text-2xl xl:text-[1.65rem] ${tone}`}>{value}</dd>
    </div>
  );
}

// Native optical surface for the one principal financial statement.
// Localized corner reflections and specular rims depict material only:
// no plotted curve, axis, data points, trend, financial signal or asset.
// Hidden below desktop, decorative and never interactive.
export function StatementMaterial() {
  return (
    <div aria-hidden="true" className="wg-physical-reflection pointer-events-none absolute inset-x-[5%] top-0 hidden h-px xl:block"
      style={{ backgroundImage: 'var(--wg-dash-face-reflection)' }} />
  );
}

export default function FinancialSummary({ summary, isEmpty = false, onNavigate }) {
  if (isEmpty || !summary) {
    return (
      <Card className="border-l-2 border-l-action p-6 sm:p-7">
        <Wallet className="mb-4 h-7 w-7 text-action" aria-hidden="true" />
        <h4 className="text-lg font-semibold text-ink">See your money in one place</h4>
        <p className="mt-2 mb-5 max-w-xl text-sm leading-relaxed text-muted">
          Do a quick money check-up with your monthly income, spending and savings.
          We will show how much you save each month and how long your savings would last. Only your own numbers are shown here.
        </p>
        <button type="button" onClick={() => onNavigate('assessment')} className="wg-action">
          <Calculator className="h-4 w-4" aria-hidden="true" />
          Start money check-up <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </Card>
    );
  }

  const savingsRate =
    summary.savingsRate === null || summary.savingsRate === undefined
      ? null
      : Number(summary.savingsRate);
  const emergencyPercent = percentOf(summary.emergencyFundCurrent, summary.emergencyFundTarget);
  const coverageMonths =
    summary.emergencyFundMonths === null || summary.emergencyFundMonths === undefined
      ? null
      : Number(summary.emergencyFundMonths);

  const hasEmergencyTarget = Number(summary.emergencyFundTarget) > 0;
  const rateLabel = savingsRate === null ? 'Not available' : `${savingsRate.toFixed(1)}%`;

  return (
    <div className="wg-focal wg-balance-jewel wg-statement-composition relative isolate min-w-0 overflow-hidden rounded-[1.1rem] border border-action/25 bg-surface p-0 shadow-elevated">
      <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-x-0 top-0 hidden h-[70%] w-full text-action sm:block xl:hidden" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice">
        <path d="M-90 138 C190 188 178 8 520 -48 L-90 -60 Z" fill="currentColor" fillOpacity=".04" />
        <path d="M-90 138 C190 188 178 8 520 -48" fill="none" stroke="currentColor" strokeOpacity=".10" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative grid min-w-0 gap-5 px-5 py-6 sm:px-7 sm:py-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center lg:gap-6 lg:py-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] xl:items-stretch xl:gap-4 xl:p-0">
        {/* The saved accessible balance is the one principal amount. A subtle,
            opaque tonal surface gives it depth without inventing a chart. */}
        <div className="wg-statement-face wg-route-jewel relative isolate min-w-0">
          <StatementMaterial />
          <div className="relative z-[1] mb-6 flex items-center gap-2 text-xs font-medium text-muted xl:mb-1 xl:text-ink">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-data-secondary" />
            Saved check-up
          </div>
          <dl className="relative z-[1] min-w-0">
            <dt className="text-sm font-medium text-muted sm:text-base">Savings you can use</dt>
            <dd className="wg-route-display mt-2 min-w-0 text-[clamp(2rem,4.7vw,3.5rem)] font-medium leading-[1.08] xl:text-[clamp(3.35rem,4.6vw,4.4rem)] tracking-[-.055em] text-ink tabular-nums [overflow-wrap:anywhere]">{formatINR(summary.accessibleSavings)}</dd>
            <dd className="mt-3 max-w-lg text-[13px] leading-relaxed text-muted lg:mt-2">
              Money you can withdraw quickly{coverageMonths !== null && ` · ${coverageMonths.toFixed(1)} months of expenses`}
            </dd>
          </dl>
        </div>

        {/* A real target visualization, not decoration: it uses the existing
            capped percentage. The text is the full accessible alternative. */}
        <dl className="wg-emergency-face grid min-w-0 grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-4 gap-y-1 border-t border-action/20 pt-5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0 xl:rounded-[1rem] xl:border xl:border-rule xl:bg-surface xl:p-5">
          <dt className="col-span-2 mb-3 text-sm font-semibold text-ink xl:mb-1.5">Emergency fund</dt>
          <dd className="min-w-0">
            <div className="text-[13px] text-muted">Current savings</div>
            <div className="mt-1 text-xl font-semibold tracking-tight text-ink tabular-nums [overflow-wrap:anywhere] xl:text-[1.375rem] xl:font-semibold">{formatINR(summary.emergencyFundCurrent)}</div>
            <div className="mt-2 text-[13px] leading-relaxed text-muted xl:mt-1">Target: {formatINR(summary.emergencyFundTarget)}</div>
            <div className="mt-1 text-xs leading-relaxed text-muted xl:mt-0.5">6 months of expenses</div>
            <div className="mt-1 text-xs leading-relaxed text-muted xl:mt-0.5">{coverageMonths === null ? 'Coverage not available' : `${coverageMonths.toFixed(1)} months now`}</div>
          </dd>
          <dd className="wg-target-dial relative grid h-[5.5rem] w-[5.5rem] shrink-0 place-items-center sm:h-24 sm:w-24 xl:h-[6.5rem] xl:w-[6.5rem] xl:rounded-full wg-dash-dial-material">
            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" fill="none">
              <circle cx="50" cy="50" r="44" stroke="currentColor" className="text-action/15" strokeWidth="5" />
              {hasEmergencyTarget && <circle cx="50" cy="50" r="44" stroke="currentColor" className="text-action wg-dash-funded-ring" strokeWidth="5" strokeLinecap={emergencyPercent === 0 ? 'butt' : 'round'} pathLength="100" strokeDasharray={`${emergencyPercent} 100`} />}
            </svg>
            <div className="relative grid justify-items-center text-center">
              <span className="text-lg font-semibold leading-tight tracking-tight tabular-nums text-ink xl:text-xl">{hasEmergencyTarget ? `${emergencyPercent}%` : '—'}</span>
              <span className="text-[11px] leading-tight text-muted">{hasEmergencyTarget ? 'funded' : 'No target'}</span>
            </div>
          </dd>
        </dl>
      </div>

      {/* Quiet lower foil: every figure comes from the same stored month. */}
      <dl className="relative grid min-w-0 divide-y divide-action/15 border-t border-action/20 bg-surface/70 px-5 py-3 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] sm:divide-y-0 sm:gap-x-5 sm:gap-y-5 sm:px-7 sm:py-5 wg-route-ledger xl:mt-3 xl:rounded-[.85rem] xl:border xl:border-rule xl:bg-surface xl:grid-cols-4 xl:gap-0 xl:divide-x xl:divide-surface-line xl:py-3 xl:[&>div]:px-4 xl:[&>div:first-child]:pl-0 xl:[&>div:last-child]:pr-0">
        <CashMetric label="Monthly income" value={formatINR(summary.monthlyInflow)} />
        <CashMetric label="Monthly outflows" value={formatINR(summary.monthlyOutflow)} />
        <CashMetric label="Left over each month" value={`${summary.monthlySavings >= 0 ? '+' : '-'}${formatINR(Math.abs(summary.monthlySavings))}`} tone={summary.monthlySavings >= 0 ? 'text-data-positive' : 'text-data-negative'} />
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2 py-2.5 sm:grid-cols-1 sm:py-0">
            <dt className="text-[13px] font-medium leading-5 text-muted sm:min-h-[2.5rem] xl:min-h-5">Share of income saved</dt>
            <dd className="text-right text-lg font-semibold tracking-tight tabular-nums text-ink [overflow-wrap:anywhere] sm:text-left sm:text-xl lg:text-2xl xl:text-[1.65rem]">{rateLabel}</dd>
          <dd className="col-span-full mt-1 text-xs leading-relaxed text-muted">Guideline: 20% or more{savingsRate !== null && ` · ${savingsRate >= 20 ? 'On track' : 'Below 20%'}`}</dd>
        </div>
      </dl>
    </div>
  );
}
