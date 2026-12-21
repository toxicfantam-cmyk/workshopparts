import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
  showClose = true,
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-obsidian/55 backdrop-blur-[2px] transition-opacity duration-[200ms]"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
        <div
          className={`relative w-full ${maxWidth} rounded-sheet bg-paper-2 text-left shadow-sheet border border-rule animate-sheet-in overflow-hidden`}
          onClick={(e) => e.stopPropagation()}
        >
          {(title || showClose) && (
            <div className="flex items-start justify-between gap-4 border-b border-rule px-6 py-5 bg-paper">
              <div className="min-w-0">
                {title && (
                  <h3 className="font-display text-[1.45rem] font-medium tracking-[-0.02em] leading-tight text-ink">
                    {title}
                  </h3>
                )}
                {subtitle && (
                  <p className="text-[13px] text-ink-muted mt-1 leading-snug">{subtitle}</p>
                )}
              </div>
              {showClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="rounded-control p-1.5 text-ink-muted hover:bg-paper-3 hover:text-ink transition-colors duration-[120ms] shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
            </div>
          )}

          <div className="px-6 py-5 max-h-[78vh] overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>
  );
};
