import React from 'react';
import './common-material.css';

/**
 * Accessible ProgressBar with aria attributes, label options, and smooth transitions
 */
export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  showPercentage = false,
  color = 'genie',
  size = 'md',
  className = '',
}) {
  const numericValue = Number(value);
  const numericMax = Number(max);
  const hasValidRange = Number.isFinite(numericValue) && Number.isFinite(numericMax) && numericMax > 0;
  // The visual bar is bounded at its target, even when actual saved amounts
  // exceed the target. Expose that same valid range to assistive technology,
  // without changing the caller's amount or the displayed financial totals.
  const boundedValue = hasValidRange ? Math.min(numericMax, Math.max(0, numericValue)) : undefined;
  const percentage = hasValidRange ? Math.min(100, Math.max(0, Math.round((numericValue / numericMax) * 100))) : 0;
  const valueText = hasValidRange && numericValue > numericMax
    ? '100% complete; target exceeded'
    : undefined;
  const progressLabel = label || 'Progress bar';

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  const colorClasses = {
    genie: 'bg-data-blue',
    emerald: 'bg-data-positive',
    blue: 'bg-data-secondary',
    indigo: 'bg-data-violet',
    amber: 'bg-data-gold',
  };

  const barColor = colorClasses[color] || colorClasses.genie;

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs font-medium text-navy-700 mb-1.5">
          <span>{label}</span>
          {showPercentage && <span className="wg-number text-navy-900 font-semibold">{hasValidRange ? `${percentage}%` : 'Unavailable'}</span>}
        </div>
      )}
      <div
        className={`wg-material-progress w-full bg-slate-100 rounded-sm overflow-hidden ${sizeClasses[size]}`}
        role="progressbar"
        aria-valuenow={boundedValue}
        aria-valuemin={0}
        aria-valuemax={hasValidRange ? numericMax : undefined}
        aria-valuetext={valueText}
        aria-label={hasValidRange ? progressLabel : `${progressLabel} (progress unavailable)`}
      >
        <div
          className={`${sizeClasses[size]} wg-material-progress-fill rounded-sm ease-out ${barColor}`}
          style={{ width: `${percentage}%`, '--wg-progress-ratio': percentage / 100 }}
        />
      </div>
    </div>
  );
}
