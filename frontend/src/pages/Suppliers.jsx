import React, { useState, useEffect } from 'react';
import { Plus, Search, Phone, Mail, MapPin, Edit2, Trash2 } from 'lucide-react';
import { suppliersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { formatCurrency, formatDate } from '../utils/formatters';

export const Suppliers = () => {
  const { isManager, isAdmin } = useAuth();
  const { showToast } = useNotification();

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedSupplierDetail, setSelectedSupplierDetail] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [supplierToDelete, setSupplierToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    street: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400001',
    categories: '',
    rating: 4.5,
    paymentTerms: 'Net 30',
    notes: '',
  });

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await suppliersAPI.getSuppliers({ search });
      if (res.data.success) setSuppliers(res.data.suppliers);
    } catch {
      showToast('Failed to load suppliers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, [search]);

  const handleOpenCreateModal = () => {
    setEditingSupplier(null);
    setFormData({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      street: '',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      categories: 'Brakes, Electrical, Engine',
      rating: 4.5,
      paymentTerms: 'Net 30',
      notes: '',
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (sup) => {
    setEditingSupplier(sup);
    setFormData({
      name: sup.name,
      contactPerson: sup.contactPerson || '',
      phone: sup.phone || '',
      email: sup.email || '',
      street: sup.address?.street || '',
      city: sup.address?.city || 'Mumbai',
      state: sup.address?.state || 'Maharashtra',
      postalCode: sup.address?.postalCode || '',
      categories: Array.isArray(sup.categories) ? sup.categories.join(', ') : '',
      rating: sup.rating || 4.5,
      paymentTerms: sup.paymentTerms || 'Net 30',
      notes: sup.notes || '',
    });
    setModalOpen(true);
  };

  const handleViewDetails = async (id) => {
    try {
      const res = await suppliersAPI.getSupplierById(id);
      if (res.data.success) {
        setSelectedSupplierDetail(res.data);
        setDetailModalOpen(true);
      }
    } catch {
      showToast('Failed to load supplier details', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      showToast('Supplier company name is required', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        contactPerson: formData.contactPerson,
        phone: formData.phone,
        email: formData.email,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
        },
        categories: formData.categories,
        rating: Number(formData.rating) || 4.5,
        paymentTerms: formData.paymentTerms,
        notes: formData.notes,
      };

      if (editingSupplier) {
        await suppliersAPI.updateSupplier(editingSupplier._id, payload);
        showToast('Supplier updated successfully', 'success');
      } else {
        await suppliersAPI.createSupplier(payload);
        showToast('Supplier added successfully', 'success');
      }

      setModalOpen(false);
      fetchSuppliers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save supplier', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!supplierToDelete) return;
    setSubmitting(true);
    try {
      await suppliersAPI.deleteSupplier(supplierToDelete._id);
      showToast(`Supplier ${supplierToDelete.name} deleted`, 'success');
      setDeleteDialogOpen(false);
      setSupplierToDelete(null);
      fetchSuppliers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete supplier', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-sheet-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div>
          <h2 className="font-display text-[2rem] font-normal tracking-[-0.025em] leading-none text-ink">
            Supplier directory
          </h2>
          <p className="text-[13.5px] text-ink-muted mt-2">
            OEM component distributors, contact details, supplied categories and order history.
          </p>
        </div>

        {isManager && (
          <Button variant="primary" size="md" onClick={handleOpenCreateModal} icon={Plus}>
            Add supplier
          </Button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-ink-subtle" strokeWidth={1.75} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company, contact or city..."
          className="wp-input !pl-9"
        />
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} cols={3} />
      ) : suppliers.length === 0 ? (
        <EmptyState
          title="No suppliers found"
          description="Try another search query or register a new distributor."
          actionLabel={isManager ? 'Add supplier' : null}
          onAction={handleOpenCreateModal}
        />
      ) : (
        <div className="wp-panel overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-rule">
          {suppliers.map((sup) => (
            <article
              key={sup._id}
              onClick={() => handleViewDetails(sup._id)}
              className="bg-paper-2 p-6 flex flex-col justify-between cursor-pointer hover:bg-paper transition-colors duration-[120ms] min-w-0"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[11.5px] font-medium text-accent">
                    {sup.supplierId}
                  </span>
                  <span className="font-mono text-[12px] text-ink-2 tabular-nums">
                    {sup.rating || 4.5} / 5
                  </span>
                </div>

                <h3 className="font-display text-[1.35rem] font-medium tracking-[-0.015em] leading-snug text-ink mt-2">
                  {sup.name}
                </h3>
                <p className="text-[13px] text-ink-muted mt-1">{sup.contactPerson || '—'}</p>

                <div className="mt-4 space-y-1.5 text-[12.5px] text-ink-2">
                  {sup.phone && (
                    <div className="flex items-center gap-2 font-mono">
                      <Phone className="w-3.5 h-3.5 text-ink-subtle shrink-0" strokeWidth={1.6} />
                      <span>{sup.phone}</span>
                    </div>
                  )}
                  {sup.email && (
                    <div className="flex items-center gap-2 min-w-0">
                      <Mail className="w-3.5 h-3.5 text-ink-subtle shrink-0" strokeWidth={1.6} />
                      <span className="truncate">{sup.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-ink-subtle shrink-0" strokeWidth={1.6} />
                    <span>
                      {sup.address?.city || 'India'}
                      {sup.address?.state ? `, ${sup.address.state}` : ''}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {sup.categories?.map((cat, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 text-[11.5px] bg-paper-3 text-ink-2 rounded-badge border border-rule"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-rule flex items-center justify-between text-[12.5px] text-ink-muted">
                <div className="tabular-nums">
                  <span className="font-mono text-ink font-medium">{sup.partsCount || 0}</span> parts
                  <span className="mx-2 text-rule-2">/</span>
                  <span className="font-mono text-ink font-medium">{sup.activeOrdersCount || 0}</span> open POs
                </div>

                <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  {isManager && (
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(sup)}
                      aria-label="Edit supplier"
                      className="p-1.5 text-ink-muted hover:text-accent hover:bg-accent-soft rounded-control transition-colors duration-[120ms]"
                    >
                      <Edit2 className="w-3.5 h-3.5" strokeWidth={1.65} />
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setSupplierToDelete(sup);
                        setDeleteDialogOpen(true);
                      }}
                      aria-label="Delete supplier"
                      className="p-1.5 text-ink-muted hover:text-status-bad hover:bg-status-bad-soft rounded-control transition-colors duration-[120ms]"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.65} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedSupplierDetail && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={selectedSupplierDetail.supplier.name}
          subtitle={`${selectedSupplierDetail.supplier.supplierId} — ${selectedSupplierDetail.supplier.address?.city}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5 text-[13px]">
            <div className="grid grid-cols-3 divide-x divide-rule border-y border-rule py-3">
              <div className="pr-3">
                <span className="text-[12px] text-ink-muted">Parts supplied</span>
                <div className="font-display text-[1.4rem] font-medium text-ink tabular-nums">
                  {selectedSupplierDetail.stats.totalParts}
                </div>
              </div>
              <div className="px-3">
                <span className="text-[12px] text-ink-muted">Total orders</span>
                <div className="font-display text-[1.4rem] font-medium text-ink tabular-nums">
                  {selectedSupplierDetail.stats.totalOrders}
                </div>
              </div>
              <div className="pl-3">
                <span className="text-[12px] text-ink-muted">Order volume</span>
                <div className="font-display text-[1.4rem] font-medium text-ink tabular-nums">
                  {formatCurrency(selectedSupplierDetail.stats.totalOrdersValue)}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2">
                Supplied spare parts
              </h4>
              <div className="divide-y divide-rule border-y border-rule max-h-48 overflow-y-auto">
                {selectedSupplierDetail.parts.map((part) => (
                  <div key={part._id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium text-ink">{part.name}</div>
                      <div className="text-[11.5px] text-ink-muted">
                        <span className="font-mono">{part.sku}</span> ({part.category})
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-mono font-medium text-ink">{formatCurrency(part.purchasePrice)}</div>
                      <div className="text-[11px] text-ink-muted">
                        <span className="font-mono">{part.totalQuantity}</span> on shelf
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2">
                Purchase history
              </h4>
              <div className="divide-y divide-rule border-y border-rule max-h-48 overflow-y-auto">
                {selectedSupplierDetail.purchaseOrders.map((po) => (
                  <div key={po._id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono font-medium text-accent">{po.requestNumber}</span>
                      <span className="font-mono text-[11.5px] text-ink-muted ml-2">
                        {formatDate(po.createdAt)}
                      </span>
                      <div className="text-[12px] text-ink-2 mt-0.5">{po.reason || 'Restocking'}</div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="font-medium text-ink">{formatCurrency(po.totalEstimatedCost)}</div>
                      <div className="text-[11.5px] text-ink-muted font-sans">{po.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSupplier ? 'Edit supplier' : 'Add supplier'}
        subtitle="Company contact details, address and supplied categories."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="wp-label">Company name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Bosch Auto Aftermarket"
                className="wp-input"
              />
            </div>
            <div>
              <label className="wp-label">Contact person</label>
              <input
                type="text"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                className="wp-input"
              />
            </div>
            <div>
              <label className="wp-label">Phone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="wp-input font-mono"
              />
            </div>
            <div>
              <label className="wp-label">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="wp-input"
              />
            </div>
            <div>
              <label className="wp-label">City</label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="wp-input"
              />
            </div>
            <div>
              <label className="wp-label">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="wp-input"
              />
            </div>
          </div>

          <div>
            <label className="wp-label">Supplied categories (comma separated)</label>
            <input
              type="text"
              value={formData.categories}
              onChange={(e) => setFormData({ ...formData, categories: e.target.value })}
              placeholder="Brakes, Electrical, Filters"
              className="wp-input"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-rule">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {editingSupplier ? 'Save changes' : 'Create supplier'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete supplier"
        message={`Delete ${supplierToDelete?.name}?`}
        confirmText="Delete supplier"
        loading={submitting}
      />
    </div>
  );
};
