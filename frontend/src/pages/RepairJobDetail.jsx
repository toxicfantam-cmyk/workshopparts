import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  ShoppingCart,
  RotateCcw,
  Check,
  Ban,
  Phone,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { repairJobsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import {
  formatCurrency,
  formatDate,
  getJobStatusConfig,
  getPriorityBadgeConfig,
} from '../utils/formatters';

export const RepairJobDetail = ({ jobId, onBack, onGeneratePO }) => {
  const { isManager } = useAuth();
  const { showToast } = useNotification();

  const [jobData, setJobData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);

  const fetchJobDetail = async () => {
    setLoading(true);
    try {
      const res = await repairJobsAPI.getJobById(jobId);
      if (res.data.success) {
        setJobData(res.data);
      }
    } catch {
      showToast('Failed to load repair job details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (jobId) fetchJobDetail();
  }, [jobId]);

  if (loading || !jobData) {
    return <LoadingSkeleton rows={6} cols={3} />;
  }

  const { job, stockAnalysis } = jobData;
  const statusCfg = getJobStatusConfig(job.status);
  const priorityCfg = getPriorityBadgeConfig(job.priority);

  const handleRecheckAndReserve = async () => {
    setActionLoading(true);
    try {
      const res = await repairJobsAPI.recheckAndReserve(job._id);
      if (res.data.success) {
        showToast(res.data.message, res.data.isFullyReserved ? 'success' : 'warning');
        fetchJobDetail();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error checking reservations', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setActionLoading(true);
    try {
      const res = await repairJobsAPI.updateJob(job._id, { status: newStatus });
      if (res.data.success) {
        showToast(`Job status updated to ${newStatus}`, 'success');
        fetchJobDetail();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update job status', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelJob = async () => {
    setActionLoading(true);
    try {
      const res = await repairJobsAPI.cancelJob(job._id);
      if (res.data.success) {
        showToast('Job cancelled and reserved parts released back to stock', 'info');
        setCancelDialogOpen(false);
        fetchJobDetail();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel job', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteJob = async () => {
    setActionLoading(true);
    try {
      const res = await repairJobsAPI.updateJob(job._id, { status: 'Completed' });
      if (res.data.success) {
        showToast('Job completed and parts issued from inventory', 'success');
        setCompleteDialogOpen(false);
        fetchJobDetail();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to complete job', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-sheet-in">
      {/* Top Job Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div className="space-y-3">
          <button type="button" onClick={onBack} className="wp-link">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Back to repair jobs</span>
          </button>

          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="font-mono text-[1.75rem] font-medium tracking-[-0.02em] leading-none text-ink">
              {job.jobId}
            </h2>
            <Badge variant={statusCfg.color}>{statusCfg.label}</Badge>
            <Badge variant={priorityCfg.color} size="sm">
              {priorityCfg.label} priority
            </Badge>
          </div>
          <p className="text-[13px] text-ink-muted">
            Opened {formatDate(job.createdAt)}, expected delivery {formatDate(job.expectedCompletionDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={fetchJobDetail} icon={RefreshCw} disabled={actionLoading}>
            Refresh
          </Button>

          {isManager && job.status !== 'Completed' && job.status !== 'Cancelled' && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRecheckAndReserve}
              loading={actionLoading}
              icon={RotateCcw}
            >
              Check &amp; reserve
            </Button>
          )}

          {job.status === 'New' && (
            <Button variant="accent" size="sm" onClick={() => handleStatusChange('Inspection')} loading={actionLoading}>
              Start inspection
            </Button>
          )}
          {job.status === 'Inspection' && (
            <Button variant="accent" size="sm" onClick={() => handleStatusChange('In Progress')} loading={actionLoading}>
              Mark in progress
            </Button>
          )}
          {job.status === 'In Progress' && (
            <Button
              variant="accent"
              size="sm"
              onClick={() => handleStatusChange('Ready for Delivery')}
              loading={actionLoading}
            >
              Ready for delivery
            </Button>
          )}
          {job.status === 'Ready for Delivery' && (
            <Button variant="success" size="sm" onClick={() => setCompleteDialogOpen(true)} loading={actionLoading} icon={Check}>
              Complete &amp; issue
            </Button>
          )}

          {isManager && job.status !== 'Completed' && job.status !== 'Cancelled' && (
            <Button variant="danger" size="sm" onClick={() => setCancelDialogOpen(true)} loading={actionLoading} icon={Ban}>
              Cancel
            </Button>
          )}
        </div>
      </div>

      {/* Shortage Banner */}
      {job.status === 'Waiting for Parts' && (
        <div className="p-5 rounded-card bg-status-bad-soft border border-status-bad-rule flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-status-bad shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <h3 className="font-display text-[1.15rem] font-medium text-status-bad">
                Job held waiting for unavailable parts
              </h3>
              <p className="text-[13px] text-ink-2 mt-0.5">
                Review the exact shortage quantities below and generate a purchase request directly.
              </p>
            </div>
          </div>

          {isManager && (
            <Button
              variant="accent"
              size="md"
              onClick={() => onGeneratePO(job, stockAnalysis.filter((s) => s.shortage > 0))}
              icon={ShoppingCart}
              className="shrink-0"
            >
              Generate purchase request
            </Button>
          )}
        </div>
      )}

      {/* Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 wp-panel divide-y divide-rule">
          <div className="p-5">
            <h3 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2.5">Customer</h3>
            <div className="font-display text-[1.35rem] font-medium text-ink leading-snug">
              {job.customerName}
            </div>
            <div className="mt-2.5 space-y-1.5 text-[13px] text-ink-2">
              <div className="flex items-center gap-2 font-mono">
                <Phone className="w-3.5 h-3.5 text-ink-subtle" strokeWidth={1.6} />
                <span>{job.customerPhone}</span>
              </div>
              {job.customerEmail && (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-ink-subtle" strokeWidth={1.6} />
                  <span>{job.customerEmail}</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-5">
            <h3 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2.5">Vehicle</h3>
            <div className="font-display text-[1.25rem] font-medium text-ink leading-snug">
              {job.vehicleDetails?.make} {job.vehicleDetails?.model}
            </div>
            <div className="mt-2 flex items-center gap-3 text-[13px] text-ink-muted">
              <span className="font-mono font-medium text-accent">{job.registrationNumber}</span>
              <span>Year {job.vehicleDetails?.year}</span>
            </div>
          </div>

          <div className="p-5 space-y-2.5 text-[13px]">
            <h3 className="font-sans text-[12.5px] font-medium text-ink-muted mb-1">Estimate &amp; bay assignment</h3>
            <div className="flex justify-between py-1">
              <span className="text-ink-muted">Technician</span>
              <span className="font-medium text-ink">{job.technicianName || 'Unassigned'}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-ink-muted">Parts subtotal</span>
              <span className="font-mono text-ink tabular-nums">{formatCurrency(job.totalPartsCost)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-ink-muted">Labor estimate</span>
              <span className="font-mono text-ink tabular-nums">{formatCurrency(job.estimatedLaborCost)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-rule">
              <span className="font-medium text-ink">Total estimate</span>
              <span className="font-display text-[1.45rem] font-medium text-ink tabular-nums">
                {formatCurrency(job.totalEstimatedCost)}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6 min-w-0">
          <div className="wp-panel overflow-hidden">
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-rule">
              <div>
                <h3 className="font-display text-[1.3rem] font-medium tracking-[-0.015em] text-ink">
                  Required parts &amp; shortage analysis
                </h3>
                <p className="text-[12.5px] text-ink-muted mt-0.5">
                  Real-time comparison of required quantity, reserved units and shelf stock.
                </p>
              </div>
              {isManager && (
                <Button variant="secondary" size="sm" onClick={handleRecheckAndReserve} icon={RotateCcw}>
                  Re-evaluate
                </Button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="wp-table-head">
                  <tr>
                    <th>Part &amp; SKU</th>
                    <th className="text-right">Required</th>
                    <th className="text-right">Reserved</th>
                    <th className="text-right">In stock</th>
                    <th className="text-right">Shortage</th>
                    <th className="text-right">Unit price</th>
                  </tr>
                </thead>
                <tbody>
                  {stockAnalysis.map((item) => {
                    const hasMissing = item.shortage > 0;
                    return (
                      <tr
                        key={item.partId}
                        className={`wp-table-row ${hasMissing ? 'bg-status-bad-soft/45' : ''}`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="text-[13.5px] font-medium text-ink">{item.partName}</div>
                          <div className="font-mono text-[11.5px] text-accent mt-0.5">{item.sku}</div>
                          {item.storageLocation && (
                            <div className="font-mono text-[11px] text-ink-muted mt-0.5">
                              {item.storageLocation.rack} / {item.storageLocation.bin}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-[13.5px] font-medium text-ink tabular-nums">
                          {item.quantityRequired}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Badge
                            variant={
                              item.isFulfilled
                                ? 'bg-status-ok-soft text-status-ok border-status-ok-rule'
                                : 'bg-paper-3 text-ink-2 border-rule'
                            }
                            className="font-mono tabular-nums"
                          >
                            {item.quantityReserved}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-[13px] text-ink-2 tabular-nums">
                          {item.availableInStock}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {hasMissing ? (
                            <Badge
                              variant="bg-status-bad-soft text-status-bad border-status-bad-rule"
                              className="font-mono tabular-nums"
                            >
                              -{item.shortage} missing
                            </Badge>
                          ) : (
                            <span className="text-[12.5px] text-status-ok font-medium">None</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-[13px] text-ink tabular-nums">
                          {formatCurrency(item.unitPrice)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="wp-panel p-6 space-y-3">
            <h3 className="font-display text-[1.2rem] font-medium text-ink">Work description &amp; notes</h3>
            <p className="text-[14px] text-ink-2 leading-relaxed">{job.description}</p>
            {job.notes && (
              <div className="pt-3 border-t border-rule text-[13px] text-ink-muted">
                <span className="font-medium text-ink-2">Technician notes:</span> {job.notes}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        onConfirm={handleCancelJob}
        title="Cancel repair job"
        message={`Cancel ${job.jobId}? All ${job.requiredParts?.reduce(
          (sum, p) => sum + (p.quantityReserved || 0),
          0
        )} reserved units will be released back to available stock.`}
        confirmText="Cancel & release parts"
        loading={actionLoading}
      />

      <ConfirmDialog
        isOpen={completeDialogOpen}
        onClose={() => setCompleteDialogOpen(false)}
        onConfirm={handleCompleteJob}
        title="Complete job & issue parts"
        message={`Mark ${job.jobId} as Completed? Reserved parts will be permanently deducted and logged as issued movements.`}
        confirmText="Complete & issue"
        confirmVariant="success"
        loading={actionLoading}
      />
    </div>
  );
};
