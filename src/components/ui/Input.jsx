import React, { useId } from 'react';

/**
 * Reusable accessible Input component:
 * 14px radius, clean border #D9E0DB, teal focus ring.
 * Touch target >= 44px.
 */
export default function Input({
  label,
  icon: Icon,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  helpText,
  id: customId,
  className = '',
  style = {},
  inputStyle = {},
  required = false,
  disabled = false,
  ...rest
}) {
  const generatedId = useId();
  const inputId = customId || generatedId;
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <div className={`tm-input-group ${className}`} style={{ display: 'flex', flexDirection: 'column', gap: '6px', ...style }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: '0.8125rem',
            fontWeight: 600,
            fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: 'var(--tm-muted, #2D3E3A)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          {label}
          {required && <span style={{ color: '#DC2626' }}>*</span>}
        </label>
      )}

      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
        }}
      >
        {Icon && (
          <div
            style={{
              position: 'absolute',
              left: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isFocused ? 'var(--tm-teal-accent, #0E6B5C)' : '#5A6D68',
              transition: 'color 0.15s ease',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            <Icon size={18} strokeWidth={2} />
          </div>
        )}

        <input
          id={inputId}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={{
            width: '100%',
            minHeight: '44px',
            padding: Icon ? '10px 14px 10px 42px' : '10px 14px',
            borderRadius: 'var(--radius-input, 14px)',
            border: `1px solid ${error ? '#DC2626' : isFocused ? 'var(--tm-teal-accent, #0E6B5C)' : 'var(--tm-border, #D9E0DB)'}`,
            background: disabled ? '#EAEFE9' : 'var(--tm-surface, #FFFFFF)',
            color: 'var(--tm-ink, #0F1F1C)',
            fontSize: '0.9375rem',
            fontFamily: 'var(--font-body, "DM Sans", sans-serif)',
            outline: 'none',
            boxShadow: isFocused ? '0 0 0 3px rgba(14, 107, 92, 0.18)' : 'none',
            transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
            boxSizing: 'border-box',
            ...inputStyle,
          }}
          {...rest}
        />
      </div>

      {error && (
        <span style={{ fontSize: '0.75rem', color: '#DC2626', fontWeight: 500 }}>
          {error}
        </span>
      )}

      {helpText && !error && (
        <span style={{ fontSize: '0.75rem', color: 'var(--tm-muted, #2D3E3A)' }}>
          {helpText}
        </span>
      )}
    </div>
  );
}
