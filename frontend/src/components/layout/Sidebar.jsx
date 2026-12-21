import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Layers,
  Wrench,
  ShoppingCart,
  Truck,
  AlertTriangle,
  BarChart3,
  LogOut,
  X,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { systemAPI } from '../../services/api';

export const Sidebar = ({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  alertCount = 0,
  onOpenSystemSpecs,
}) => {
  const { user, logout } = useAuth();
  const [apiHealth, setApiHealth] = useState({ ok: true, latency: null });

  useEffect(() => {
    let mounted = true;
    const ping = async () => {
      const t0 = performance.now();
      try {
        await systemAPI.healthCheck();
        if (mounted) {
          setApiHealth({ ok: true, latency: Math.round(performance.now() - t0) });
        }
      } catch {
        if (mounted) setApiHealth({ ok: false, latency: null });
      }
    };
    ping();
    const id = setInterval(ping, 45000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  const navigation = [
    { id: 'dashboard', name: 'Overview', icon: LayoutDashboard },
    { id: 'parts', name: 'Parts catalogue', icon: Package },
    { id: 'inventory', name: 'Stock ledger', icon: Layers },
    { id: 'jobs', name: 'Repair jobs', icon: Wrench },
    { id: 'purchases', name: 'Purchase requests', icon: ShoppingCart },
    { id: 'suppliers', name: 'Suppliers', icon: Truck },
    {
      id: 'alerts',
      name: 'Stock alerts',
      icon: AlertTriangle,
      count: alertCount > 0 ? alertCount : null,
    },
    { id: 'reports', name: 'Reports', icon: BarChart3 },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-obsidian/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-paper-2 border-r border-rule flex flex-col transition-transform duration-[220ms] ease-wp-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Masthead */}
        <div className="h-[68px] flex items-center justify-between px-6 border-b border-rule">
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setIsOpen(false);
            }}
            aria-label="WorkshopParts home"
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-8 h-8 rounded-control bg-ink text-paper-2 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
                <path
                  d="M4.5 16.5L8.5 7.5L12 13.5L15.5 7.5L19.5 16.5"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="19.5" cy="6.5" r="2" fill="var(--color-accent)" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="font-display text-[1.22rem] font-medium tracking-[-0.02em] leading-none text-ink block">
                WorkshopParts
              </span>
              <span className="text-[11.5px] text-ink-muted block mt-1 leading-none">
                Parts &amp; repair ledger
              </span>
            </div>
          </button>

          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-control text-ink-muted hover:bg-paper-3 hover:text-ink lg:hidden transition-colors duration-[120ms]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Rail */}
        <nav aria-label="Primary navigation" className="flex-1 py-5 px-3 overflow-y-auto">
          <div className="space-y-0.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative w-full flex items-center justify-between px-3 py-2 rounded-control text-[13.5px] transition-colors duration-[120ms] ${
                    isActive
                      ? 'bg-paper-3 text-ink font-medium'
                      : 'text-ink-2 hover:bg-paper hover:text-ink font-normal'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-accent rounded-full"
                    />
                  )}
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-accent' : 'text-ink-subtle'
                      }`}
                      strokeWidth={isActive ? 1.85 : 1.55}
                    />
                    <span className="truncate">{item.name}</span>
                  </div>
                  {item.count !== null && item.count !== undefined && (
                    <span className="font-mono text-[11px] font-medium tabular-nums px-1.5 py-0.5 rounded-badge bg-status-bad-soft text-status-bad border border-status-bad-rule">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Live API health + System Specs trigger */}
        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => {
              if (onOpenSystemSpecs) onOpenSystemSpecs();
              setIsOpen(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-control border border-rule bg-paper hover:border-rule-2 hover:bg-paper-3 transition-colors duration-[120ms] text-[12px]"
          >
            <span className="flex items-center gap-2 text-ink-2 font-medium">
              <Activity
                className={`w-3.5 h-3.5 ${apiHealth.ok ? 'text-status-ok' : 'text-status-bad'}`}
                strokeWidth={1.75}
              />
              <span>{apiHealth.ok ? 'API online' : 'API offline'}</span>
            </span>
            <span className="font-mono text-[11px] text-ink-muted tabular-nums">
              {apiHealth.latency !== null ? `${apiHealth.latency} ms` : 'Specs'}
            </span>
          </button>
        </div>

        {/* Signed-in operator block */}
        <div className="p-4 border-t border-rule bg-paper">
          <div className="flex items-center gap-3">
            <img
              src={
                user?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
              }
              alt={user?.name || 'Operator'}
              width="34"
              height="34"
              className="w-[34px] h-[34px] rounded-control object-cover border border-rule shrink-0 grayscale-[20%]"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-ink truncate leading-tight">
                {user?.name}
              </p>
              <p className="text-[11.5px] text-ink-muted truncate mt-0.5 leading-tight">
                {user?.role}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 text-ink-muted hover:text-status-bad hover:bg-status-bad-soft rounded-control transition-colors duration-[120ms]"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
