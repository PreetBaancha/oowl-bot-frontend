import React from 'react';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'danger' | 'success' | 'info' | 'warning';
}

export default function Alert({
  children,
  className = '',
  variant = 'danger',
  ...props
}: AlertProps) {
  const baseStyles = 'p-3 text-xs font-semibold rounded-xl leading-relaxed border transition-colors duration-300';

  const variants = {
    danger: 'bg-danger-50 dark:bg-danger-950/20 border-danger-100 dark:border-danger-900/30 text-danger-600 dark:text-danger-400',
    success: 'bg-secondary-500/10 dark:bg-secondary-500/5 border-secondary-500/20 text-secondary-600 dark:text-secondary-400',
    info: 'bg-primary-500/10 dark:bg-primary-500/5 border-primary-500/20 text-primary-600 dark:text-primary-400',
    warning: 'bg-amber-500/10 dark:bg-amber-500/5 border-amber-500/20 text-amber-600 dark:text-amber-400',
  };

  return (
    <div
      role="alert"
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
