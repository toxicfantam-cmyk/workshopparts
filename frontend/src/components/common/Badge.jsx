import React from 'react';

export const Badge = ({ children, variant = 'bg-paper-3 text-ink-2 border-rule', className = '', size = 'md' }) => {
  const sizeClasses =
    size === 'sm'
      ? 'px-2 py-0.5 text-[11px] font-medium leading-tight'
      : 'px-2.5 py-0.5 text-[12px] font-medium leading-snug';

  return (
    <span
      className={`inline-flex items-center rounded-badge border whitespace-nowrap ${sizeClasses} ${variant} ${className}`}
    >
      {children}
    </span>
  );
};
