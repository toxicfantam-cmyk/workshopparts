import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter email and password', 'warning');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      showToast('Welcome back to WorkshopParts', 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    try {
      await login(demoEmail, demoPassword);
      showToast(`Signed in as ${demoEmail}`, 'success');
    } catch {
      showToast('Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    {
      name: 'Vikram Malhotra',
      role: 'Admin',
      note: 'Full ledger, approvals & deletions',
      email: 'admin@workshopparts.com',
      pass: 'admin123',
      index: '01',
    },
    {
      name: 'Suresh Patel',
      role: 'Inventory Manager',
      note: 'Parts, stock movements & orders',
      email: 'manager@workshopparts.com',
      pass: 'manager123',
      index: '02',
    },
    {
      name: 'Rajesh Kumar',
      role: 'Technician',
      note: 'Assigned bay jobs & parts check',
      email: 'rajesh.tech@workshopparts.com',
      pass: 'tech123',
      index: '03',
    },
  ];

  return (
    <div className="min-h-screen bg-paper grid grid-cols-1 lg:grid-cols-12">
      {/* Left Editorial Photography Plate */}
      <div className="hidden lg:flex lg:col-span-7 relative overflow-hidden bg-obsidian min-h-screen">
        <img
          src="/images/login-atelier.jpg"
          alt="Sunlit automotive engineering workshop with classic dark coupe on flush lift"
          width="1200"
          height="1600"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, oklch(12% 0.015 258 / 0.88) 0%, oklch(12% 0.015 258 / 0.34) 42%, oklch(12% 0.015 258 / 0.14) 100%)',
          }}
        />

        <div className="relative z-10 flex flex-col justify-between w-full p-10 xl:p-14 text-obsidian-ink">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-control bg-paper-2 text-ink flex items-center justify-center shrink-0">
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
            <span className="font-display text-[1.35rem] font-medium tracking-[-0.02em] leading-none">
              WorkshopParts
            </span>
          </div>

          <div className="max-w-lg">
            <h1 className="font-display text-[2.65rem] xl:text-[3.15rem] font-normal leading-[1.08] tracking-[-0.025em] text-obsidian-ink">
              Every component accounted for, from receiving bay to road test.
            </h1>
            <p className="mt-4 text-[15px] text-obsidian-muted leading-relaxed max-w-md">
              A precision inventory and repair job ledger built for workshops tracking stock levels, part shortages, and supplier deliveries.
            </p>
            <div className="mt-8 pt-5 border-t border-obsidian-ink/20 flex items-center gap-8 text-[12.5px] text-obsidian-muted tabular-nums">
              <div>
                <span className="text-obsidian-ink block text-[15px] font-medium font-mono">23</span>
                <span>seeded SKUs</span>
              </div>
              <div>
                <span className="text-obsidian-ink block text-[15px] font-medium font-mono">5</span>
                <span>OEM suppliers</span>
              </div>
              <div>
                <span className="text-obsidian-ink block text-[15px] font-medium font-mono">INR</span>
                <span>live valuation</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-in Sheet */}
      <div className="lg:col-span-5 flex flex-col justify-center px-6 py-12 sm:px-12 xl:px-16 bg-paper">
        <div className="w-full max-w-[390px] mx-auto">
          {/* Mobile Brand Mark */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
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
            <span className="font-display text-[1.25rem] font-medium tracking-[-0.02em] text-ink">
              WorkshopParts
            </span>
          </div>

          <div className="mb-8">
            <h2 className="font-display text-[2rem] font-medium tracking-[-0.025em] leading-[1.12] text-ink">
              Sign in to the ledger
            </h2>
            <p className="mt-2 text-[14px] text-ink-muted leading-snug">
              Use your workshop credentials or choose a demo role below.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="login-email" className="wp-label">
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="manager@workshopparts.com"
                className="wp-input !h-10"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="wp-label">
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="wp-input !h-10"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full justify-between px-4"
              >
                <span>Sign in</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Button>
            </div>
          </form>

          {/* Hairline Demo Accounts Index */}
          <div className="mt-10 pt-6 border-t border-rule">
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="font-sans text-[13px] font-medium text-ink">Demo operator access</h3>
              <span className="text-[12px] text-ink-muted">One click</span>
            </div>

            <div className="divide-y divide-rule border-y border-rule">
              {demoAccounts.map((acc) => (
                <button
                  type="button"
                  key={acc.email}
                  disabled={loading}
                  onClick={() => handleQuickLogin(acc.email, acc.pass)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left group hover:bg-paper-2 px-2 -mx-2 rounded-control transition-colors duration-[120ms] disabled:opacity-60"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-[11px] text-ink-subtle tabular-nums shrink-0">
                      {acc.index}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-medium text-ink group-hover:text-accent transition-colors duration-[120ms] flex items-baseline gap-2">
                        <span>{acc.name}</span>
                        <span className="text-[12px] font-normal text-ink-muted">{acc.role}</span>
                      </div>
                      <div className="text-[12px] text-ink-muted truncate mt-0.5">{acc.note}</div>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-ink-subtle group-hover:text-accent shrink-0 transition-colors duration-[120ms]"
                    strokeWidth={1.65}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
