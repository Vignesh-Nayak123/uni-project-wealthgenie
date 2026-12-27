import './route-material.css';
import WorkspaceHeading from '../components/layout/WorkspaceHeading';
import React, { useState } from 'react';
import {
  Target,
  Plus,
  ShieldCheck,
  Home,
  TrendingUp,
  Compass,
  Calendar,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Pencil,
  Trash2,
} from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import ProgressBar from '../components/common/ProgressBar';
import Modal from '../components/common/Modal';
import { formatINR } from '../utils/formatters';
import {
  GOAL_CATEGORY_OPTIONS,
  formatGoalDate,
  goalCategoryStyle,
  goalProgressPercent,
} from '../utils/goalDisplay';
import { useUserData } from '../context/UserDataContext';

const iconMap = {
  ShieldCheck,
  Home,
  TrendingUp,
  Compass,
  Target,
};

const EMPTY_FORM = {
  title: '',
  category: 'Security',
  targetAmount: '',
  currentAmount: '',
  targetDate: '',
  description: '',
};

function toFormState(goal) {
  return {
    title: goal.title || '',
    category: goal.category || 'Security',
    targetAmount: goal.targetAmount === null ? '' : String(goal.targetAmount),
    currentAmount:
      goal.currentAmount === null || goal.currentAmount === undefined
        ? ''
        : String(goal.currentAmount),
    targetDate: goal.targetDate || '',
    description: goal.description || '',
  };
}

export default function GoalsPage() {
  const {
    goals,
    loading,
    error,
    refresh,
    createGoal,
    updateGoal,
    deleteGoal,
  } = useUserData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [filterCategory, setFilterCategory] = useState('All');
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const openCreateModal = () => {
    setEditingGoal(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setForm(toFormState(goal));
    setFormError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setEditingGoal(null);
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!form.title.trim()) {
      setFormError('Goal title is required.');
      return;
    }

    const targetAmount = Number(form.targetAmount);
    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      setFormError('Target amount must be greater than zero.');
      return;
    }

    const currentAmount = form.currentAmount === '' ? 0 : Number(form.currentAmount);
    if (!Number.isFinite(currentAmount) || currentAmount < 0) {
      setFormError('Already saved amount must be zero or greater.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      targetAmount,
      currentAmount,
      targetDate: form.targetDate || null,
      description: form.description.trim() || null,
    };

    setSubmitting(true);

    try {
      if (editingGoal) {
        await updateGoal(editingGoal.id, payload);
      } else {
        await createGoal(payload);
      }
      setIsModalOpen(false);
      setEditingGoal(null);
      setForm(EMPTY_FORM);
    } catch (submitError) {
      setFormError(submitError.message || 'Unable to save the goal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (goal) => {
    const confirmed = window.confirm(
      `Delete "${goal.title}"? This permanently removes it from your account.`
    );
    if (!confirmed) return;

    setActionError('');
    setDeletingId(goal.id);

    try {
      await deleteGoal(goal.id);
    } catch (deleteError) {
      setActionError(deleteError.message || 'Unable to delete the goal.');
    } finally {
      setDeletingId('');
    }
  };

  const filteredGoals = goals.filter((goal) =>
    filterCategory === 'All' ? true : goal.category === filterCategory
  );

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

  return (
    <div className="wg-page wg-goals">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <WorkspaceHeading section="Plan my money / Savings goals" title="My Goals">
            Keep track of what you have saved, what remains, and the date you are aiming for.
          </WorkspaceHeading>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className={`wg-action self-start sm:self-auto ${!loading && goals.length === 0 ? "wg-desktop-quiet" : ""}`}
        >
          <Plus className="w-4 h-4" />
          <span>Add New Goal</span>
        </button>
      </div>

      {(error || actionError) && (
        <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start justify-between gap-3">
          <span className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{actionError || error}</span>
          </span>
          <button
            type="button"
            onClick={refresh}
            className="shrink-0 inline-flex items-center gap-1 font-semibold text-amber-900 hover:text-amber-950"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <Card className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-genie-600" />
          <span>Loading your saved goals…</span>
        </Card>
      ) : goals.length === 0 ? (
        <Card className="border-l-4 border-l-genie-700 text-navy-700 xl:max-w-[58rem] xl:border-l xl:border-rule xl:bg-surface-raised xl:grid xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center xl:gap-8">
          <div className="xl:flex xl:items-start xl:gap-4">
            <Target className="mb-4 h-7 w-7 shrink-0 text-genie-700 xl:mb-0 xl:mt-1" aria-hidden="true" />
            <div>
              <p className="text-base font-semibold text-navy-900 mb-1 xl:text-lg">No goals saved yet</p>
              <p className="text-sm leading-relaxed text-navy-700 mb-5 max-w-md xl:mb-0">
                Add a goal name and target amount. You can update your savings as you go.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-semibold hover:bg-navy-800 wg-desktop-primary"
          >
            Create Your First Goal
          </button>
        </Card>
      ) : (
        <>
          {/* Aggregate Overview Card */}
          <Card className="wg-focal wg-route-jewel">
            <div className="grid grid-cols-1 items-end gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:gap-10">
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-500">Saved across all goals</span>
                <div className="wg-money wg-result-value wg-route-display text-ink">
                  {formatINR(totalSaved)}
                  <span className="block pt-1 text-sm font-normal text-navy-700"> of {formatINR(totalTargeted)} targeted</span>
                </div>
                <p className="text-xs text-slate-500">
                  Across {goals.length} saved milestone{goals.length === 1 ? '' : 's'}
                </p>
              </div>

              <div className="w-full min-w-0 space-y-3 xl:border-l xl:border-rule xl:pl-6">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-600">Funded</span>
                  <span className="font-bold text-genie-700">{totalPercentage}%</span>
                </div>
                <ProgressBar value={totalSaved} max={totalTargeted || 1} size="md" />
              </div>
            </div>
          </Card>

          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...GOAL_CATEGORY_OPTIONS].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setFilterCategory(category)}
                aria-pressed={filterCategory === category}
                className={`wg-route-selector min-h-9 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  filterCategory === category
                    ? 'wg-pressed'
                    : 'bg-surface text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Goals Grid */}
          {filteredGoals.length === 0 ? (
            <Card className="p-10 text-center text-slate-500 border-dashed border-2">
              <p className="text-sm font-semibold text-navy-900 mb-1">
                No goals in this category
              </p>
              <p className="text-xs text-slate-500">
                Choose another category or add a new goal.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:gap-0">
              {filteredGoals.map((goal) => {
                const style = goalCategoryStyle(goal.category);
                const Icon = iconMap[style.iconName] || Target;
                const percentage = goalProgressPercent(goal);
                const remaining = Math.max(
                  0,
                  (Number(goal.targetAmount) || 0) - (Number(goal.currentAmount) || 0)
                );

                return (
                  <Card key={goal.id} className="wg-goal-fold flex flex-col justify-between border-rule xl:grid xl:grid-cols-[minmax(0,1.55fr)_minmax(12rem,.65fr)] xl:items-center xl:gap-6 xl:px-0 xl:py-5">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-navy-800 shrink-0">
                            <Icon className="w-5 h-5 text-navy-700" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-semibold text-navy-950 break-words">{goal.title}</h3>
                            <div className="flex flex-wrap items-center gap-2 mt-0.5">
                              <Badge variant={style.badgeVariant} size="xs">{goal.category}</Badge>
                              <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>Target: {formatGoalDate(goal.targetDate)}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <span className="text-sm font-bold text-navy-900 shrink-0 xl:text-xl xl:tabular-nums">
                          {percentage}%
                        </span>
                      </div>

                      {goal.description && (
                        <p className="text-xs text-slate-600 leading-relaxed mb-4">
                          {goal.description}
                        </p>
                      )}

                      <div className="space-y-2">
                        <ProgressBar
                          value={goal.currentAmount}
                          max={goal.targetAmount || 1}
                          color={style.color}
                          size="md"
                        />
                        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs tabular-nums">
                          <span className="min-w-0 text-slate-500 [overflow-wrap:anywhere]">
                            Saved: <strong className="text-navy-900">{formatINR(goal.currentAmount)}</strong>
                          </span>
                          <span className="min-w-0 text-slate-500 [overflow-wrap:anywhere]">
                            Goal: <strong className="text-navy-900">{formatINR(goal.targetAmount)}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy-200 pt-4 text-xs text-slate-500 xl:mt-0 xl:flex-col xl:items-start xl:justify-center xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0">
                      <span>
                        Remaining: <strong className="text-navy-800 tabular-nums [overflow-wrap:anywhere] xl:block xl:mt-1 xl:text-xl xl:font-semibold">{formatINR(remaining)}</strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(goal)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium text-navy-800 hover:bg-slate-100 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(goal)}
                          disabled={deletingId === goal.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-60 transition-colors"
                        >
                          {deletingId === goal.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Create / Edit Goal Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingGoal ? 'Edit Financial Goal' : 'Create a New Financial Goal'}
        subtitle="Define a measurable target and timeline in INR (₹)"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="goalTitle" className="mb-1.5 block text-sm font-medium text-navy-900">
              Goal Title
            </label>
            <input
              id="goalTitle"
              type="text"
              required
              maxLength={120}
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g. 6-Month Emergency Cushion"
              className="wg-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="goalCategory" className="mb-1.5 block text-sm font-medium text-navy-900">
                Category
              </label>
              <select
                id="goalCategory"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="wg-field"
              >
                {GOAL_CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="goalTargetDate" className="mb-1.5 block text-sm font-medium text-navy-900">
                Target Date
              </label>
              <input
                id="goalTargetDate"
                type="date"
                value={form.targetDate}
                onChange={(e) => updateField('targetDate', e.target.value)}
                className="wg-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="goalTargetAmount" className="mb-1.5 block text-sm font-medium text-navy-900">
                Target Amount (₹)
              </label>
              <input
                id="goalTargetAmount"
                type="number"
                required
                min="1"
                step="1"
                value={form.targetAmount}
                onChange={(e) => updateField('targetAmount', e.target.value)}
                placeholder="300000"
                className="wg-field"
              />
            </div>

            <div>
              <label htmlFor="goalCurrentAmount" className="mb-1.5 block text-sm font-medium text-navy-900">
                Already Saved (₹)
              </label>
              <input
                id="goalCurrentAmount"
                type="number"
                min="0"
                step="1"
                value={form.currentAmount}
                onChange={(e) => updateField('currentAmount', e.target.value)}
                placeholder="50000"
                className="wg-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="goalDescription" className="mb-1.5 block text-sm font-medium text-navy-900">
              Description (optional)
            </label>
            <textarea
              id="goalDescription"
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Why this goal matters and how you plan to fund it."
              className="wg-field resize-y"
            />
          </div>

          {formError && (
            <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeModal}
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-navy-900 rounded-lg disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-genie-600 hover:bg-genie-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {submitting
                  ? 'Saving…'
                  : editingGoal
                    ? 'Update Goal'
                    : 'Save Goal'}
              </span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
