import React from 'react';
import { PackagePlus, Wrench, ShoppingCart, ArrowDownLeft, Sliders, ArrowUpRight } from 'lucide-react';
import { Modal } from '../common/Modal';

export const QuickActionsModal = ({ isOpen, onClose, onSelectAction }) => {
  const actions = [
    {
      id: 'new_job',
      title: 'New repair job',
      description: 'Log vehicle intake, assign technician, and verify required parts stock.',
      icon: Wrench,
    },
    {
      id: 'new_part',
      title: 'Add spare part',
      description: 'Register a new SKU with bin coordinates, supplier, and alert threshold.',
      icon: PackagePlus,
    },
    {
      id: 'new_po',
      title: 'Create purchase request',
      description: 'Generate an order for low-stock items or repair job shortages.',
      icon: ShoppingCart,
    },
    {
      id: 'receive_stock',
      title: 'Receive stock delivery',
      description: 'Record delivered units and auto-reserve stock for waiting jobs.',
      icon: ArrowDownLeft,
    },
    {
      id: 'adjust_stock',
      title: 'Manual stock adjustment',
      description: 'Audit cycle count variances, returns, or damaged inventory write-offs.',
      icon: Sliders,
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quick actions"
      subtitle="Jump straight into a workshop or inventory workflow"
      maxWidth="max-w-lg"
    >
      <div className="divide-y divide-rule -my-2">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              type="button"
              key={act.id}
              onClick={() => {
                onClose();
                onSelectAction(act.id);
              }}
              className="w-full flex items-center justify-between gap-4 py-3.5 px-2 -mx-2 hover:bg-paper transition-colors duration-[120ms] text-left group rounded-control"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-control bg-paper-3 border border-rule text-ink-2 group-hover:text-accent group-hover:border-accent-rule flex items-center justify-center shrink-0 transition-colors duration-[120ms]">
                  <Icon className="w-4 h-4" strokeWidth={1.65} />
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-medium text-ink group-hover:text-accent transition-colors duration-[120ms]">
                    {act.title}
                  </div>
                  <p className="text-[12.5px] text-ink-muted mt-0.5 leading-snug">{act.description}</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-ink-subtle group-hover:text-accent shrink-0 transition-colors duration-[120ms]" />
            </button>
          );
        })}
      </div>
    </Modal>
  );
};
