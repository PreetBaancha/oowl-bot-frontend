import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  rightElement?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
    helperText,
    containerClassName = 'w-full',
    className = '',
    id,
    required,
    disabled,
    rightElement,
    ...props
  },
  ref
) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-text-secondary dark:text-zinc-300"
          >
            {label} {required && <span className="text-danger-500">*</span>}
          </label>
        )}
        <div className="relative w-full">
          <input
            id={inputId}
            ref={ref}
            disabled={disabled}
            className={`w-full px-4 py-2.5 rounded-xl border bg-bg-input dark:bg-zinc-950/30 text-text-primary dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed ${
              error
                ? 'border-danger-500 dark:border-danger-500/70 focus:ring-danger-500/20 focus:border-danger-600'
                : 'border-border-theme dark:border-zinc-800'
            } ${rightElement ? 'pr-24' : ''} ${className}`}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {rightElement}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-danger-500 mt-1">{error}</p>}
        {!error && helperText && <p className="text-xs text-text-muted mt-1">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
