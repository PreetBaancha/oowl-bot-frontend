import React from 'react';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export default function Switch({
  checked,
  onChange,
  disabled = false,
  size = 'md',
  className = '',
}: SwitchProps) {
  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  const sizes = {
    sm: {
      track: 'w-8 h-4.5 p-0.5',
      thumb: 'w-3.5 h-3.5',
      translate: 'translate-x-3.5',
    },
    md: {
      track: 'w-9 h-5 p-0.5',
      thumb: 'w-4 h-4',
      translate: 'translate-x-4',
    },
  };

  const currentSize = sizes[size];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleToggle}
      className={`rounded-full flex items-center transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
        checked ? 'bg-secondary-500' : 'bg-zinc-300 dark:bg-zinc-700'
      } ${currentSize.track} ${className}`}
    >
      <div
        className={`bg-white rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
          checked ? currentSize.translate : 'translate-x-0'
        } ${currentSize.thumb}`}
      />
    </button>
  );
}
