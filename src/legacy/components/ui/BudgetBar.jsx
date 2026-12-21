import React from 'react';

/**
 * Reusable BudgetBar component:
 * 1. Single progress bar (spent vs total) with over-budget highlighted in saffron (#E8961E) with soft pulse.
 * 2. Stacked category bar (e.g. Stay, Food, Travel, Activities).
 * Animated smooth fill from left.
 */
export default function BudgetBar({
  spent = 0,
  total = 0,
  categories = null, // Array of { name, amount, color }
  showLabels = true,
  height = 12,
  className = '',
  style = {},
}) {
  const isOverBudget = spent > total && total > 0;
  const pct = total > 0 ? Math.min(Math.round((spent / total) * 100), 100) : 0;
  const overPct = total > 0 && isOverBudget ? Math.min(Math.round(((spent - total) / total) * 100), 100) : 0;

  // Render stacked category bar if categories array is provided
  if (categories && Array.isArray(categories)) {
    const totalCatAmount = categories.reduce((sum, c) => sum + (c.amount || 0), 0) || 1;

    return (
      <div className={`tm-budget-bar-stacked ${className}`} style={{ width: '100%', ...style }}>
        {showLabels && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
              fontSize: '0.8125rem',
              color: 'var(--tm-muted, #2D3E3A)',
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
            }}
          >
            <span>CATEGORY DISTRIBUTION</span>
            <span className="num-tabular" style={{ fontWeight: 700, color: 'var(--tm-ink, #0F1F1C)' }}>
              ₹{totalCatAmount.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        {/* Stacked bar track */}
        <div
          style={{
            display: 'flex',
            width: '100%',
            height: `${height}px`,
            borderRadius: '9999px',
            overflow: 'hidden',
            background: 'var(--tm-border, #D9E0DB)',
          }}
        >
          {categories.map((cat, idx) => {
            const widthPct = (cat.amount / totalCatAmount) * 100;
            return (
              <div
                key={cat.name || idx}
                title={`${cat.name}: ₹${cat.amount?.toLocaleString('en-IN')} (${widthPct.toFixed(1)}%)`}
                style={{
                  width: `${widthPct}%`,
                  height: '100%',
                  background: cat.color || 'var(--tm-teal-accent, #0E6B5C)',
                  transition: 'width 0.8s cubic-bezier(0.2, 0.7, 0.2, 1)',
                  position: 'relative',
                }}
              />
            );
          })}
        </div>

        {/* Legend */}
        {showLabels && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '10px',
              fontSize: '0.75rem',
            }}
          >
            {categories.map((cat, idx) => (
              <div key={cat.name || idx} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: cat.color || 'var(--tm-teal-accent, #0E6B5C)',
                    display: 'inline-block',
                  }}
                />
                <span style={{ color: 'var(--tm-muted, #2D3E3A)' }}>{cat.name}</span>
                <span className="num-tabular" style={{ fontWeight: 600, color: 'var(--tm-ink, #0F1F1C)' }}>
                  ₹{(cat.amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Standard Spent vs Total Bar
  return (
    <div className={`tm-budget-bar ${className}`} style={{ width: '100%', ...style }}>
      {showLabels && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px',
            fontSize: '0.8125rem',
            fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
          }}
        >
          <span style={{ color: isOverBudget ? 'var(--tm-saffron-text, #8A4E00)' : 'var(--tm-muted, #2D3E3A)' }}>
            {isOverBudget ? 'OVER BUDGET' : 'BUDGET UTILIZATION'}
          </span>
          <span className="num-tabular" style={{ fontWeight: 700, color: 'var(--tm-ink, #0F1F1C)' }}>
            ₹{spent.toLocaleString('en-IN')} <span style={{ color: 'var(--tm-muted, #2D3E3A)', fontWeight: 500 }}>/ ₹{total.toLocaleString('en-IN')}</span>
          </span>
        </div>
      )}

      {/* Track */}
      <div
        style={{
          width: '100%',
          height: `${height}px`,
          borderRadius: '9999px',
          background: 'var(--tm-border, #D9E0DB)',
          overflow: 'hidden',
          display: 'flex',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: isOverBudget ? 'var(--tm-saffron, #E8961E)' : 'var(--tm-teal-accent, #0E6B5C)',
            borderRadius: '9999px',
            transition: 'width 0.8s cubic-bezier(0.2, 0.7, 0.2, 1)',
          }}
          className={isOverBudget ? 'over-budget-pulse' : ''}
        />
      </div>

      {isOverBudget && showLabels && (
        <div
          style={{
            marginTop: '6px',
            fontSize: '0.75rem',
            color: 'var(--tm-saffron-text, #8A4E00)',
            fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--tm-saffron, #E8961E)',
              display: 'inline-block',
            }}
          />
          <span>Exceeded target by ₹{(spent - total).toLocaleString('en-IN')} (+{overPct}%)</span>
        </div>
      )}
    </div>
  );
}
