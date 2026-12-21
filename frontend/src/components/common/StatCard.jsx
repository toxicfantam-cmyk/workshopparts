import React from 'react';

export const StatCard = ({
  title,
  value,
  subtext,
  tone = 'default',
  color,
  onClick,
  index,
}) => {
  const effectiveTone =
    tone !== 'default'
      ? tone
      : color === 'rose'
      ? 'bad'
      : color === 'amber'
      ? 'warn'
      : color === 'emerald'
      ? 'ok'
      : 'default';

  const valueColor = {
    default: 'text-ink',
    bad: 'text-status-bad',
    warn: 'text-status-warn',
    ok: 'text-status-ok',
    accent: 'text-accent',
  }[effectiveTone] || 'text-ink';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group text-left w-full py-5 px-5 bg-transparent border-b border-rule sm:border-b-0 transition-colors duration-[150ms] ease-wp-out ${
        onClick ? 'hover:bg-paper-2 cursor-pointer' : 'cursor-default'
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium text-ink-muted leading-snug">{title}</span>
        {index && (
          <span className="font-mono text-[11px] text-ink-subtle tabular-nums">{index}</span>
        )}
      </div>

      <div
        className={`mt-2.5 font-display text-[2rem] leading-[1.08] tracking-[-0.025em] font-medium tabular-nums ${valueColor}`}
      >
        {value}
      </div>

      {subtext && (
        <p className="mt-2 text-[12.5px] text-ink-muted leading-snug">{subtext}</p>
      )}
    </button>
  );
};
