import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'section' | 'article' | 'main' | 'form';
}

export default function Card({
  children,
  className = '',
  as: Component = 'div',
  ...props
}: CardProps) {
  const Tag = Component as any;
  return (
    <Tag
      className={`bg-bg-card/70 dark:bg-bg-card/50 backdrop-blur-md rounded-2xl border border-border-theme dark:border-zinc-800/80 shadow-xl p-6 sm:p-8 ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
