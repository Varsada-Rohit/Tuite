'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  disabled,
  children,
  style,
  ...props
}: ButtonProps) {
  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'var(--tuite-font-sans)',
    fontWeight: 500,
    borderRadius: 'var(--tuite-radius-full)',
    border: 'none',
    cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
    transition: 'all var(--tuite-transition-fast)',
    opacity: disabled || isLoading ? 0.6 : 1,
    width: fullWidth ? '100%' : 'auto',
    whiteSpace: 'nowrap' as const,
    ...style,
  };

  const sizeStyles: Record<string, React.CSSProperties> = {
    sm: { padding: '0 16px', height: '36px', fontSize: '13px' },
    md: { padding: '0 22px', height: '44px', fontSize: '15px' },
    lg: { padding: '0 28px', height: '52px', fontSize: '16px' },
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: 'var(--tuite-color-primary)',
      color: 'var(--tuite-color-on-primary)',
    },
    secondary: {
      backgroundColor: 'var(--tuite-color-secondary)',
      color: 'var(--tuite-color-on-secondary)',
    },
    outline: {
      backgroundColor: 'transparent',
      color: 'var(--tuite-color-primary-text)',
      border: '1.5px solid var(--tuite-color-primary)',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--tuite-gray-700)',
    },
    danger: {
      backgroundColor: 'var(--tuite-error)',
      color: '#FFFFFF',
    },
  };

  return (
    <button
      style={{ ...baseStyles, ...sizeStyles[size], ...variantStyles[variant] }}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span
          style={{
            display: 'inline-block',
            width: '16px',
            height: '16px',
            border: '2px solid currentColor',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite',
          }}
        />
      )}
      {children}
    </button>
  );
}
