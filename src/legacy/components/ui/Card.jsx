import React from 'react';

/**
 * Reusable Card component:
 * 20-24px radius, #FFFFFF surface, #D9E0DB border.
 * Dark variant uses #0F1F1C ink with #2E4540 border and #B9CCC6 text.
 * When interactive, lifts 6px with soft shadow.
 */
export default function Card({
  children,
  variant = 'surface', // 'surface' | 'dark' | 'soft-saffron' | 'soft-teal'
  interactive = false,
  className = '',
  style = {},
  onClick,
  as: Component = 'div',
  ...rest
}) {
  const [isHovered, setIsHovered] = React.useState(false);

  const variantStyles = {
    surface: {
      background: 'var(--tm-surface, #FFFFFF)',
      borderColor: 'var(--tm-border, #D9E0DB)',
      color: 'var(--tm-ink, #0F1F1C)',
    },
    dark: {
      background: 'var(--tm-dark-bg, #0F1F1C)',
      borderColor: 'var(--tm-dark-border, #2E4540)',
      color: 'var(--tm-dark-text, #F4F6F1)',
    },
    'soft-saffron': {
      background: 'var(--tm-saffron-soft, #FDF1DE)',
      borderColor: 'rgba(232, 150, 30, 0.25)',
      color: 'var(--tm-saffron-text, #8A4E00)',
    },
    'soft-teal': {
      background: 'var(--tm-teal-soft, #DCEBE6)',
      borderColor: 'rgba(14, 107, 92, 0.25)',
      color: 'var(--tm-teal-dark, #0B4A40)',
    }
  };

  const selectedVariant = variantStyles[variant] || variantStyles.surface;

  const baseStyle = {
    borderRadius: 'var(--radius-card, 22px)',
    border: `1px solid ${selectedVariant.borderColor}`,
    background: selectedVariant.background,
    color: selectedVariant.color,
    padding: '24px',
    boxSizing: 'border-box',
    boxShadow: interactive && isHovered
      ? '0 14px 32px -4px rgba(15, 31, 28, 0.12)'
      : '0 2px 8px -1px rgba(15, 31, 28, 0.05)',
    transform: interactive && isHovered ? 'translateY(-6px)' : 'translateY(0)',
    transition: 'transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.25s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.2s ease',
    cursor: interactive || onClick ? 'pointer' : 'default',
    ...style,
  };

  return (
    <Component
      className={`tm-card tm-card--${variant} ${interactive ? 'tm-card--interactive' : ''} ${className}`}
      style={baseStyle}
      onClick={onClick}
      onMouseEnter={() => interactive && setIsHovered(true)}
      onMouseLeave={() => interactive && setIsHovered(false)}
      {...rest}
    >
      {children}
    </Component>
  );
}
