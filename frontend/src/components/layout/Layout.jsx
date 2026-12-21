import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GlobalSearchModal } from '../widgets/GlobalSearchModal';
import { QuickActionsModal } from '../widgets/QuickActionsModal';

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

  return (
    <div className="min-h-screen bg-paper flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={mobileMenuOpen}
        setIsOpen={setMobileMenuOpen}
        alertCount={alertCount}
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
    </div>
  );
};
