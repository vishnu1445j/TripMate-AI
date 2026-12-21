import React, { useEffect, useState } from 'react';
import Card from './Card';

/**
 * Animated Counter Hook:
 * Counts up from 0 to target value in 1.6s (ease-out), respecting prefers-reduced-motion.
 */
function useCountUp(targetNumber, duration = 1600) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches || typeof targetNumber !== 'number' || isNaN(targetNumber)) {
      setCurrent(targetNumber);
      return;
    }

    if (targetNumber === 0) {
      setCurrent(0);
      return;
    }

    let startTimestamp = null;
    let animationFrameId;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic: 1 - pow(1 - progress, 3)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(easeOut * targetNumber);
      setCurrent(nextVal);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [targetNumber, duration]);

  return current;
}

/**
 * Reusable StatCard:
 * Displays numerical or monetary stat with count-up animation, tabular numbers,
 * ticket code / eyebrow, and trend badge.
 */
export default function StatCard({
  label,
  value,
  isCurrency = false,
  prefix = '',
  suffix = '',
  icon: Icon,
  trend,
  trendUp = null,
  code,
  className = '',
  style = {},
}) {
  const isNumeric = typeof value === 'number';
  const animatedNumber = useCountUp(isNumeric ? value : 0, 1600);

  const displayValue = isNumeric
    ? isCurrency
      ? `₹${animatedNumber.toLocaleString('en-IN')}`
      : `${prefix}${animatedNumber.toLocaleString('en-IN')}${suffix}`
    : value;

  return (
    <Card
      interactive
      className={`tm-stat-card ${className}`}
      style={{
        padding: '20px 22px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        ...style,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div>
          {code && (
            <div
              style={{
                fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                fontSize: '0.6875rem',
                letterSpacing: '0.1em',
                color: 'var(--tm-teal-accent, #0E6B5C)',
                fontWeight: 700,
                marginBottom: '2px',
              }}
            >
              {code}
            </div>
          )}
          <div
            style={{
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--tm-muted, #2D3E3A)',
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {label}
          </div>
        </div>

        {Icon && (
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              background: 'var(--tm-teal-soft, #DCEBE6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--tm-teal-accent, #0E6B5C)',
              flexShrink: 0,
            }}
          >
            <Icon size={19} strokeWidth={2.2} />
          </div>
        )}
      </div>

      <div
        className="num-tabular"
        style={{
          fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
          fontSize: 'clamp(1.5rem, 2.8vw, 1.85rem)',
          fontWeight: 800,
          color: 'var(--tm-ink, #0F1F1C)',
          letterSpacing: '-0.02em',
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
          marginBottom: trend ? '10px' : '0',
        }}
      >
        {displayValue}
      </div>

      {trend && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: trendUp === true
              ? 'var(--tm-teal-accent, #0E6B5C)'
              : trendUp === false
              ? '#DC2626'
              : 'var(--tm-muted, #2D3E3A)',
          }}
        >
          {trendUp === true && <span>↑</span>}
          {trendUp === false && <span>↓</span>}
          <span>{trend}</span>
        </div>
      )}
    </Card>
  );
}
