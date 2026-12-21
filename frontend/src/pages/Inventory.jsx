import React, { useState, useEffect } from 'react';
import { ArrowDownLeft, Sliders } from 'lucide-react';
import { inventoryAPI, partsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { FluidTabs } from '../components/common/FluidTabs';
import { Modal } from '../components/common/Modal';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';
import { formatDateTime } from '../utils/formatters';

export const Inventory = () => {
  const { isManager } = useAuth();
  const { showToast } = useNotification();

  const [movements, setMovements] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [parts, setParts] = useState([]);

  const [selectedType, setSelectedType] = useState('all');
  const [selectedPart, setSelectedPart] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [receiveModalOpen, setReceiveModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [adjustForm, setAdjustForm] = useState({
    partId: '',
    adjustmentType: 'INCREASE',
    quantity: '1',
    reason: 'Cycle Count Audit Variance',
    notes: '',
  });

  const [receiveForm, setReceiveForm] = useState({
    partId: '',
    quantity: '5',
    referenceNumber: '',
    notes: '',
  });

  useEffect(() => {
    const fetchParts = async () => {
      try {
        const res = await partsAPI.getParts({ limit: 100 });
        if (res.data.success) {
          setParts(res.data.data);
          if (res.data.data.length > 0) {
            setAdjustForm((prev) => ({ ...prev, partId: res.data.data[0]._id }));
            setReceiveForm((prev) => ({ ...prev, partId: res.data.data[0]._id }));
          }
        }
      } catch (err) {
        console.error('Failed to load parts list:', err);
      }
    };
    fetchParts();
  }, []);

  const fetchMovements = async (page = 1) => {
    setLoading(true);
    try {
      const res = await inventoryAPI.getMovements({
        page,
        limit: 15,
        type: selectedType,
        partId: selectedPart,
      });
      if (res.data.success) {
        setMovements(res.data.data);
        setPagination(res.data.pagination);
        setCurrentPage(page);
      }
    } catch {
      showToast('Failed to load stock movements', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovements(1);
  }, [selectedType, selectedPart]);

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await inventoryAPI.adjustStock({
        partId: adjustForm.partId,
        adjustmentType: adjustForm.adjustmentType,
        quantity: Number(adjustForm.quantity),
        reason: adjustForm.reason,
        notes: adjustForm.notes,
      });
      if (res.data.success) {
        showToast(res.data.message || 'Stock adjusted successfully', 'success');
        setAdjustModalOpen(false);
        fetchMovements(currentPage);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to adjust stock', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReceiveSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await inventoryAPI.receiveManual({
        partId: receiveForm.partId,
        quantity: Number(receiveForm.quantity),
        referenceNumber: receiveForm.referenceNumber,
        notes: receiveForm.notes,
      });
      if (res.data.success) {
        let msg = res.data.message;
        if (res.data.fulfilledJobs?.length > 0) {
          msg += ` ${res.data.fulfilledJobs.length} waiting job(s) promoted to In Progress.`;
        }
        showToast(msg, 'success', 6000);
        setReceiveModalOpen(false);
        fetchMovements(currentPage);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to receive stock', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'RECEIVED':
        return <Badge variant="bg-status-ok-soft text-status-ok border-status-ok-rule">Received</Badge>;
      case 'ISSUED':
        return <Badge variant="bg-status-info-soft text-status-info border-status-info-rule">Issued</Badge>;
      case 'RESERVED':
        return <Badge variant="bg-status-warn-soft text-status-warn border-status-warn-rule">Reserved</Badge>;
      case 'RELEASED':
        return <Badge variant="bg-paper-3 text-ink-2 border-rule">Released</Badge>;
      case 'ADJUSTMENT_INCREASE':
        return <Badge variant="bg-status-ok-soft text-status-ok border-status-ok-rule">Adjustment +</Badge>;
      case 'ADJUSTMENT_DECREASE':
        return <Badge variant="bg-status-bad-soft text-status-bad border-status-bad-rule">Adjustment -</Badge>;
      default:
        return <Badge variant="bg-paper-3 text-ink-2 border-rule">{type}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-sheet-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div>
          <h2 className="font-display text-[2rem] font-normal tracking-[-0.025em] leading-none text-ink">
            Stock movement ledger
          </h2>
          <p className="text-[13.5px] text-ink-muted mt-2">
            Auditable log of receipts, reservations, issuances and cycle count adjustments.
          </p>
        </div>

        {isManager && (
          <div className="flex items-center gap-2.5 shrink-0">
            <Button variant="secondary" size="md" onClick={() => setAdjustModalOpen(true)} icon={Sliders}>
              Adjust stock
            </Button>
            <Button variant="primary" size="md" onClick={() => setReceiveModalOpen(true)} icon={ArrowDownLeft}>
              Direct receipt
            </Button>
          </div>
        )}
      </div>

      {/* Liquid Movement Type Filter Bar */}
      <div className="overflow-x-auto pb-1">
        <FluidTabs
          value={selectedType}
          onChange={setSelectedType}
          ariaLabel="Filter movements by type"
          items={[
            { id: 'all', label: 'All types' },
            { id: 'RECEIVED', label: 'Received' },
            { id: 'ISSUED', label: 'Issued' },
            { id: 'RESERVED', label: 'Reserved' },
            { id: 'RELEASED', label: 'Released' },
            { id: 'ADJUSTMENT_INCREASE', label: 'Adj +' },
            { id: 'ADJUSTMENT_DECREASE', label: 'Adj -' },
          ]}
        />
      </div>

      <div className="wp-glass-bar p-3 flex flex-col sm:flex-row items-center gap-3">
        <select
          aria-label="Filter by part"
          value={selectedPart}
          onChange={(e) => setSelectedPart(e.target.value)}
          className="wp-input sm:w-96"
        >
          <option value="all">All spare parts</option>
          {parts.map((p) => (
            <option key={p._id} value={p._id}>
              {p.sku}: {p.name}
            </option>
          ))}
        </select>
        <span className="text-[12.5px] text-ink-muted sm:ml-auto tabular-nums">
          {pagination ? `${pagination.total} recorded transactions` : ''}
        </span>
      </div>

      <div className="wp-panel overflow-hidden">
        {loading ? (
          <div className="p-6">
            <LoadingSkeleton rows={8} cols={6} />
          </div>
        ) : movements.length === 0 ? (
          <EmptyState
            title="No movements recorded"
            description="No stock transactions match your selected filters."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="wp-table-head">
                <tr>
                  <th>Movement &amp; timestamp</th>
                  <th>Part</th>
                  <th>Type</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Before → After</th>
                  <th>Reference &amp; reason</th>
                  <th>Operator</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((mov) => {
                  const isPositive = mov.type === 'RECEIVED' || mov.type === 'ADJUSTMENT_INCREASE';
                  const isNegative = mov.type === 'ISSUED' || mov.type === 'ADJUSTMENT_DECREASE';

                  return (
                    <tr key={mov._id} className="wp-table-row">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono text-[12.5px] font-medium text-ink">
                          {mov.movementId}
                        </div>
                        <div className="font-mono text-[11px] text-ink-muted mt-0.5">
                          {formatDateTime(mov.createdAt)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[13.5px] font-medium text-ink">{mov.partName}</div>
                        <div className="font-mono text-[11.5px] text-accent">{mov.sku}</div>
                      </td>

                      <td className="py-3.5 px-4">{getTypeBadge(mov.type)}</td>

                      <td
                        className={`py-3.5 px-4 text-right font-mono text-[14px] font-medium tabular-nums ${
                          isPositive
                            ? 'text-status-ok'
                            : isNegative
                            ? 'text-status-bad'
                            : 'text-status-warn'
                        }`}
                      >
                        {isPositive ? `+${mov.quantity}` : isNegative ? `-${mov.quantity}` : mov.quantity}
                      </td>

                      <td className="py-3.5 px-4 text-right text-[12.5px] text-ink-2 tabular-nums whitespace-nowrap">
                        <span className="font-mono">{mov.previousTotal}</span>
                        <span className="mx-1.5 text-ink-subtle">→</span>
                        <span className="font-mono font-medium text-ink">{mov.newTotal}</span>
                        <span className="ml-2 text-[11px] text-ink-muted">reserved <span className="font-mono">{mov.newReserved}</span></span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[12.5px] text-ink">
                          {mov.referenceType}{' '}
                          <span className="font-mono text-ink-2">{mov.referenceId || '—'}</span>
                        </div>
                        <div className="text-[12px] text-ink-muted mt-0.5 max-w-xs truncate">
                          {mov.reason || '—'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-[13px] text-ink-2 whitespace-nowrap">
                        {mov.performedByName}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => fetchMovements(p)} />
      </div>

      {/* Adjust Stock Modal */}
      <Modal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        title="Manual stock adjustment"
        subtitle="Audit count variances without ever allowing negative unreserved inventory."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          <div>
            <label className="wp-label">Spare part</label>
            <select
              required
              value={adjustForm.partId}
              onChange={(e) => setAdjustForm({ ...adjustForm, partId: e.target.value })}
              className="wp-input"
            >
              {parts.map((p) => {
                const avail = (p.totalQuantity || 0) - (p.reservedQuantity || 0);
                return (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.sku}) — avail {avail}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="wp-label">Direction</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAdjustForm({ ...adjustForm, adjustmentType: 'INCREASE' })}
                className={`h-9 text-[13px] font-medium rounded-control border transition-colors duration-[120ms] ${
                  adjustForm.adjustmentType === 'INCREASE'
                    ? 'bg-status-ok-soft text-status-ok border-status-ok-rule'
                    : 'bg-paper-2 text-ink-2 border-rule hover:bg-paper'
                }`}
              >
                Increase stock
              </button>
              <button
                type="button"
                onClick={() => setAdjustForm({ ...adjustForm, adjustmentType: 'DECREASE' })}
                className={`h-9 text-[13px] font-medium rounded-control border transition-colors duration-[120ms] ${
                  adjustForm.adjustmentType === 'DECREASE'
                    ? 'bg-status-bad-soft text-status-bad border-status-bad-rule'
                    : 'bg-paper-2 text-ink-2 border-rule hover:bg-paper'
                }`}
              >
                Decrease stock
              </button>
            </div>
          </div>

          <div>
            <label className="wp-label">Quantity</label>
            <input
              type="number"
              required
              min="1"
              value={adjustForm.quantity}
              onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })}
              className="wp-input font-mono"
            />
          </div>

          <div>
            <label className="wp-label">Reason</label>
            <select
              value={adjustForm.reason}
              onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
              className="wp-input"
            >
              <option value="Cycle Count Audit Variance">Cycle count audit variance</option>
              <option value="Damaged Stock Write-off">Damaged stock write-off</option>
              <option value="Supplier Return">Supplier return</option>
              <option value="Found Unrecorded Stock">Found unrecorded stock</option>
              <option value="Initial Physical Audit Adjustment">Initial physical audit adjustment</option>
            </select>
          </div>

          <div>
            <label className="wp-label">Notes</label>
            <textarea
              rows="2"
              value={adjustForm.notes}
              onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })}
              placeholder="Audit conducted on Rack B..."
              className="wp-textarea"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-rule">
            <Button variant="secondary" onClick={() => setAdjustModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Apply adjustment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Direct Stock Receipt Modal */}
      <Modal
        isOpen={receiveModalOpen}
        onClose={() => setReceiveModalOpen(false)}
        title="Direct stock receipt"
        subtitle="Record incoming units and automatically check waiting repair jobs."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleReceiveSubmit} className="space-y-4">
          <div>
            <label className="wp-label">Spare part</label>
            <select
              required
              value={receiveForm.partId}
              onChange={(e) => setReceiveForm({ ...receiveForm, partId: e.target.value })}
              className="wp-input"
            >
              {parts.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.sku}) — total {p.totalQuantity}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="wp-label">Quantity received</label>
            <input
              type="number"
              required
              min="1"
              value={receiveForm.quantity}
              onChange={(e) => setReceiveForm({ ...receiveForm, quantity: e.target.value })}
              className="wp-input font-mono"
            />
          </div>

          <div>
            <label className="wp-label">Delivery challan / invoice reference</label>
            <input
              type="text"
              value={receiveForm.referenceNumber}
              onChange={(e) => setReceiveForm({ ...receiveForm, referenceNumber: e.target.value })}
              placeholder="DC-2025-998"
              className="wp-input font-mono"
            />
          </div>

          <div>
            <label className="wp-label">Notes</label>
            <textarea
              rows="2"
              value={receiveForm.notes}
              onChange={(e) => setReceiveForm({ ...receiveForm, notes: e.target.value })}
              placeholder="Express supplier delivery..."
              className="wp-textarea"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-rule">
            <Button variant="secondary" onClick={() => setReceiveModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Receive into stock
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
