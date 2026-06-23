import React, { forwardRef } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: (string | SelectOption)[];
  placeholder?: string;
  containerClassName?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      options,
      placeholder,
      containerClassName = 'w-full',
      className = '',
      id,
      required,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={`space-y-1.5 ${containerClassName}`}>
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-medium text-text-secondary dark:text-zinc-300"
          >
            {label} {required && <span className="text-danger-500">*</span>}
          </label>
        )}
        <select
          id={selectId}
          ref={ref}
          disabled={disabled}
          className={`w-full px-4 py-2.5 rounded-xl border bg-bg-input dark:bg-zinc-950/30 text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed ${error
              ? 'border-danger-500 dark:border-danger-500/70 focus:ring-danger-500/20 focus:border-danger-600'
              : 'border-border-theme dark:border-zinc-800'
            } ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt, index) => {
            const val = typeof opt === 'string' ? opt : opt.value;
            const text = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={`${val}-${index}`} value={val}>
                {text}
              </option>
            );
          })}
          {children}
        </select>
        {error && <p className="text-xs text-danger-500 mt-1">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
