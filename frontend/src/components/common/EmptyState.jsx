import React from 'react';
import { PackageOpen } from 'lucide-react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon = PackageOpen,
  title = 'No records found',
  description = 'There are no items matching your current criteria.',
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center bg-paper-2">
      <div className="w-11 h-11 rounded-control bg-paper-3 border border-rule flex items-center justify-center text-ink-muted mb-4">
        <Icon className="w-5 h-5" strokeWidth={1.5} />
      </div>
      <h3 className="font-display text-xl font-medium text-ink tracking-[-0.015em]">{title}</h3>
      <p className="mt-1.5 text-[13.5px] text-ink-muted max-w-sm leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
