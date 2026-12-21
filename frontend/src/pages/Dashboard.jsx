import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Plus, RefreshCw, ShoppingCart } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { dashboardAPI } from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { FluidTabs } from '../components/common/FluidTabs';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  formatCurrency,
  formatDate,
  getJobStatusConfig,
  getPartCategoryImage,
} from '../utils/formatters';

const PIE_COLORS = [
  '#161d2b',
  '#a82a2a',
  '#2a5482',
  '#246348',
  '#94621f',
  '#566070',
  '#5d7ea1',
  '#8b5b5f',
];

const ChartTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-obsidian text-obsidian-ink px-3.5 py-2.5 rounded-control shadow-sheet text-[12px] border border-obsidian-rule">
      {label && <div className="text-obsidian-muted mb-1 font-mono">{label}</div>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-obsidian-muted">
              <span
                className="w-2 h-2 rounded-[2px] shrink-0"
                style={{ backgroundColor: entry.color || entry.payload?.fill }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-medium tabular-nums text-obsidian-ink">
              {formatter ? formatter(entry.value, entry.name, entry) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Dashboard = ({ onNavigate, onQuickAction }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [movementSeries, setMovementSeries] = useState('all');

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await dashboardAPI.getStats();
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading || !data) {
    return <LoadingSkeleton rows={7} cols={4} />;
  }

  const { stats, charts, criticalAlerts, recentJobs, recentMovements } = data;
  const totalAlerts = stats.lowStockCount + stats.outOfStockCount;

  return (
    <div className="space-y-8 animate-sheet-in">
      {/* Editorial Atelier Masthead */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch wp-panel overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between min-w-0">
          <div>
            <h2 className="font-display text-[2rem] sm:text-[2.45rem] font-normal tracking-[-0.025em] leading-[1.08] text-ink max-w-[19ch]">
              Workshop inventory at a glance.
            </h2>
            <p className="mt-3 text-[14.5px] text-ink-muted leading-relaxed max-w-[46ch]">
              {stats.waitingForPartsJobsCount > 0
                ? `${stats.waitingForPartsJobsCount} repair job${stats.waitingForPartsJobsCount === 1 ? ' is' : 's are'} currently held waiting for spare parts, with ${totalAlerts} SKUs at or below minimum stock threshold.`
                : `All active repair jobs have their required parts reserved. ${totalAlerts} SKUs are below minimum buffer level.`}
            </p>
          </div>

          <div className="mt-7 pt-5 border-t border-rule flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="accent"
                size="md"
                onClick={() => onQuickAction('new_job')}
                icon={Plus}
              >
                New repair job
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => onQuickAction('new_po')}
                icon={ShoppingCart}
              >
                Create order
              </Button>
              <Button
                variant="ghost"
                size="md"
                onClick={fetchDashboard}
                icon={RefreshCw}
              >
                Refresh
              </Button>
            </div>
            <span className="text-[12.5px] text-ink-muted">
              <span className="font-mono text-ink tabular-nums">{stats.totalPartsCount}</span> SKUs indexed
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-[240px] bg-paper-3 border-t lg:border-t-0 lg:border-l border-rule overflow-hidden">
          <img
            src="/images/workshop-banner.jpg"
            alt="Precision brake rotor, aluminum filter housing, brass fittings, and ceramic pads on limestone bench"
            width="1280"
            height="720"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

      {/* Single-Surface Hairline KPI Register */}
      <section className="wp-panel overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 sm:divide-x divide-rule">
        <StatCard
          index="01"
          title="Stock valuation"
          value={formatCurrency(stats.totalStockValue)}
          subtext={`${stats.totalStockUnits} physical units on shelf`}
          tone="default"
          onClick={() => onNavigate('reports')}
        />
        <StatCard
          index="02"
          title="Jobs waiting for parts"
          value={stats.waitingForPartsJobsCount}
          subtext="Repair tickets blocked by shortage"
          tone={stats.waitingForPartsJobsCount > 0 ? 'bad' : 'ok'}
          onClick={() => onNavigate('alerts')}
        />
        <StatCard
          index="03"
          title="Reorder alerts"
          value={totalAlerts}
          subtext={`${stats.outOfStockCount} out of stock, ${stats.lowStockCount} low`}
          tone={stats.outOfStockCount > 0 ? 'warn' : 'ok'}
          onClick={() => onNavigate('alerts')}
        />
        <StatCard
          index="04"
          title="Active repair jobs"
          value={stats.activeRepairJobsCount}
          subtext={`${stats.pendingPurchaseRequestsCount} open purchase requests`}
          tone="default"
          onClick={() => onNavigate('jobs')}
        />
      </section>

      {/* Interactive End-to-End Automation Strip */}
      <section className="wp-panel overflow-hidden">
        <div className="px-6 py-4 border-b border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-paper">
          <h3 className="font-display text-[1.1rem] font-medium text-ink">
            Automated shortage-to-bay workflow
          </h3>
          <span className="text-[12px] text-ink-muted">Click any stage to inspect live records</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-rule">
          {[
            {
              step: '01',
              title: 'Job intake',
              desc: 'Add parts to a service ticket',
              tab: 'jobs',
            },
            {
              step: '02',
              title: 'Stock validation',
              desc: 'Shortages auto-flag waiting jobs',
              tab: 'alerts',
            },
            {
              step: '03',
              title: 'Purchase request',
              desc: 'Generate PO for missing qty',
              tab: 'purchases',
            },
            {
              step: '04',
              title: 'Auto-reserve & resume',
              desc: 'Received stock clears the bay',
              tab: 'inventory',
            },
          ].map((stage) => (
            <button
              type="button"
              key={stage.step}
              onClick={() => onNavigate(stage.tab)}
              className="group p-5 text-left hover:bg-paper transition-colors duration-[140ms] flex items-start justify-between gap-3"
            >
              <div>
                <span className="font-mono text-[11px] text-accent font-medium">{stage.step}</span>
                <div className="text-[14px] font-medium text-ink mt-1 group-hover:text-accent transition-colors duration-[120ms]">
                  {stage.title}
                </div>
                <p className="text-[12.5px] text-ink-muted mt-0.5 leading-snug">{stage.desc}</p>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-ink-subtle group-hover:text-accent shrink-0 mt-0.5 transition-colors duration-[120ms]"
                strokeWidth={1.65}
              />
            </button>
          ))}
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 wp-panel p-6 flex flex-col min-w-0">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-rule mb-5">
            <div>
              <h3 className="font-display text-[1.25rem] font-medium tracking-[-0.015em] text-ink">
                Stock movement volume
              </h3>
              <p className="text-[12.5px] text-ink-muted mt-0.5">
                Units received against units issued to service bays
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="wp-link shrink-0"
            >
              <span>Full ledger</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <FluidTabs
              value={movementSeries}
              onChange={setMovementSeries}
              ariaLabel="Filter stock movement series"
              items={[
                { id: 'all', label: 'All' },
                { id: 'received', label: 'Received' },
                { id: 'issued', label: 'Issued' },
              ]}
            />
            <div className="flex items-center gap-4 text-[12px] text-ink-2">
              {(movementSeries === 'all' || movementSeries === 'received') && (
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--chart-1)]" />
                  Received
                </span>
              )}
              {(movementSeries === 'all' || movementSeries === 'issued') && (
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--chart-2)]" />
                  Issued
                </span>
              )}
            </div>
          </div>

          <div className="h-[248px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.movementChartData}
                margin={{ top: 8, right: 6, left: -18, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="2 3" stroke="#d9dfe8" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#5b6472', fontFamily: 'IBM Plex Mono' }}
                  axisLine={{ stroke: '#d9dfe8' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#5b6472', fontFamily: 'IBM Plex Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'oklch(94.4% 0.006 252 / 0.7)' }} />
                {(movementSeries === 'all' || movementSeries === 'received') && (
                  <Bar dataKey="received" name="Received" fill="#161d2b" radius={[3, 3, 0, 0]} maxBarSize={38} />
                )}
                {(movementSeries === 'all' || movementSeries === 'issued') && (
                  <Bar dataKey="issued" name="Issued" fill="#a82a2a" radius={[3, 3, 0, 0]} maxBarSize={38} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 wp-panel p-6 flex flex-col min-w-0">
          <div className="pb-4 border-b border-rule mb-5">
            <h3 className="font-display text-[1.25rem] font-medium tracking-[-0.015em] text-ink">
              Inventory by category
            </h3>
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              Distribution of SKUs and stock value
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center flex-1">
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="category"
                    stroke="none"
                  >
                    {charts.categoryDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={
                      <ChartTooltip
                        formatter={(val, _name, item) =>
                          `${val} SKUs (${formatCurrency(item.payload.value)})`
                        }
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="divide-y divide-rule text-[12px]">
              {charts.categoryDistribution.slice(0, 6).map((cat, idx) => (
                <div key={cat.category} className="flex items-center justify-between py-1.5 gap-2">
                  <span className="flex items-center gap-2 text-ink-2 truncate">
                    <span
                      className="w-2 h-2 rounded-[2px] shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="truncate">{cat.category}</span>
                  </span>
                  <span className="font-mono text-ink tabular-nums shrink-0">{cat.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline & Immediate Inventory Attention */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 wp-panel p-6 flex flex-col min-w-0">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-rule mb-5">
            <div>
              <h3 className="font-display text-[1.25rem] font-medium tracking-[-0.015em] text-ink">
                Repair job pipeline
              </h3>
              <p className="text-[12.5px] text-ink-muted mt-0.5">
                Tickets by current workshop stage
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="wp-link shrink-0"
            >
              <span>All jobs</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={charts.jobStatusData}
                margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="2 3" horizontal={false} stroke="#dfd9ce" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#636873', fontFamily: 'IBM Plex Mono' }}
                  axisLine={{ stroke: '#dfd9ce' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="status"
                  tick={{ fontSize: 11.5, fill: '#2a303c', fontFamily: 'Host Grotesk' }}
                  width={116}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'oklch(94.4% 0.008 78 / 0.65)' }} />
                <Bar dataKey="count" name="Jobs" fill="#2a5482" radius={[0, 3, 3, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 wp-panel overflow-hidden flex flex-col min-w-0">
          <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-rule">
            <div>
              <h3 className="font-display text-[1.25rem] font-medium tracking-[-0.015em] text-ink">
                Low-stock attention
              </h3>
              <p className="text-[12.5px] text-ink-muted mt-0.5">
                Parts at or below minimum shelf threshold
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('alerts')}>
              All alerts ({totalAlerts})
            </Button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="wp-table-head">
                <tr>
                  <th>Part</th>
                  <th className="text-right">Available</th>
                  <th className="text-right">Minimum</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {criticalAlerts.map((item) => (
                  <tr key={item._id} className="wp-table-row">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={getPartCategoryImage(item.category)}
                          alt=""
                          width="38"
                          height="38"
                          className="w-[38px] h-[38px] rounded-control object-cover border border-rule shrink-0 bg-paper-3"
                        />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-ink truncate">
                            {item.name}
                          </div>
                          <div className="font-mono text-[11.5px] text-ink-muted">
                            {item.sku}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.isOut ? (
                        <Badge variant="bg-status-bad-soft text-status-bad border-status-bad-rule">
                          0 out of stock
                        </Badge>
                      ) : (
                        <Badge variant="bg-status-warn-soft text-status-warn border-status-warn-rule">
                          {item.available} low
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[13px] text-ink-2 tabular-nums">
                      {item.minimumStockLevel}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onQuickAction('new_po', { partId: item._id })}
                      >
                        Order
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom Registers: Recent Jobs & Stock Movements */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="wp-panel p-6 min-w-0">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-rule mb-2">
            <div>
              <h3 className="font-display text-[1.25rem] font-medium tracking-[-0.015em] text-ink">
                Recent repair jobs
              </h3>
              <p className="text-[12.5px] text-ink-muted mt-0.5">
                Latest updated service bay tickets
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="wp-link shrink-0"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="divide-y divide-rule">
            {recentJobs.map((job) => {
              const statusCfg = getJobStatusConfig(job.status);
              return (
                <button
                  type="button"
                  key={job._id}
                  onClick={() => onNavigate('jobs', job._id)}
                  className="w-full py-3.5 px-2 -mx-2 rounded-control flex items-center justify-between gap-4 hover:bg-paper transition-colors duration-[120ms] text-left"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span className="font-mono text-[13px] font-medium text-ink">
                        {job.jobId}
                      </span>
                      <span className="text-[13.5px] font-medium text-ink-2 truncate">
                        {job.customerName}
                      </span>
                    </div>
                    <div className="text-[12px] text-ink-muted mt-0.5 flex items-center gap-2.5">
                      <span className="font-mono">{job.registrationNumber}</span>
                      <span>
                        {job.vehicleDetails?.make} {job.vehicleDetails?.model}
                      </span>
                    </div>
                  </div>
                  <Badge variant={statusCfg.color}>{statusCfg.label}</Badge>
                </button>
              );
            })}
          </div>
        </div>

        <div className="wp-panel p-6 min-w-0">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-rule mb-2">
            <div>
              <h3 className="font-display text-[1.25rem] font-medium tracking-[-0.015em] text-ink">
                Recent movements
              </h3>
              <p className="text-[12.5px] text-ink-muted mt-0.5">
                Immutable receipts, reservations and issues
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="wp-link shrink-0"
            >
              <span>Audit trail</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="divide-y divide-rule">
            {recentMovements.map((mov) => {
              const isReceived = mov.type === 'RECEIVED' || mov.type === 'ADJUSTMENT_INCREASE';
              const isIssued = mov.type === 'ISSUED' || mov.type === 'ADJUSTMENT_DECREASE';
              const badgeColor = isReceived
                ? 'bg-status-ok-soft text-status-ok border-status-ok-rule'
                : isIssued
                ? 'bg-status-info-soft text-status-info border-status-info-rule'
                : 'bg-status-warn-soft text-status-warn border-status-warn-rule';

              return (
                <div
                  key={mov._id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-ink truncate">
                      {mov.partName}
                    </div>
                    <div className="text-[12px] text-ink-muted mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      <span className="font-mono">{mov.movementId}</span>
                      <span>{formatDate(mov.createdAt)}</span>
                      {mov.referenceId && (
                        <span className="font-mono text-ink-2">{mov.referenceId}</span>
                      )}
                    </div>
                  </div>
                  <Badge variant={badgeColor} className="font-mono tabular-nums">
                    {isReceived ? `+${mov.quantity}` : `-${mov.quantity}`} {mov.type.toLowerCase().replace('_', ' ')}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
