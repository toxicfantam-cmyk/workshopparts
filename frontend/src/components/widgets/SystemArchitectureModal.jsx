import React, { useState, useEffect } from 'react';
import { Server, Database, ShieldCheck, ExternalLink, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { systemAPI } from '../../services/api';

const formatUptime = (seconds = 0) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

const formatDbMode = (mode) => {
  switch (mode) {
    case 'cloud-atlas':
      return 'MongoDB Atlas (cloud)';
    case 'local-mongodb':
      return 'Local MongoDB';
    case 'embedded-persistent':
      return 'Embedded MongoDB (disk)';
    case 'embedded-memory':
      return 'Embedded MongoDB (memory)';
    default:
      return mode || 'Checking';
  }
};

export const SystemArchitectureModal = ({ isOpen, onClose }) => {
  const [info, setInfo] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadInfo = async () => {
    setLoading(true);
    setError(null);
    const start = performance.now();
    try {
      const res = await systemAPI.getInfo();
      setLatencyMs(Math.round(performance.now() - start));
      if (res.data?.success) setInfo(res.data);
    } catch {
      setError('Unable to reach backend API. Verify the Node/Express server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) loadInfo();
  }, [isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="System architecture & live status"
      subtitle="Real-time backend health, database records, and REST API overview."
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6 text-[13px]">
        {/* Live backend telemetry strip */}
        <div className="wp-panel overflow-hidden grid grid-cols-1 sm:grid-cols-3 sm:divide-x divide-rule">
          <div className="p-4 border-b sm:border-b-0 border-rule">
            <div className="flex items-center gap-2 text-ink-muted text-[12px]">
              <Server className="w-3.5 h-3.5" strokeWidth={1.65} />
              <span>API status</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              {error ? (
                <Badge variant="bg-status-bad-soft text-status-bad border-status-bad-rule">Offline</Badge>
              ) : (
                <Badge variant="bg-status-ok-soft text-status-ok border-status-ok-rule">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Online
                </Badge>
              )}
              {latencyMs !== null && !error && (
                <span className="text-[12px] text-ink-2 tabular-nums">
                  <span className="font-mono">{latencyMs}</span> ms
                </span>
              )}
            </div>
          </div>

          <div className="p-4 border-b sm:border-b-0 border-rule">
            <div className="flex items-center gap-2 text-ink-muted text-[12px]">
              <Database className="w-3.5 h-3.5" strokeWidth={1.65} />
              <span>Database engine</span>
            </div>
            <div className="mt-2 font-medium text-ink">
              {info ? formatDbMode(info.database?.mode) : 'Connecting…'}
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center gap-2 text-ink-muted text-[12px]">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.65} />
              <span>Server uptime</span>
            </div>
            <div className="mt-2 font-mono font-medium text-ink tabular-nums">
              {info ? formatUptime(info.uptimeSeconds) : '0s'}
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-control bg-status-bad-soft border border-status-bad-rule text-status-bad text-[12.5px]">
            {error}
          </div>
        )}

        {/* Live Collection Counts */}
        {info?.counts && (
          <div>
            <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2.5">
              Live database collections
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-rule border border-rule rounded-control overflow-hidden">
              {[
                { label: 'Parts', value: info.counts.parts },
                { label: 'Suppliers', value: info.counts.suppliers },
                { label: 'Jobs', value: info.counts.repairJobs },
                { label: 'Orders', value: info.counts.purchaseRequests },
                { label: 'Movements', value: info.counts.stockMovements },
                { label: 'Users', value: info.counts.users },
              ].map((stat) => (
                <div key={stat.label} className="bg-paper-2 p-3 text-center">
                  <div className="font-display text-[1.4rem] font-medium text-ink leading-none tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-[11.5px] text-ink-muted mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stack summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
          <div>
            <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2">
              Technology stack
            </h4>
            <dl className="divide-y divide-rule border-y border-rule text-[12.5px]">
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-ink-muted">Frontend</dt>
                <dd className="text-ink font-medium">React 18, Vite, Tailwind, Recharts</dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-ink-muted">Backend</dt>
                <dd className="text-ink font-medium">Node.js, Express REST API</dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-ink-muted">Database</dt>
                <dd className="text-ink font-medium">MongoDB, Mongoose ODM</dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-ink-muted">Auth &amp; RBAC</dt>
                <dd className="text-ink font-medium">JWT, bcryptjs (3 roles)</dd>
              </div>
            </dl>
          </div>

          <div>
            <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2">
              Role permissions
            </h4>
            <dl className="divide-y divide-rule border-y border-rule text-[12.5px]">
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-ink font-medium">Admin</dt>
                <dd className="text-ink-muted">Full access, PO approval, delete</dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-ink font-medium">Inventory Manager</dt>
                <dd className="text-ink-muted">Parts, stock intake, POs, jobs</dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-ink font-medium">Technician</dt>
                <dd className="text-ink-muted">Assigned jobs &amp; status updates</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Core API endpoints */}
        {info?.endpoints && (
          <div>
            <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2">
              Core REST API routes
            </h4>
            <div className="divide-y divide-rule border-y border-rule">
              {info.endpoints.map((ep, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between gap-3 text-[12px]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-paper-3 border border-rule text-ink shrink-0">
                      {ep.method}
                    </span>
                    <span className="font-mono text-ink-2 truncate">{ep.path}</span>
                  </div>
                  <span className="text-ink-muted shrink-0">{ep.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer actions */}
        <div className="pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-3">
          <a
            href="https://github.com/toxicfantam-cmyk/workshopparts"
            target="_blank"
            rel="noreferrer"
            className="wp-link"
          >
            <span>View source on GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.7} />
          </a>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={loadInfo} loading={loading} icon={RefreshCw}>
              Ping API
            </Button>
            <Button variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
