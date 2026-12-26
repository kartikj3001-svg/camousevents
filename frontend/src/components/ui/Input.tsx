import { clsx } from 'clsx';
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, hint, icon, className, id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-charcoal font-body">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-grey pointer-events-none">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={clsx(
            'w-full rounded-lg border bg-ivory text-charcoal font-body text-sm',
            'px-3 py-2.5 min-h-[42px]',
            'transition-colors duration-150',
            'placeholder:text-muted-grey/50',
            'focus:outline-none',
            error
              ? 'border-red-400 focus:border-red-400 focus:ring-1 focus:ring-red-200'
              : 'border-border focus:border-charcoal/50 focus:ring-1 focus:ring-charcoal/10',
            icon && 'pl-9',
            className
          )}
          {...props}
        />
      </div>
      {hint && !error && <p className="text-xs text-muted-grey font-body">{hint}</p>}
      {error && <p className="text-xs text-red-500 font-body">{error}</p>}
    </div>
  );
}
