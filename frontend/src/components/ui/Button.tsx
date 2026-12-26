import { clsx } from 'clsx';
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const base = [
    'inline-flex items-center justify-center gap-2',
    'font-body font-semibold rounded-lg',
    'transition-all duration-200 ease-expo-out',
    'whitespace-nowrap select-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
    'active:scale-[0.97]',
  ].join(' ');

  const variants = {
    primary:
      'bg-vermilion text-ivory hover:bg-[#e84a2b] focus-visible:ring-vermilion shadow-sm',
    secondary:
      'bg-charcoal text-ivory hover:bg-[#2d3033] focus-visible:ring-charcoal shadow-sm',
    ghost:
      'bg-transparent text-charcoal border border-border hover:bg-border/60 focus-visible:ring-charcoal',
    danger:
      'bg-transparent text-red-600 border border-red-200 hover:bg-red-50 focus-visible:ring-red-500',
  };

  const sizes = {
    sm: 'text-xs px-3 py-2 min-h-[36px]',
    md: 'text-sm px-4 py-2.5 min-h-[42px]',
    lg: 'text-sm px-5 py-3 min-h-[48px]',
  };

  return (
    <button
      className={clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-3.5 w-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
      )}
      {children}
    </button>
  );
}
