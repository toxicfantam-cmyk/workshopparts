import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  className = '',
  icon: Icon,
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-medium select-none whitespace-nowrap transition-[color,background-color,border-color,opacity,transform] duration-[120ms] ease-wp-out active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0';

  const sizeClasses =
    {
      sm: 'text-[13px] h-8 px-3 rounded-control gap-1.5',
      md: 'text-[13.5px] h-9 px-3.5 rounded-control gap-2',
      lg: 'text-[14.5px] h-11 px-5 rounded-control gap-2.5',
      icon: 'h-9 w-9 rounded-control',
    }[size] || 'text-[13.5px] h-9 px-3.5 rounded-control gap-2';

  const variantClasses =
    {
      primary:
        'bg-ink text-paper-2 border border-ink hover:bg-ink-2 hover:border-ink-2',
      blue:
        'bg-accent text-accent-ink border border-accent hover:bg-accent-deep hover:border-accent-deep',
      accent:
        'bg-accent text-accent-ink border border-accent hover:bg-accent-deep hover:border-accent-deep',
      secondary:
        'bg-paper-2 text-ink border border-rule hover:border-rule-2 hover:bg-paper',
      outline:
        'bg-transparent text-ink-2 border border-rule hover:border-ink hover:text-ink',
      ghost:
        'bg-transparent text-ink-2 border border-transparent hover:bg-paper-3 hover:text-ink',
      danger:
        'bg-status-bad-soft text-status-bad border border-status-bad-rule hover:bg-status-bad hover:text-paper-2 hover:border-status-bad',
      success:
        'bg-status-ok text-paper-2 border border-status-ok hover:opacity-90',
    }[variant] || 'bg-ink text-paper-2 border border-ink hover:bg-ink-2';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
      ) : null}
      {children}
    </button>
  );
};
