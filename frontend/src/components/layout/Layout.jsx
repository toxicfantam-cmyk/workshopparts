import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GlobalSearchModal } from '../widgets/GlobalSearchModal';
import { QuickActionsModal } from '../widgets/QuickActionsModal';
import { SystemArchitectureModal } from '../widgets/SystemArchitectureModal';

export const Layout = ({
  children,
  activeTab,
  setActiveTab,
  alertCount,
  onQuickAction,
  onRefreshData,
  onNavigateDetail,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-paper flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={mobileMenuOpen}
        setIsOpen={setMobileMenuOpen}
        alertCount={alertCount}
        onOpenSystemSpecs={() => setSpecsOpen(true)}
      />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Topbar
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenQuickActions={() => setQuickActionsOpen(true)}
          alertCount={alertCount}
          onRefreshData={onRefreshData}
        />

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 max-w-[1380px] w-full mx-auto min-w-0">
          {children}
        </main>

        <footer className="border-t border-rule px-4 sm:px-8 py-4 text-[12px] text-ink-muted">
          <div className="max-w-[1380px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="font-display text-[13.5px] font-medium text-ink">WorkshopParts</span>
              <span>Full-stack spare parts &amp; repair ledger</span>
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setSpecsOpen(true)}
                className="hover:text-accent transition-colors duration-[120ms]"
              >
                Architecture &amp; API
              </button>
              <a
                href="https://github.com/toxicfantam-cmyk/workshopparts"
                target="_blank"
                rel="noreferrer"
                className="hover:text-accent transition-colors duration-[120ms]"
              >
                GitHub
              </a>
            </div>
          </div>
        </footer>
      </div>

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={(tab, id) => {
          if (tab === null && id === 'open_search') {
            setSearchOpen(true);
            return;
          }
          if (tab) {
            setActiveTab(tab);
            if (onNavigateDetail) onNavigateDetail(tab, id);
          }
        }}
      />

      <QuickActionsModal
        isOpen={quickActionsOpen}
        onClose={() => setQuickActionsOpen(false)}
        onSelectAction={(actionId) => {
          if (onQuickAction) onQuickAction(actionId);
        }}
      />

      <SystemArchitectureModal
        isOpen={specsOpen}
        onClose={() => setSpecsOpen(false)}
      />
    </div>
  );
};
