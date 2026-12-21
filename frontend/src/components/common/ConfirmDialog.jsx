import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  confirmVariant = 'danger',
  loading = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-md" showClose={false}>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-control bg-status-bad-soft border border-status-bad-rule text-status-bad flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" strokeWidth={1.6} />
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-xl font-medium text-ink tracking-[-0.015em]">{title}</h3>
          <p className="mt-1.5 text-[13.5px] text-ink-muted leading-relaxed">{message}</p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2.5 pt-4 border-t border-rule">
        <Button variant="secondary" size="md" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant={confirmVariant} size="md" onClick={onConfirm} loading={loading}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
};
