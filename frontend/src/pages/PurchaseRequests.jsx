import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Check,
  Truck,
  ArrowDownLeft,
  Eye,
  X,
} from 'lucide-react';
import { purchaseRequestsAPI, suppliersAPI, partsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { Pagination } from '../components/common/Pagination';
import { formatCurrency, formatDate, getPRStatusConfig } from '../utils/formatters';

export const PurchaseRequests = ({ initialCreateData, onClearInitialCreate }) => {
  const { isManager, isAdmin } = useAuth();
  const { showToast } = useNotification();

  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [partsList, setPartsList] = useState([]);

  const [statusFilter, setStatusFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [receiveModalOpen, setReceiveModalOpen] = useState(false);
  const [selectedPRToReceive, setSelectedPRToReceive] = useState(null);
  const [receivedQuantities, setReceivedQuantities] = useState({});
  const [deliveryNote, setDeliveryNote] = useState('');
  const [viewPRModalOpen, setViewPRModalOpen] = useState(false);
  const [selectedPRDetail, setSelectedPRDetail] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    supplierId: '',
    priority: 'Medium',
    reason: '',
    linkedRepairJobId: '',
    linkedJobId: '',
    items: [],
  });

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [supRes, partsRes] = await Promise.all([
          suppliersAPI.getSuppliers(),
          partsAPI.getParts({ limit: 100 }),
        ]);
        if (supRes.data.success) setSuppliers(supRes.data.suppliers);
        if (partsRes.data.success) setPartsList(partsRes.data.data);
      } catch (err) {
        console.error('Failed to load metadata:', err);
      }
    };
    fetchMeta();
  }, []);

  const fetchRequests = async (page = 1) => {
    setLoading(true);
    try {
      const res = await purchaseRequestsAPI.getRequests({
        page,
        limit: 10,
        status: statusFilter,
        supplierId: supplierFilter,
        search,
      });
      if (res.data.success) {
        setRequests(res.data.data);
        setPagination(res.data.pagination);
        setCurrentPage(page);
      }
    } catch {
      showToast('Failed to load purchase requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests(1);
  }, [statusFilter, supplierFilter, search]);

  useEffect(() => {
    if (initialCreateData) {
      const { job, shortages, supplierId, items, partId } = initialCreateData;
      if (job && shortages) {
        const defaultSupplier = shortages[0]?.supplier || suppliers[0]?._id;
        setFormData({
          supplierId: defaultSupplier || '',
          priority: job.priority === 'Urgent' ? 'Urgent' : 'High',
          reason: `Shortage replenishment for job ${job.jobId} (${job.customerName})`,
          linkedRepairJobId: job._id || '',
          linkedJobId: job.jobId,
          items: shortages.map((s) => ({
            partId: s.partId,
            name: s.partName,
            sku: s.sku,
            quantity: s.shortage || 1,
            unitPrice: s.purchasePrice || 1000,
          })),
        });
      } else if (items) {
        setFormData({
          supplierId: supplierId || suppliers[0]?._id || '',
          priority: 'High',
          reason: 'Restocking low and out-of-stock items',
          linkedRepairJobId: '',
          linkedJobId: '',
          items: items.map((it) => ({
            partId: it.part._id,
            name: it.part.name,
            sku: it.part.sku,
            quantity: it.shortageNeeded || 5,
            unitPrice: it.part.purchasePrice,
          })),
        });
      } else if (partId && partsList.length > 0) {
        const matched = partsList.find((p) => p._id === partId);
        if (matched) {
          setFormData({
            supplierId: matched.supplier?._id || matched.supplier || suppliers[0]?._id || '',
            priority: 'High',
            reason: `Replenishing low stock for ${matched.sku}`,
            linkedRepairJobId: '',
            linkedJobId: '',
            items: [
              {
                partId: matched._id,
                name: matched.name,
                sku: matched.sku,
                quantity: Math.max(5, matched.minimumStockLevel - matched.availableQuantity),
                unitPrice: matched.purchasePrice,
              },
            ],
          });
        }
      }
      setCreateModalOpen(true);
      if (onClearInitialCreate) onClearInitialCreate();
    }
  }, [initialCreateData, suppliers, partsList]);

  const handleOpenCreateModal = () => {
    setFormData({
      supplierId: suppliers[0]?._id || '',
      priority: 'Medium',
      reason: 'General inventory replenishment',
      linkedRepairJobId: '',
      linkedJobId: '',
      items: [],
    });
    setCreateModalOpen(true);
  };

  const handleAddItemToPR = (partId) => {
    if (!partId) return;
    const part = partsList.find((p) => p._id === partId);
    if (!part) return;
    if (formData.items.some((i) => i.partId === partId)) {
      showToast('Item already added to this purchase request', 'warning');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          partId: part._id,
          name: part.name,
          sku: part.sku,
          quantity: 5,
          unitPrice: part.purchasePrice,
        },
      ],
    }));
  };

  const handleUpdateItemQty = (partId, qty) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.partId === partId ? { ...i, quantity: Math.max(1, Number(qty) || 1) } : i
      ),
    }));
  };

  const handleRemoveItem = (partId) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.partId !== partId),
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.supplierId) {
      showToast('Please select a supplier', 'warning');
      return;
    }
    if (formData.items.length === 0) {
      showToast('Please add at least one spare part item', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        supplierId: formData.supplierId,
        priority: formData.priority,
        reason: formData.reason,
        linkedRepairJobId: formData.linkedRepairJobId || null,
        items: formData.items.map((it) => ({
          partId: it.partId,
          quantityRequested: Number(it.quantity),
          estimatedUnitPrice: Number(it.unitPrice),
        })),
      };

      const res = await purchaseRequestsAPI.createRequest(payload);
      if (res.data.success) {
        showToast(`Purchase request ${res.data.purchaseRequest.requestNumber} created`, 'success');
        setCreateModalOpen(false);
        fetchRequests(1);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create purchase request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await purchaseRequestsAPI.updateStatus(id, { status });
      if (res.data.success) {
        showToast(res.data.message, 'success');
        fetchRequests(currentPage);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleOpenReceiveModal = (pr) => {
    setSelectedPRToReceive(pr);
    const initialQtys = {};
    pr.items.forEach((item) => {
      const remaining = Math.max(0, item.quantityRequested - (item.quantityReceived || 0));
      initialQtys[item.part?._id || item.part] = remaining;
    });
    setReceivedQuantities(initialQtys);
    setDeliveryNote('');
    setReceiveModalOpen(true);
  };

  const handleReceiveStockSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPRToReceive) return;

    setSubmitting(true);
    try {
      const receivedItems = Object.entries(receivedQuantities).map(([partId, qty]) => ({
        partId,
        quantityReceived: Number(qty) || 0,
      }));

      const res = await purchaseRequestsAPI.receiveStock(selectedPRToReceive._id, {
        receivedItems,
        deliveryNoteNumber: deliveryNote,
      });

      if (res.data.success) {
        let msg = res.data.message;
        if (res.data.promotedJobs && res.data.promotedJobs.length > 0) {
          msg += ` Promoted waiting job(s): ${res.data.promotedJobs.map((j) => j.jobId).join(', ')}.`;
        }
        showToast(msg, 'success', 7000);
        setReceiveModalOpen(false);
        fetchRequests(currentPage);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to receive stock', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-sheet-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div>
          <h2 className="font-display text-[2rem] font-normal tracking-[-0.025em] leading-none text-ink">
            Purchase requests
          </h2>
          <p className="text-[13.5px] text-ink-muted mt-2">
            Procurement register linking approvals, supplier orders and automatic stock receipt.
          </p>
        </div>

        {isManager && (
          <Button variant="primary" size="md" onClick={handleOpenCreateModal} icon={Plus}>
            New purchase request
          </Button>
        )}
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
        {[
          { id: 'all', label: 'All orders' },
          { id: 'Pending Approval', label: 'Pending approval' },
          { id: 'Approved', label: 'Approved' },
          { id: 'Ordered', label: 'Ordered' },
          { id: 'Partially Received', label: 'Partially received' },
          { id: 'Received', label: 'Received' },
        ].map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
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

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-ink-subtle" strokeWidth={1.75} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, supplier, reason..."
            className="wp-input !pl-9"
          />
        </div>
        <div className="sm:col-span-5">
          <select
            aria-label="Filter by supplier"
            value={supplierFilter}
            onChange={(e) => setSupplierFilter(e.target.value)}
            className="wp-input"
          >
            <option value="all">All suppliers</option>
            {suppliers.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="wp-panel overflow-hidden">
        {loading ? (
          <div className="p-6">
            <LoadingSkeleton rows={7} cols={6} />
          </div>
        ) : requests.length === 0 ? (
          <EmptyState
            title="No purchase requests found"
            description="No orders match the current filters."
            actionLabel={isManager ? 'Create purchase request' : null}
            onAction={handleOpenCreateModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="wp-table-head">
                <tr>
                  <th>Order &amp; date</th>
                  <th>Supplier</th>
                  <th>Items</th>
                  <th>Reference / reason</th>
                  <th className="text-right">Estimated cost</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((pr) => {
                  const statusCfg = getPRStatusConfig(pr.status);
                  const canReceive =
                    pr.status === 'Ordered' || pr.status === 'Partially Received' || pr.status === 'Approved';

                  return (
                    <tr key={pr._id} className="wp-table-row">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono text-[13px] font-medium text-ink">
                          {pr.requestNumber}
                        </div>
                        <div className="font-mono text-[11px] text-ink-muted mt-0.5">
                          {formatDate(pr.createdAt)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[13.5px] font-medium text-ink">{pr.supplierName}</div>
                        <div className="font-mono text-[11.5px] text-ink-muted mt-0.5">
                          {pr.supplier?.phone || pr.supplier?.supplierId || 'Distributor'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[12.5px] font-medium text-ink-2 tabular-nums">
                          {pr.items?.length || 0} SKU(s)
                        </div>
                        <div className="text-[12px] text-ink-muted mt-0.5 truncate max-w-[210px]">
                          {pr.items?.map((it) => `${it.quantityRequested}× ${it.partName}`).join(', ')}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {pr.linkedJobId && (
                          <div className="mb-1">
                            <Badge variant="bg-status-info-soft text-status-info border-status-info-rule font-mono" size="sm">
                              {pr.linkedJobId}
                            </Badge>
                          </div>
                        )}
                        <div className="text-[12px] text-ink-muted max-w-[220px] truncate">{pr.reason}</div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-[13.5px] font-medium text-ink tabular-nums whitespace-nowrap">
                        {formatCurrency(pr.totalEstimatedCost)}
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge variant={statusCfg.color}>{statusCfg.label}</Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {isAdmin && pr.status === 'Pending Approval' && (
                            <Button
                              variant="accent"
                              size="sm"
                              onClick={() => handleUpdateStatus(pr._id, 'Approved')}
                              icon={Check}
                            >
                              Approve
                            </Button>
                          )}

                          {isManager && pr.status === 'Approved' && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleUpdateStatus(pr._id, 'Ordered')}
                              icon={Truck}
                            >
                              Mark ordered
                            </Button>
                          )}

                          {isManager && canReceive && (
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => handleOpenReceiveModal(pr)}
                              icon={ArrowDownLeft}
                            >
                              Receive
                            </Button>
                          )}

                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setSelectedPRDetail(pr);
                              setViewPRModalOpen(true);
                            }}
                            icon={Eye}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => fetchRequests(p)} />
      </div>

      {/* Create Purchase Request Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="New purchase request"
        subtitle="Order spare parts from an authorized distributor."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="wp-label">Supplier</label>
              <select
                required
                value={formData.supplierId}
                onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                className="wp-input"
              >
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.supplierId})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="wp-label">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="wp-input"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="wp-label">Reason / justification</label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Replenishing low stock or resolving repair job shortage"
              className="wp-input"
            />
          </div>

          <div className="pt-3 border-t border-rule">
            <label className="wp-label">Spare parts</label>
            <select
              className="wp-input mb-3"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleAddItemToPR(e.target.value);
                  e.target.value = '';
                }
              }}
            >
              <option value="" disabled>
                Add a part to this order…
              </option>
              {partsList.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.sku}) — {formatCurrency(p.purchasePrice)}
                </option>
              ))}
            </select>

            {formData.items.length === 0 ? (
              <div className="py-6 px-4 bg-paper rounded-control border border-dashed border-rule text-center text-[12.5px] text-ink-muted">
                No parts added yet.
              </div>
            ) : (
              <div className="divide-y divide-rule border-y border-rule max-h-48 overflow-y-auto">
                {formData.items.map((item) => (
                  <div key={item.partId} className="py-2.5 px-1 flex items-center justify-between gap-3 text-[13px]">
                    <div className="min-w-0">
                      <div className="font-medium text-ink truncate">{item.name}</div>
                      <div className="text-[11.5px] text-ink-muted">
                        <span className="font-mono">{item.sku}</span>, {formatCurrency(item.unitPrice)} each
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <label className="text-[12px] text-ink-muted">Qty</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleUpdateItemQty(item.partId, e.target.value)}
                        className="wp-input !w-16 !h-8 text-center font-mono"
                      />
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => handleRemoveItem(item.partId)}
                        className="p-1 text-ink-subtle hover:text-status-bad rounded-control"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-rule">
            <Button variant="secondary" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Submit request
            </Button>
          </div>
        </form>
      </Modal>

      {/* Receive Stock Modal */}
      {selectedPRToReceive && (
        <Modal
          isOpen={receiveModalOpen}
          onClose={() => setReceiveModalOpen(false)}
          title={`Receive delivery — ${selectedPRToReceive.requestNumber}`}
          subtitle="Inventory updates immediately and reserves stock for waiting repair jobs."
          maxWidth="max-w-xl"
        >
          <form onSubmit={handleReceiveStockSubmit} className="space-y-4">
            <div className="p-3.5 rounded-control bg-status-info-soft border border-status-info-rule text-[12.5px] text-ink-2 leading-relaxed">
              Recording delivered quantities automatically re-evaluates blocked repair jobs and moves satisfied jobs to In Progress.
            </div>

            <div>
              <label className="wp-label">Delivery challan / invoice number</label>
              <input
                type="text"
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="DN-BOSCH-89218"
                className="wp-input font-mono"
              />
            </div>

            <div>
              <label className="wp-label">Delivered quantities</label>
              <div className="divide-y divide-rule border-y border-rule">
                {selectedPRToReceive.items.map((item) => {
                  const partId = item.part?._id || item.part;
                  const alreadyReceived = item.quantityReceived || 0;
                  const remainingNeeded = Math.max(0, item.quantityRequested - alreadyReceived);

                  return (
                    <div key={partId} className="py-3 flex items-center justify-between gap-3 text-[13px]">
                      <div className="min-w-0">
                        <div className="font-medium text-ink truncate">{item.partName}</div>
                        <div className="text-[11.5px] text-ink-muted mt-0.5">
                          <span className="font-mono">{item.sku}</span>: ordered {item.quantityRequested}, received {alreadyReceived}, remaining {remainingNeeded}
                        </div>
                      </div>
                      <input
                        type="number"
                        min="0"
                        max={remainingNeeded + 50}
                        aria-label={`Quantity receiving for ${item.partName}`}
                        value={receivedQuantities[partId] || 0}
                        onChange={(e) =>
                          setReceivedQuantities({
                            ...receivedQuantities,
                            [partId]: Number(e.target.value) || 0,
                          })
                        }
                        className="wp-input !w-20 !h-9 text-center font-mono shrink-0"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-rule">
              <Button variant="secondary" onClick={() => setReceiveModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="success" loading={submitting}>
                Confirm &amp; stock in
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* View PR Modal */}
      {selectedPRDetail && (
        <Modal
          isOpen={viewPRModalOpen}
          onClose={() => setViewPRModalOpen(false)}
          title={selectedPRDetail.requestNumber}
          subtitle={`${selectedPRDetail.supplierName} — ${selectedPRDetail.status}`}
          maxWidth="max-w-xl"
        >
          <div className="space-y-5 text-[13px]">
            <div className="grid grid-cols-2 divide-x divide-rule border-y border-rule py-3">
              <div className="pr-4">
                <span className="text-[12px] text-ink-muted">Estimated total</span>
                <div className="font-display text-[1.5rem] font-medium text-ink tabular-nums mt-0.5">
                  {formatCurrency(selectedPRDetail.totalEstimatedCost)}
                </div>
              </div>
              <div className="pl-4">
                <span className="text-[12px] text-ink-muted">Priority</span>
                <div className="font-display text-[1.5rem] font-medium text-ink mt-0.5">
                  {selectedPRDetail.priority}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2">Line items</h4>
              <div className="divide-y divide-rule border-y border-rule">
                {selectedPRDetail.items?.map((it, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium text-ink">{it.partName}</div>
                      <div className="font-mono text-[11.5px] text-ink-muted">{it.sku}</div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-ink font-medium">
                        <span className="font-mono">{it.quantityReceived || 0} / {it.quantityRequested}</span> received
                      </div>
                      <div className="text-[11.5px] text-ink-muted">
                        <span className="font-mono">{formatCurrency(it.estimatedUnitPrice)}</span> each
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedPRDetail.reason && (
              <div>
                <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-1">Reason</h4>
                <p className="text-ink-2 leading-relaxed">{selectedPRDetail.reason}</p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
