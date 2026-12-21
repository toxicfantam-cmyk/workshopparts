import React, { useState, useEffect } from 'react';
import { ShoppingCart, ArrowUpRight } from 'lucide-react';
import { inventoryAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { getPartCategoryImage } from '../utils/formatters';

export const Alerts = ({ onNavigate, onTriggerPO }) => {
  const { isManager } = useAuth();
  const { showToast } = useNotification();

  const [alertData, setAlertData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);
      try {
        const res = await inventoryAPI.getAlerts();
        if (res.data.success) setAlertData(res.data);
      } catch {
        showToast('Failed to load inventory alerts', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  if (loading || !alertData) {
    return <LoadingSkeleton rows={6} cols={3} />;
  }

  const {
    outOfStockCount,
    lowStockCount,
    waitingJobsCount,
    outOfStockParts,
    lowStockParts,
    waitingJobs,
  } = alertData;

  const totalAlerts = outOfStockCount + lowStockCount + waitingJobsCount;

  return (
    <div className="space-y-6 animate-sheet-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div>
          <h2 className="font-display text-[2rem] font-normal tracking-[-0.025em] leading-none text-ink">
            Stock alerts
          </h2>
          <p className="text-[13.5px] text-ink-muted mt-2">
            Stockouts, minimum buffer breaches and repair jobs currently held for parts.
          </p>
        </div>

        {isManager && (outOfStockParts.length > 0 || lowStockParts.length > 0) && (
          <Button
            variant="accent"
            size="md"
            onClick={() => onTriggerPO({ items: [...outOfStockParts, ...lowStockParts] })}
            icon={ShoppingCart}
          >
            Bulk restock order
          </Button>
        )}
      </div>

      {/* Single-surface hairline summary strip */}
      <div className="wp-panel overflow-hidden grid grid-cols-1 sm:grid-cols-3 sm:divide-x divide-rule">
        <button
          type="button"
          onClick={() => setActiveFilter('out')}
          className={`text-left p-5 transition-colors duration-[120ms] border-b sm:border-b-0 border-rule ${
            activeFilter === 'out' ? 'bg-status-bad-soft/55' : 'hover:bg-paper'
          }`}
        >
          <span className="text-[12.5px] font-medium text-ink-muted">Out of stock</span>
          <div className="mt-2 font-display text-[2.2rem] font-medium leading-none text-status-bad tabular-nums">
            {outOfStockCount}
          </div>
          <p className="mt-2 text-[12px] text-ink-muted">SKUs with zero available units</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('low')}
          className={`text-left p-5 transition-colors duration-[120ms] border-b sm:border-b-0 border-rule ${
            activeFilter === 'low' ? 'bg-status-warn-soft/65' : 'hover:bg-paper'
          }`}
        >
          <span className="text-[12.5px] font-medium text-ink-muted">Low stock</span>
          <div className="mt-2 font-display text-[2.2rem] font-medium leading-none text-status-warn tabular-nums">
            {lowStockCount}
          </div>
          <p className="mt-2 text-[12px] text-ink-muted">At or below minimum threshold</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('jobs')}
          className={`text-left p-5 transition-colors duration-[120ms] ${
            activeFilter === 'jobs' ? 'bg-status-info-soft/65' : 'hover:bg-paper'
          }`}
        >
          <span className="text-[12.5px] font-medium text-ink-muted">Blocked repair jobs</span>
          <div className="mt-2 font-display text-[2.2rem] font-medium leading-none text-ink tabular-nums">
            {waitingJobsCount}
          </div>
          <p className="mt-2 text-[12px] text-ink-muted">Tickets awaiting components</p>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
        {[
          { id: 'all', label: `All alerts (${totalAlerts})` },
          { id: 'out', label: `Out of stock (${outOfStockCount})` },
          { id: 'low', label: `Low stock (${lowStockCount})` },
          { id: 'jobs', label: `Blocked jobs (${waitingJobsCount})` },
        ].map((tab) => {
          const active = activeFilter === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`relative px-3.5 py-2.5 text-[13px] whitespace-nowrap transition-colors duration-[120ms] ${
                active ? 'text-ink font-medium' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
              {active && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-accent" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Waiting Jobs Section */}
      {(activeFilter === 'all' || activeFilter === 'jobs') && waitingJobs.length > 0 && (
        <section className="wp-panel overflow-hidden">
          <div className="px-6 py-5 border-b border-rule">
            <h3 className="font-display text-[1.3rem] font-medium tracking-[-0.015em] text-ink">
              Repair jobs waiting for parts
            </h3>
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              Service bays paused until missing stock is received.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-rule">
            {waitingJobs.map((job) => (
              <div key={job.jobId} className="bg-paper-2 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[14px] font-medium text-ink">{job.jobId}</span>
                    <Badge variant="bg-status-bad-soft text-status-bad border-status-bad-rule" size="sm">
                      {job.priority} priority
                    </Badge>
                  </div>
                  <div className="text-[13.5px] font-medium text-ink-2 mt-1">
                    {job.customerName} <span className="font-mono text-[12px] text-ink-muted ml-2">{job.registrationNumber}</span>
                  </div>

                  <div className="mt-3 divide-y divide-rule border-y border-rule text-[12.5px]">
                    {job.shortages.map((s, idx) => (
                      <div key={idx} className="py-2 flex items-center justify-between gap-3">
                        <span className="text-ink truncate">{s.partName}</span>
                        <span className="font-mono text-status-bad shrink-0 tabular-nums">
                          need {s.needed} (stock {s.availableInStock})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('jobs', job.jobId)}
                    className="wp-link"
                  >
                    <span>View ticket</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                  {isManager && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        onTriggerPO({
                          job,
                          shortages: job.shortages.map((s) => ({
                            partId: s.partId,
                            partName: s.partName,
                            sku: s.sku,
                            shortage: s.needed,
                          })),
                        })
                      }
                      icon={ShoppingCart}
                    >
                      Order missing
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reorder Table */}
      {(activeFilter === 'all' || activeFilter === 'out' || activeFilter === 'low') && (
        <section className="wp-panel overflow-hidden">
          <div className="px-6 py-5 border-b border-rule">
            <h3 className="font-display text-[1.3rem] font-medium tracking-[-0.015em] text-ink">
              Inventory reorder queue
            </h3>
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              Components below minimum buffer level.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="wp-table-head">
                <tr>
                  <th>Part &amp; SKU</th>
                  <th>Supplier</th>
                  <th className="text-right">Available</th>
                  <th className="text-right">Minimum</th>
                  <th>Urgency</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ...(activeFilter === 'low' ? [] : outOfStockParts),
                  ...(activeFilter === 'out' ? [] : lowStockParts),
                ].map((alert, idx) => {
                  const isOut = alert.type === 'OUT_OF_STOCK';
                  return (
                    <tr key={idx} className="wp-table-row">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[210px]">
                          <img
                            src={getPartCategoryImage(alert.part.category)}
                            alt=""
                            width="38"
                            height="38"
                            className="w-[38px] h-[38px] rounded-control object-cover border border-rule bg-paper-3 shrink-0"
                          />
                          <div>
                            <div className="text-[13.5px] font-medium text-ink">{alert.part.name}</div>
                            <div className="font-mono text-[11.5px] text-accent">{alert.part.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[13px] text-ink-2">
                        {alert.part.supplier?.name || 'Supplier'}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono text-[13.5px] font-medium tabular-nums ${
                          isOut ? 'text-status-bad' : 'text-status-warn'
                        }`}
                      >
                        {alert.available}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-[13px] text-ink-2 tabular-nums">
                        {alert.part.minimumStockLevel}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            isOut
                              ? 'bg-status-bad-soft text-status-bad border-status-bad-rule'
                              : 'bg-status-warn-soft text-status-warn border-status-warn-rule'
                          }
                          size="sm"
                        >
                          {isOut ? 'Critical' : 'Warning'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isManager && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              onTriggerPO({
                                supplierId: alert.part.supplier?._id,
                                items: [alert],
                              })
                            }
                            icon={ShoppingCart}
                          >
                            Order
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
