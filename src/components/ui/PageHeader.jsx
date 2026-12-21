import React from 'react';

/**
 * Reusable PageHeader component:
 * Eyebrow in JetBrains Mono uppercase
 * Heading in Bricolage Grotesque 800 (letter-spacing: -0.03em)
 * Description in DM Sans
 * Actions slot on the right
 */
export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className = '',
  style = {},
}) {
  return (
    <div
      className={`tm-page-header ${className}`}
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '28px',
        flexWrap: 'wrap',
        gap: '16px',
        ...style,
      }}
    >
      <div style={{ maxWidth: '680px' }}>
        {eyebrow && (
          <div
            style={{
              fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--tm-teal-accent, #0E6B5C)',
              marginBottom: '6px',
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
                background: 'var(--tm-teal-accent, #0E6B5C)',
                display: 'inline-block',
              }}
            />
            {eyebrow}
          </div>
        )}

        <h1
          style={{
            fontFamily: 'var(--font-heading, "Bricolage Grotesque", sans-serif)',
            fontSize: 'clamp(1.75rem, 3.5vw, 2.35rem)',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.15,
            color: 'var(--tm-ink, #0F1F1C)',
            margin: '0 0 6px 0',
          }}
        >
          {title}
        </h1>

        {subtitle && (
          <p
            style={{
              fontSize: '0.9375rem',
              lineHeight: 1.5,
              color: 'var(--tm-muted, #2D3E3A)',
              margin: 0,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
