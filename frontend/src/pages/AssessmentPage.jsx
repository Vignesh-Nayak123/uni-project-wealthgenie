import './route-material.css';
import WorkspaceHeading from '../components/layout/WorkspaceHeading';
import React, { useState } from 'react';
import {
  Calculator,
  Wallet,
  PiggyBank,
  Target,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Info,
  ShieldCheck,
  CheckCircle,
  Loader2,
  Sparkles,
  History,
  RefreshCw,
  Trash2,
  Eye,
  Save,
} from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { formatINR } from '../utils/formatters';
import {
  ASSESSMENT_GOAL_OPTIONS,
  assessmentGoalLabel,
  formatAssessmentDateTime,
} from '../utils/assessmentDisplay';
import { useUserData } from '../context/UserDataContext';

const INITIAL_FORM = {
  monthlyIncome: '',
  monthlyExpenses: '',
  accessibleSavings: '',
  goal: 'emergency_fund',
  emiPayments: '',
  emiIncludedInExpenses: true,
  monthlySavingsCapacity: '',
  targetAmount: '',
  currentGoalSavings: '',
  goalTimelineMonths: '',
};

function optionalNumber(value) {
  return value === '' ? undefined : Number(value);
}

function MetricCard({ icon: Icon, label, value, hint, tone = 'navy' }) {
  const toneStyles = {
    navy: 'bg-slate-50 text-navy-800 border-slate-200',
    green: 'bg-genie-50 text-genie-800 border-genie-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    rose: 'bg-rose-50 text-rose-800 border-rose-200',
  };

  return (
    <article className="flex min-w-0 items-start gap-3 bg-surface px-4 py-5">
      <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${toneStyles[tone]}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <div className="wg-kicker">
          {label}
        </div>
        <div className="wg-number text-xl font-semibold text-navy-950 mt-0.5 break-words">{value}</div>
        {hint && <div className="text-xs text-slate-500 mt-1">{hint}</div>}
      </div>
    </article>
  );
}

function ListCard({ title, icon: Icon, items, tone = 'amber' }) {
  if (!items || items.length === 0) return null;

  const toneStyles = {
    amber: 'border-amber-200 bg-amber-50/60 text-amber-900',
    green: 'border-genie-200 bg-genie-50/60 text-genie-900',
    slate: 'border-slate-200 bg-slate-50 text-slate-700',
  };

  return (
    <Card className={`border ${toneStyles[tone]}`}>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4" />
        <h3 className="text-sm font-bold">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2 text-xs leading-relaxed">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-current shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function AssessmentPage() {
  const {
    assessments,
    createAssessment,
    deleteAssessment,
    loading: historyLoading,
    error: historyError,
    refresh,
  } = useUserData();

  const [form, setForm] = useState(INITIAL_FORM);
  const [result, setResult] = useState(null);
  const [savedId, setSavedId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setSavedId('');

    const payload = {
      monthlyIncome: Number(form.monthlyIncome),
      monthlyExpenses: Number(form.monthlyExpenses),
      accessibleSavings: Number(form.accessibleSavings),
      goal: form.goal,
      emiIncludedInExpenses: form.emiIncludedInExpenses,
    };

    const optionalFields = [
      'emiPayments',
      'monthlySavingsCapacity',
      'targetAmount',
      'currentGoalSavings',
      'goalTimelineMonths',
    ];

    optionalFields.forEach((field) => {
      const value = optionalNumber(form[field]);
      if (value !== undefined) payload[field] = value;
    });

    try {
      const saved = await createAssessment(payload);
      setResult(saved.result);
      setSavedId(saved.id);
    } catch (err) {
      setError(err.message || 'Unable to assess your finances right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setResult(null);
    setSavedId('');
    setError('');
  };

  const handleViewHistory = (assessment) => {
    if (!assessment.result?.metrics) return;
    setResult(assessment.result);
    setSavedId(assessment.id);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistory = async (assessment) => {
    const confirmed = window.confirm(
      'Delete this saved assessment? This cannot be undone.'
    );
    if (!confirmed) return;

    setDeletingId(assessment.id);

    try {
      await deleteAssessment(assessment.id);
      if (savedId === assessment.id) {
        setResult(null);
        setSavedId('');
      }
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete this check-up.');
    } finally {
      setDeletingId('');
    }
  };

  const metrics = result?.metrics;
  const projection = result?.goalProjection;
  const hasResult = Boolean(metrics);

  return (
    <div className="wg-page wg-assessment">
      <div>
        <WorkspaceHeading section="Plan my money / Check-up" title="Money Check-up">
            Use your monthly income, spending and savings to see your surplus, emergency coverage and goal estimate. Your check-up is saved to your account.
          </WorkspaceHeading>
      </div>

      {hasResult && (
              <Card className="wg-focal wg-route-jewel grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="text-xs font-semibold tracking-normal text-genie-700">
                      Saved check-up result
                    </div>
                    {savedId && (
                      <Badge variant="green" size="xs">
                        <Save className="w-3 h-3" />
                        <span>Saved</span>
                      </Badge>
                    )}
                  </div>
                  <h2 className="wg-money text-[clamp(1.45rem,2.5vw,2rem)] font-semibold text-ink">
                    {assessmentGoalLabel(result.goal)}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edits to the worksheet do not change this result. Submit a new check-up to update it.
                  </p>
                  <p className="wg-meta mt-2">
                    Version {result.assessmentVersion} • All amounts in INR
                  </p>
                </div>
                <div className="min-w-0 lg:border-l lg:border-rule lg:pl-5">
                  <p className="text-sm text-muted">Monthly surplus</p>
                  <p className={`wg-result-value wg-route-display mt-1 ${metrics.monthlySurplus >= 0 ? 'text-data-positive' : 'text-data-negative'}`}>{formatINR(metrics.monthlySurplus)}</p>
                  <p className="mb-2 text-xs text-muted">Outflows: {formatINR(metrics.monthlyOutflows)}</p>
                  <Badge variant={metrics.monthlySurplus >= 0 ? 'green' : 'rose'} size="sm">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{metrics.monthlySurplus >= 0 ? 'Surplus' : 'Shortfall'}</span>
                  </Badge>
                </div>
              </Card>
      )}
      <div className={`grid grid-cols-1 items-start gap-5 ${hasResult ? 'xl:grid-cols-[minmax(0,.9fr)_minmax(0,1.3fr)]' : 'xl:grid-cols-[minmax(0,1.3fr)_minmax(0,.7fr)]'}`}>
        <Card className="wg-route-toolwell self-start xl:rounded-[1rem]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <p className="wg-kicker mb-2">Editable worksheet</p>
              <h2 className="text-xl font-semibold text-ink">Your monthly numbers</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter the four required fields. Estimates are fine; you can update them later.
              </p>
            </div>

            <div className={`space-y-5 ${hasResult ? '2xl:grid 2xl:grid-cols-2 2xl:gap-x-4 2xl:gap-y-4 2xl:space-y-0 2xl:[&>div>label]:min-h-[2.5rem]' : 'xl:grid xl:grid-cols-2 xl:gap-x-4 xl:gap-y-4 xl:space-y-0 xl:[&>div>label]:min-h-[2.5rem]'}`}>
            <div>
              <label htmlFor="monthlyIncome" className="mb-1.5 block text-sm font-medium text-navy-900">
                Monthly take-home income (₹) <span className="text-data-negative">*</span>
              </label>
              <input
                id="monthlyIncome"
                type="number"
                required
                min="0"
                step="1"
                value={form.monthlyIncome}
                onChange={(e) => updateField('monthlyIncome', e.target.value)}
                placeholder="e.g. 75000"
                aria-describedby="monthlyIncome-hint"
                className="wg-field"
              />
              <p id="monthlyIncome-hint" className="mt-1 text-xs leading-relaxed text-slate-500">What actually reaches your bank account each month, after tax and PF.</p>
            </div>

            <div>
              <label htmlFor="monthlyExpenses" className="mb-1.5 block text-sm font-medium text-navy-900">
                Monthly spending (₹) <span className="text-data-negative">*</span>
              </label>
              <input
                id="monthlyExpenses"
                type="number"
                required
                min="0"
                step="1"
                value={form.monthlyExpenses}
                onChange={(e) => updateField('monthlyExpenses', e.target.value)}
                placeholder="e.g. 40000"
                aria-describedby="monthlyExpenses-hint"
                className="wg-field"
              />
              <p id="monthlyExpenses-hint" className="mt-1 text-xs leading-relaxed text-slate-500">Rent, food, bills, travel, school fees and other regular costs.</p>
            </div>

            <div>
              <label htmlFor="accessibleSavings" className="mb-1.5 block text-sm font-medium text-navy-900">
                Savings you can use quickly (₹) <span className="text-data-negative">*</span>
              </label>
              <input
                id="accessibleSavings"
                type="number"
                required
                min="0"
                step="1"
                value={form.accessibleSavings}
                onChange={(e) => updateField('accessibleSavings', e.target.value)}
                placeholder="e.g. 150000"
                aria-describedby="accessibleSavings-hint"
                className="wg-field"
              />
              <p id="accessibleSavings-hint" className="mt-1 text-xs leading-relaxed text-slate-500">Money in your bank account, FDs or similar that you could withdraw within a few days.</p>
            </div>

            <div>
              <label htmlFor="goal" className="mb-1.5 block text-sm font-medium text-navy-900">
                What are you saving for? <span className="text-data-negative">*</span>
              </label>
              <select
                id="goal"
                required
                value={form.goal}
                onChange={(e) => updateField('goal', e.target.value)}
                className="wg-field"
              >
                {ASSESSMENT_GOAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            </div>

            <details className="border-y border-navy-200 py-3">
              <summary className="cursor-pointer text-sm font-semibold text-genie-800">Optional: refine this check-up</summary>

              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="emiPayments" className="mb-1.5 block text-sm font-medium text-navy-900">
                      Loan EMIs (₹/month)
                    </label>
                    <input
                      id="emiPayments"
                      type="number"
                      min="0"
                      step="1"
                      value={form.emiPayments}
                      onChange={(e) => updateField('emiPayments', e.target.value)}
                      placeholder="e.g. 12000"
                      className="wg-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="monthlySavingsCapacity" className="mb-1.5 block text-sm font-medium text-navy-900">
                      Can save (₹/month)
                    </label>
                    <input
                      id="monthlySavingsCapacity"
                      type="number"
                      min="0"
                      step="1"
                      value={form.monthlySavingsCapacity}
                      onChange={(e) => updateField('monthlySavingsCapacity', e.target.value)}
                      placeholder="e.g. 15000"
                      className="wg-field"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={form.emiIncludedInExpenses}
                    onChange={(e) => updateField('emiIncludedInExpenses', e.target.checked)}
                    className="mt-0.5 accent-genie-600"
                  />
                  <span>My monthly expenses already include EMI payments</span>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="targetAmount" className="mb-1.5 block text-sm font-medium text-navy-900">
                      Goal amount (₹)
                    </label>
                    <input
                      id="targetAmount"
                      type="number"
                      min="1"
                      step="1"
                      value={form.targetAmount}
                      onChange={(e) => updateField('targetAmount', e.target.value)}
                      placeholder="e.g. 500000"
                      className="wg-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="currentGoalSavings" className="mb-1.5 block text-sm font-medium text-navy-900">
                      Already saved (₹)
                    </label>
                    <input
                      id="currentGoalSavings"
                      type="number"
                      min="0"
                      step="1"
                      value={form.currentGoalSavings}
                      onChange={(e) => updateField('currentGoalSavings', e.target.value)}
                      placeholder="e.g. 50000"
                      className="wg-field"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="goalTimelineMonths" className="mb-1.5 block text-sm font-medium text-navy-900">
                    Want it within (months)
                  </label>
                  <input
                    id="goalTimelineMonths"
                    type="number"
                    min="1"
                    step="1"
                    value={form.goalTimelineMonths}
                    onChange={(e) => updateField('goalTimelineMonths', e.target.value)}
                    placeholder="e.g. 24"
                    className="wg-field"
                  />
                </div>
              </div>
            </details>

            {error && (
              <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy-200 pt-4">
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-navy-900 rounded-lg"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={loading}
                className="wg-action wg-route-action"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Calculator aria-hidden="true" className="w-4 h-4" />
                )}
                <span>{loading ? 'Working it out…' : 'See my results'}</span>
              </button>
            </div>
          </form>
        </Card>

        <div className="min-w-0 space-y-5">
          {!hasResult ? (
            <Card className="bg-surface-raised border-rule text-left xl:rounded-[1rem]">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-sm bg-genie-50 text-genie-800">
                <Calculator className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-1">Your results will appear here</h3>
              <p className="text-sm leading-relaxed text-navy-700 max-w-lg">
                Fill in the first four boxes and press &ldquo;See my results&rdquo;. Every number is worked out from your own figures and shows how it was calculated. It is a guide for learning, not financial advice.
              </p>
            </Card>
          ) : (
            <>


              <div className="grid min-w-0 grid-cols-1 gap-px overflow-hidden rounded-panel border border-rule bg-rule sm:grid-cols-2 xl:rounded-none xl:border-x-0">

                <MetricCard
                  icon={TrendingUp}
                  label="Savings rate"
                  value={metrics.savingsRatePct === null ? 'Not available' : `${metrics.savingsRatePct.toFixed(1)}%`}
                  hint={metrics.savingsRatePct === null ? 'Income is zero' : 'Of monthly income'}
                  tone="navy"
                />
                <MetricCard
                  icon={ShieldCheck}
                  label="Expense coverage"
                  value={
                    metrics.expenseCoverageMonths === null
                      ? 'Not available'
                      : `${metrics.expenseCoverageMonths.toFixed(1)} months`
                  }
                  hint="Accessible savings ÷ expenses"
                  tone="amber"
                />
              </div>

              {projection && (
                <Card>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-genie-700" />
                      <h3 className="text-base font-bold text-navy-950">Goal projection</h3>
                    </div>
                    {projection.onTrackForRequestedTimeline !== null && (
                      <Badge variant={projection.onTrackForRequestedTimeline ? 'green' : 'amber'} size="xs">
                        {projection.onTrackForRequestedTimeline ? 'On track' : 'Timeline gap'}
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="text-slate-500">Target</div>
                      <div className="font-bold text-navy-950 mt-0.5">{formatINR(projection.targetAmount)}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="text-slate-500">Already saved</div>
                      <div className="font-bold text-navy-950 mt-0.5">{formatINR(projection.currentGoalSavings)}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="text-slate-500">Remaining</div>
                      <div className="font-bold text-navy-950 mt-0.5">{formatINR(projection.remainingAmount)}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-genie-50 border border-genie-200">
                      <div className="text-genie-800">Estimated time</div>
                      <div className="font-bold text-genie-950 mt-0.5">
                        {projection.estimatedMonths === null
                          ? 'Add a contribution'
                          : projection.estimatedMonths === 0
                            ? 'Goal met'
                            : `${projection.estimatedMonths} months`}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
                    <div className="p-3 rounded-lg bg-surface border border-slate-100">
                      <span className="text-slate-500">Assumed monthly contribution</span>
                      <div className="font-semibold text-navy-900 mt-0.5">
                        {formatINR(projection.assumedMonthlyContribution)}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-surface border border-slate-100">
                      <span className="text-slate-500">
                        {projection.requestedTimelineMonths === null
                          ? 'Desired timeline'
                          : `Required for ${projection.requestedTimelineMonths}-month timeline`}
                      </span>
                      <div className="font-semibold text-navy-900 mt-0.5">
                        {projection.requiredMonthlyContributionForTimeline === null
                          ? 'Not specified'
                          : `${formatINR(projection.requiredMonthlyContributionForTimeline)}/mo`}
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              <ListCard
                title="Warnings"
                icon={AlertTriangle}
                items={result.warnings}
                tone="amber"
              />

              <ListCard
                title="Recommendations"
                icon={Lightbulb}
                items={result.recommendations}
                tone="green"
              />

              <ListCard
                title="Assumptions"
                icon={Info}
                items={result.assumptions}
                tone="slate"
              />

              <Card className="border-slate-200 bg-slate-50">
                <div className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
                  <PiggyBank className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>{result.disclaimer}</span>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Assessment history */}
      <section aria-labelledby="assessment-history-heading">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-400" />
            <h2 id="assessment-history-heading" className="text-base font-bold text-navy-950">
              Past check-ups
            </h2>
            <Badge variant="slate" size="xs">
              {assessments.length} saved
            </Badge>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="text-xs font-semibold text-slate-500 hover:text-navy-900 inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {historyError && (
          <div className="mb-3 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{historyError}</span>
          </div>
        )}

        {historyLoading ? (
          <Card className="p-8 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-genie-600" />
            <span>Loading your past check-ups…</span>
          </Card>
        ) : assessments.length === 0 ? (
          <Card className="p-8 text-center border-dashed border-2 border-slate-200 bg-slate-50/50">
            <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-navy-900">No check-ups saved yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Fill in the form above and your first check-up is saved to your account.
            </p>
          </Card>
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="divide-y divide-slate-100">
              {assessments.map((assessment) => {
                const rowMetrics = assessment.result?.metrics;
                const isActive = savedId === assessment.id;
                return (
                  <div
                    key={assessment.id}
                    className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      isActive ? 'bg-genie-50/40' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-genie-50 text-genie-700 flex items-center justify-center shrink-0">
                        <Calculator className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-navy-900 truncate">
                          {assessmentGoalLabel(assessment.goal)}
                        </div>
                        <div className="text-xs text-slate-400">
                          {formatAssessmentDateTime(assessment.createdAt)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="text-right">
                        <div className="text-xs text-slate-400">Monthly surplus</div>
                        <div
                          className={`text-sm font-bold ${
                            (rowMetrics?.monthlySurplus ?? 0) >= 0
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {(rowMetrics?.monthlySurplus ?? 0) >= 0 ? '+' : '-'}
                          {formatINR(Math.abs(rowMetrics?.monthlySurplus ?? 0))}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewHistory(assessment)}
                          disabled={!assessment.result}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-navy-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteHistory(assessment)}
                          disabled={deletingId === assessment.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 disabled:opacity-60 transition-colors"
                        >
                          {deletingId === assessment.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
