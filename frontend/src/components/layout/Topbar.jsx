import React from 'react';
import { Menu, Search, Plus, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button';
import { systemAPI } from '../../services/api';
import { useNotification } from '../../context/NotificationContext';

export const Topbar = ({
  activeTab,
  onOpenMobileMenu,
  onOpenSearch,
  onOpenQuickActions,
  onRefreshData,
}) => {
  const { showToast } = useNotification();

  const getPageMeta = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Overview', note: 'Inventory valuation, jobs & movement ledger' };
      case 'parts':
        return { title: 'Parts catalogue', note: 'SKUs, bin locations, compatibility & pricing' };
      case 'inventory':
        return { title: 'Stock ledger', note: 'Audited receipts, reservations & adjustments' };
      case 'jobs':
        return { title: 'Repair jobs', note: 'Service bay tickets & automated part allocation' };
      case 'purchases':
        return { title: 'Purchase requests', note: 'Supplier orders, approvals & goods receipt' };
      case 'suppliers':
        return { title: 'Suppliers', note: 'Distributors, lead terms & order history' };
      case 'alerts':
        return { title: 'Stock alerts', note: 'Minimum threshold breaches & blocked jobs' };
      case 'reports':
        return { title: 'Reports', note: 'Valuation, consumption & procurement exports' };
      default:
        return { title: 'WorkshopParts', note: 'Parts & repair ledger' };
    }
  };

  const handleResetDemoData = async () => {
    if (!window.confirm('Reset database to default demo data?')) return;
    try {
      await systemAPI.resetDatabase();
      showToast('Database reset to default demo records', 'success');
      if (onRefreshData) onRefreshData();
    } catch {
      showToast('Failed to reset demo data', 'error');
    }
  };

  const { title, note } = getPageMeta();

  return (
    <header className="sticky top-0 z-30 h-[68px] bg-paper-2/85 backdrop-blur-md border-b border-rule px-4 sm:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onOpenMobileMenu}
          className="p-2 -ml-2 rounded-control text-ink-2 hover:bg-paper-3 lg:hidden transition-colors duration-[120ms]"
        >
          <Menu className="w-5 h-5" strokeWidth={1.65} />
        </button>
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-display text-[1.45rem] sm:text-[1.6rem] font-medium tracking-[-0.02em] leading-none text-ink truncate">
            {title}
          </h1>
          <span className="hidden md:inline text-[12.5px] text-ink-muted truncate">
            {note}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="h-9 flex items-center gap-2.5 text-[13px] text-ink-muted bg-paper hover:bg-paper-3 border border-rule px-3 rounded-control transition-colors duration-[120ms]"
        >
          <Search className="w-3.5 h-3.5 text-ink-subtle" strokeWidth={1.75} />
          <span className="hidden md:inline">Search ledger</span>
          <kbd className="hidden md:inline-block font-mono text-[11px] text-ink-subtle bg-paper-2 border border-rule rounded px-1.5 py-0.5 leading-none">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={handleResetDemoData}
          title="Reset database with initial demo records"
          className="hidden sm:flex h-9 items-center gap-1.5 text-[13px] font-medium text-ink-2 hover:text-ink bg-paper-2 border border-rule hover:border-rule-2 px-3 rounded-control transition-colors duration-[120ms]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-ink-subtle" strokeWidth={1.7} />
          <span>Reset demo</span>
        </button>

        <Button
          variant="primary"
          size="md"
          onClick={onOpenQuickActions}
          icon={Plus}
        >
          <span className="hidden sm:inline">New entry</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>
    </header>
  );
};
