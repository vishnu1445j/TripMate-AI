import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable Button component per design spec:
 * Variants: primary (accent teal #0E6B5C), dark (ink #0F1F1C), ghost
 * Fully rounded pill (9999px), touch target >= 44px
 * Arrow icons nudge right on hover
 */
export default function Button({
  children,
  variant = 'primary', // 'primary' | 'dark' | 'ghost' | 'secondary'
  size = 'md',        // 'sm' | 'md' | 'lg'
  to,
  href,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  style = {},
  icon: Icon,
  iconRight: IconRight,
  'aria-label': ariaLabel,
  ...rest
}) {
  const [isHovered, setIsHovered] = React.useState(false);

  // Variant color definitions
  const variantStyles = {
    primary: {
      background: 'var(--tm-teal-accent, #0E6B5C)',
      color: '#FFFFFF',
      border: '1px solid var(--tm-teal-accent, #0E6B5C)',
      boxShadow: isHovered
        ? '0 6px 18px rgba(14, 107, 92, 0.32)'
        : '0 3px 12px rgba(14, 107, 92, 0.18)',
      transform: isHovered && !disabled ? 'translateY(-2px)' : 'translateY(0)',
    },
    dark: {
      background: 'var(--tm-ink, #0F1F1C)',
      color: '#FFFFFF',
      border: '1px solid var(--tm-ink, #0F1F1C)',
      boxShadow: isHovered
        ? '0 6px 18px rgba(15, 31, 28, 0.28)'
        : '0 3px 10px rgba(15, 31, 28, 0.15)',
      transform: isHovered && !disabled ? 'translateY(-2px)' : 'translateY(0)',
    },
    ghost: {
      background: isHovered ? 'var(--tm-teal-soft, #DCEBE6)' : 'transparent',
      color: isHovered ? 'var(--tm-teal-accent, #0E6B5C)' : 'var(--tm-ink, #0F1F1C)',
      border: '1px solid transparent',
      boxShadow: 'none',
      transform: 'none',
    },
    secondary: {
      background: '#FFFFFF',
      color: 'var(--tm-ink, #0F1F1C)',
      border: '1px solid var(--tm-border, #D9E0DB)',
      boxShadow: isHovered ? '0 4px 12px rgba(15, 31, 28, 0.08)' : '0 1px 3px rgba(15, 31, 28, 0.04)',
      transform: isHovered && !disabled ? 'translateY(-1px)' : 'translateY(0)',
    }
  };

  const sizeStyles = {
    sm: {
      padding: '7px 16px',
      fontSize: '0.8125rem',
      minHeight: '44px',
      gap: '6px',
    },
    md: {
      padding: '10px 22px',
      fontSize: '0.875rem',
      minHeight: '44px',
      gap: '8px',
    },
    lg: {
      padding: '13px 28px',
      fontSize: '1rem',
      minHeight: '48px',
      gap: '10px',
    }
  };

  const currentVariant = variantStyles[variant] || variantStyles.primary;
  const currentSize = sizeStyles[size] || sizeStyles.md;

  const combinedStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '9999px',
    fontWeight: 600,
    fontFamily: 'var(--font-body, "DM Sans", sans-serif)',
    textDecoration: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    transition: 'all 0.18s cubic-bezier(0.2, 0.7, 0.2, 1)',
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...currentSize,
    ...currentVariant,
    ...style,
  };

  const content = (
    <>
      {Icon && (
        <span style={{ display: 'inline-flex', alignItems: 'center' }}>
          <Icon size={size === 'lg' ? 18 : 16} strokeWidth={2.2} />
        </span>
      )}
      <span>{children}</span>
      {IconRight && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            transform: isHovered && !disabled ? 'translateX(3px)' : 'translateX(0)',
            transition: 'transform 0.18s ease-out',
          }}
        >
          <IconRight size={size === 'lg' ? 18 : 16} strokeWidth={2.2} />
        </span>
      )}
    </>
  );

  const eventHandlers = {
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
  };

  if (to) {
    return (
      <Link
        to={to}
        className={`tm-button tm-button--${variant} ${className}`}
        style={combinedStyle}
        aria-label={ariaLabel}
        {...eventHandlers}
        {...rest}
      >
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={`tm-button tm-button--${variant} ${className}`}
        style={combinedStyle}
        aria-label={ariaLabel}
        {...eventHandlers}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`tm-button tm-button--${variant} ${className}`}
      style={combinedStyle}
      aria-label={ariaLabel}
      {...eventHandlers}
      {...rest}
    >
      {content}
    </button>
  );
}
