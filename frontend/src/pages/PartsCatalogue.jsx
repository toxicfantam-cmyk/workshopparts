import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  LayoutGrid,
  List,
  MapPin,
} from 'lucide-react';
import { partsAPI, suppliersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { Pagination } from '../components/common/Pagination';
import {
  formatCurrency,
  formatDate,
  getStockStatusConfig,
  getPartCategoryImage,
} from '../utils/formatters';

export const PartsCatalogue = ({ initialPartId }) => {
  const { isManager, isAdmin } = useAuth();
  const { showToast } = useNotification();

  const [parts, setParts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSupplier, setSelectedSupplier] = useState('all');
  const [stockStatusFilter, setStockStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedPartDetail, setSelectedPartDetail] = useState(null);
  const [partModalOpen, setPartModalOpen] = useState(false);
  const [editingPart, setEditingPart] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [partToDelete, setPartToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: 'Brakes',
    description: '',
    brand: '',
    compatibleVehicles: '',
    supplier: '',
    purchasePrice: '',
    sellingPrice: '',
    totalQuantity: '0',
    minimumStockLevel: '5',
    storageRack: 'Rack A',
    storageShelf: 'Shelf 1',
    storageBin: 'Bin 01',
    unit: 'pcs',
  });

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catsRes, supsRes] = await Promise.all([
          partsAPI.getCategories(),
          suppliersAPI.getSuppliers(),
        ]);
        if (catsRes.data.success) setCategories(catsRes.data.categories);
        if (supsRes.data.success) setSuppliers(supsRes.data.suppliers);
      } catch (err) {
        console.error('Failed to load metadata:', err);
      }
    };
    fetchMetadata();
  }, []);

  const fetchParts = async (page = 1) => {
    setLoading(true);
    try {
      const res = await partsAPI.getParts({
        page,
        limit: viewMode === 'grid' ? 12 : 10,
        search,
        category: selectedCategory,
        supplier: selectedSupplier,
        stockStatus: stockStatusFilter,
        sortBy,
        sortOrder,
      });
      if (res.data.success) {
        setParts(res.data.data);
        setPagination(res.data.pagination);
        setCurrentPage(page);
      }
    } catch {
      showToast('Failed to load parts catalogue', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParts(1);
  }, [search, selectedCategory, selectedSupplier, stockStatusFilter, sortBy, sortOrder, viewMode]);

  useEffect(() => {
    if (initialPartId) {
      handleViewDetails(initialPartId);
    }
  }, [initialPartId]);

  const handleViewDetails = async (id) => {
    try {
      const res = await partsAPI.getPartById(id);
      if (res.data.success) {
        setSelectedPartDetail(res.data);
        setDetailModalOpen(true);
      }
    } catch {
      showToast('Failed to load part details', 'error');
    }
  };

  const handleOpenCreateModal = () => {
    setEditingPart(null);
    setFormData({
      sku: '',
      name: '',
      category: categories[0] || 'Brakes',
      description: '',
      brand: '',
      compatibleVehicles: '',
      supplier: suppliers[0]?._id || '',
      purchasePrice: '',
      sellingPrice: '',
      totalQuantity: '10',
      minimumStockLevel: '5',
      storageRack: 'Rack A',
      storageShelf: 'Shelf 1',
      storageBin: 'Bin 01',
      unit: 'pcs',
    });
    setPartModalOpen(true);
  };

  const handleOpenEditModal = (part) => {
    setEditingPart(part);
    setFormData({
      sku: part.sku,
      name: part.name,
      category: part.category,
      description: part.description || '',
      brand: part.brand,
      compatibleVehicles: Array.isArray(part.compatibleVehicles) ? part.compatibleVehicles.join(', ') : '',
      supplier: part.supplier?._id || part.supplier,
      purchasePrice: part.purchasePrice,
      sellingPrice: part.sellingPrice,
      totalQuantity: part.totalQuantity,
      minimumStockLevel: part.minimumStockLevel,
      storageRack: part.storageLocation?.rack || 'Rack A',
      storageShelf: part.storageLocation?.shelf || 'Shelf 1',
      storageBin: part.storageLocation?.bin || 'Bin 01',
      unit: part.unit || 'pcs',
    });
    setPartModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        sku: formData.sku,
        name: formData.name,
        category: formData.category,
        description: formData.description,
        brand: formData.brand,
        compatibleVehicles: formData.compatibleVehicles,
        supplier: formData.supplier,
        purchasePrice: Number(formData.purchasePrice),
        sellingPrice: Number(formData.sellingPrice),
        minimumStockLevel: Number(formData.minimumStockLevel),
        storageLocation: {
          rack: formData.storageRack,
          shelf: formData.storageShelf,
          bin: formData.storageBin,
        },
        unit: formData.unit,
      };

      if (editingPart) {
        await partsAPI.updatePart(editingPart._id, payload);
        showToast('Part updated successfully', 'success');
      } else {
        payload.totalQuantity = Number(formData.totalQuantity);
        await partsAPI.createPart(payload);
        showToast('Part created successfully', 'success');
      }

      setPartModalOpen(false);
      fetchParts(currentPage);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save part', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!partToDelete) return;
    setSubmitting(true);
    try {
      await partsAPI.deletePart(partToDelete._id);
      showToast(`Part ${partToDelete.sku} deleted`, 'success');
      setDeleteDialogOpen(false);
      setPartToDelete(null);
      fetchParts(currentPage);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete part', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-sheet-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div>
          <h2 className="font-display text-[2rem] font-normal tracking-[-0.025em] leading-none text-ink">
            Spare parts catalogue
          </h2>
          <p className="text-[13.5px] text-ink-muted mt-2">
            Component register with SKU indexing, vehicle compatibility, pricing and bin locations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex border border-rule rounded-control bg-paper-2 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`h-8 w-8 rounded-[4px] flex items-center justify-center transition-colors duration-[120ms] ${
                viewMode === 'table' ? 'bg-ink text-paper-2' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <List className="w-4 h-4" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Gallery view"
              className={`h-8 w-8 rounded-[4px] flex items-center justify-center transition-colors duration-[120ms] ${
                viewMode === 'grid' ? 'bg-ink text-paper-2' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>

          {isManager && (
            <Button variant="primary" size="md" onClick={handleOpenCreateModal} icon={Plus}>
              Add part
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-4 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-ink-subtle" strokeWidth={1.75} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, SKU, brand, vehicle..."
            className="wp-input !pl-9"
          />
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="wp-input"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Filter by supplier"
            value={selectedSupplier}
            onChange={(e) => setSelectedSupplier(e.target.value)}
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

        <div className="lg:col-span-2">
          <select
            aria-label="Filter by stock status"
            value={stockStatusFilter}
            onChange={(e) => setStockStatusFilter(e.target.value)}
            className="wp-input"
          >
            <option value="all">All stock states</option>
            <option value="in_stock">In stock</option>
            <option value="low_stock">Low stock</option>
            <option value="out_of_stock">Out of stock</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Sort parts"
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(':');
              setSortBy(field);
              setSortOrder(dir);
            }}
            className="wp-input"
          >
            <option value="createdAt:desc">Newest first</option>
            <option value="name:asc">Name A to Z</option>
            <option value="price:asc">Price low to high</option>
            <option value="price:desc">Price high to low</option>
            <option value="availableQuantity:asc">Lowest stock</option>
          </select>
        </div>
      </div>

      {/* Catalogue Content */}
      <div className="wp-panel overflow-hidden">
        {loading ? (
          <div className="p-6">
            <LoadingSkeleton rows={7} cols={6} />
          </div>
        ) : parts.length === 0 ? (
          <EmptyState
            title="No spare parts found"
            description="No items match the current filters. Try clearing your search or selecting another category."
            actionLabel={isManager ? 'Add new part' : null}
            onAction={handleOpenCreateModal}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 border-b border-rule gap-px bg-rule">
            {parts.map((part) => {
              const statusCfg = getStockStatusConfig(part);
              const available = (part.totalQuantity || 0) - (part.reservedQuantity || 0);
              return (
                <article
                  key={part._id}
                  onClick={() => handleViewDetails(part._id)}
                  className="bg-paper-2 p-5 flex flex-col cursor-pointer hover:bg-paper transition-colors duration-[140ms] min-w-0"
                >
                  <div className="aspect-[16/11] w-full overflow-hidden rounded-control bg-paper-3 border border-rule mb-4">
                    <img
                      src={getPartCategoryImage(part.category)}
                      alt={part.name}
                      width="480"
                      height="330"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[11.5px] text-accent font-medium">{part.sku}</span>
                    <Badge variant={statusCfg.color} size="sm">
                      {statusCfg.label}
                    </Badge>
                  </div>
                  <h3 className="font-display text-[1.15rem] font-medium leading-snug text-ink">
                    {part.name}
                  </h3>
                  <p className="text-[12.5px] text-ink-muted mt-1">
                    {part.category} · {part.brand}
                  </p>
                  <div className="mt-auto pt-4 border-t border-rule flex items-baseline justify-between gap-2 text-[13px] mt-4">
                    <span className="font-display text-[1.3rem] font-medium text-ink tabular-nums">
                      {formatCurrency(part.sellingPrice)}
                    </span>
                    <span className="text-[12px] text-ink-2 tabular-nums">
                      <span className="font-mono text-ink">{available}</span> avail, <span className="font-mono">{part.totalQuantity}</span> total
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="wp-table-head">
                <tr>
                  <th>Part &amp; SKU</th>
                  <th>Category</th>
                  <th>Bin location</th>
                  <th className="text-right">Total</th>
                  <th className="text-right">Reserved</th>
                  <th className="text-right">Available</th>
                  <th>Status</th>
                  <th className="text-right">Retail / Cost</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {parts.map((part) => {
                  const statusCfg = getStockStatusConfig(part);
                  const available = (part.totalQuantity || 0) - (part.reservedQuantity || 0);

                  return (
                    <tr
                      key={part._id}
                      className="wp-table-row cursor-pointer"
                      onClick={() => handleViewDetails(part._id)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3.5 min-w-[230px]">
                          <img
                            src={getPartCategoryImage(part.category)}
                            alt=""
                            width="44"
                            height="44"
                            className="w-11 h-11 rounded-control object-cover border border-rule bg-paper-3 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-medium text-ink truncate">
                              {part.name}
                            </div>
                            <div className="font-mono text-[11.5px] text-accent mt-0.5">
                              {part.sku}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[13px] text-ink-2">{part.category}</div>
                        <div className="text-[12px] text-ink-muted">{part.brand}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-ink-2 whitespace-nowrap">
                          <MapPin className="w-3.5 h-3.5 text-ink-subtle" strokeWidth={1.6} />
                          <span>
                            {part.storageLocation?.rack || 'Rack A'} / {part.storageLocation?.bin || 'Bin 01'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-[13px] text-ink-2 tabular-nums">
                        {part.totalQuantity}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-[13px] text-status-warn tabular-nums">
                        {part.reservedQuantity}
                      </td>

                      <td
                        className={`py-3.5 px-4 text-right font-mono text-[13px] font-medium tabular-nums ${
                          available <= 0 ? 'text-status-bad' : 'text-status-ok'
                        }`}
                      >
                        {available}
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge variant={statusCfg.color}>{statusCfg.label}</Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="font-mono text-[13.5px] font-medium text-ink tabular-nums">
                          {formatCurrency(part.sellingPrice)}
                        </div>
                        <div className="font-mono text-[11.5px] text-ink-muted tabular-nums">
                          {formatCurrency(part.purchasePrice)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleViewDetails(part._id)}
                            className="p-1.5 text-ink-muted hover:text-ink hover:bg-paper-3 rounded-control transition-colors duration-[120ms]"
                            title="Inspect part"
                            aria-label="Inspect part"
                          >
                            <Eye className="w-4 h-4" strokeWidth={1.6} />
                          </button>
                          {isManager && (
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(part)}
                              className="p-1.5 text-ink-muted hover:text-accent hover:bg-accent-soft rounded-control transition-colors duration-[120ms]"
                              title="Edit part"
                              aria-label="Edit part"
                            >
                              <Edit2 className="w-4 h-4" strokeWidth={1.6} />
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => {
                                setPartToDelete(part);
                                setDeleteDialogOpen(true);
                              }}
                              className="p-1.5 text-ink-muted hover:text-status-bad hover:bg-status-bad-soft rounded-control transition-colors duration-[120ms]"
                              title="Delete part"
                              aria-label="Delete part"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => fetchParts(p)} />
      </div>

      {/* Part Detail Inspection Modal */}
      {selectedPartDetail && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={selectedPartDetail.part.name}
          subtitle={`${selectedPartDetail.part.sku} — ${selectedPartDetail.part.category}, ${selectedPartDetail.part.brand}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
              <div className="sm:col-span-5 aspect-square rounded-control overflow-hidden border border-rule bg-paper-3">
                <img
                  src={getPartCategoryImage(selectedPartDetail.part.category)}
                  alt={selectedPartDetail.part.name}
                  width="360"
                  height="360"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="sm:col-span-7 flex flex-col justify-between divide-y divide-rule border-y border-rule text-[13px]">
                <div className="py-3 flex justify-between items-baseline">
                  <span className="text-ink-muted">Available quantity</span>
                  <span className="font-display text-[1.4rem] font-medium text-ink tabular-nums">
                    {selectedPartDetail.part.availableQuantity} {selectedPartDetail.part.unit}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-ink-muted">Total / Reserved</span>
                  <span className="font-mono text-ink tabular-nums">
                    {selectedPartDetail.part.totalQuantity} / {selectedPartDetail.part.reservedQuantity}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-ink-muted">Retail price</span>
                  <span className="font-mono font-medium text-ink tabular-nums">
                    {formatCurrency(selectedPartDetail.part.sellingPrice)}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-ink-muted">Purchase cost</span>
                  <span className="font-mono text-ink-2 tabular-nums">
                    {formatCurrency(selectedPartDetail.part.purchasePrice)}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-ink-muted">Storage coordinates</span>
                  <span className="font-mono text-ink tabular-nums">
                    {selectedPartDetail.part.storageLocation?.rack} / {selectedPartDetail.part.storageLocation?.shelf} / {selectedPartDetail.part.storageLocation?.bin}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-ink-muted">Minimum threshold</span>
                  <span className="font-mono text-ink tabular-nums">
                    {selectedPartDetail.part.minimumStockLevel} {selectedPartDetail.part.unit}
                  </span>
                </div>
              </div>
            </div>

            {selectedPartDetail.part.description && (
              <p className="text-[13.5px] text-ink-2 leading-relaxed">
                {selectedPartDetail.part.description}
              </p>
            )}

            <div>
              <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2.5">
                Compatible vehicles
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedPartDetail.part.compatibleVehicles?.map((veh, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 text-[12px] bg-paper text-ink-2 border border-rule rounded-badge"
                  >
                    {veh}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2">
                Active repair jobs ({selectedPartDetail.activeJobs?.length || 0})
              </h4>
              {selectedPartDetail.activeJobs?.length === 0 ? (
                <p className="text-[13px] text-ink-muted">No active repair jobs are reserving this part.</p>
              ) : (
                <div className="divide-y divide-rule border-y border-rule">
                  {selectedPartDetail.activeJobs.map((job) => (
                    <div key={job._id} className="py-2.5 flex items-center justify-between text-[13px]">
                      <div>
                        <span className="font-mono font-medium text-ink">{job.jobId}</span>
                        <span className="text-ink-muted ml-2.5">{job.customerName}</span>
                      </div>
                      <Badge variant="bg-status-warn-soft text-status-warn border-status-warn-rule" size="sm">
                        {job.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="font-sans text-[12.5px] font-medium text-ink-muted mb-2">
                Recent stock movements
              </h4>
              <div className="divide-y divide-rule border-y border-rule">
                {selectedPartDetail.recentMovements?.slice(0, 5).map((mov) => (
                  <div key={mov._id} className="py-2.5 flex items-center justify-between text-[12.5px]">
                    <div>
                      <span className="font-medium text-ink">{mov.type.toLowerCase().replace('_', ' ')}</span>
                      <span className="text-ink-muted ml-2 font-mono">{formatDate(mov.createdAt)}</span>
                      <div className="text-[12px] text-ink-muted mt-0.5">{mov.reason || 'Movement'}</div>
                    </div>
                    <span className="text-[12.5px] font-medium text-ink tabular-nums">
                      <span className="font-mono">{mov.quantity}</span> units
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Create / Edit Part Modal */}
      <Modal
        isOpen={partModalOpen}
        onClose={() => setPartModalOpen(false)}
        title={editingPart ? 'Edit spare part' : 'Add new spare part'}
        subtitle="Configure SKU, supplier, pricing and bin location."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="wp-label">SKU / part number</label>
              <input
                type="text"
                required
                disabled={!!editingPart}
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                placeholder="PRT-BRK-009"
                className="wp-input font-mono"
              />
            </div>

            <div>
              <label className="wp-label">Part name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Front brake pad set"
                className="wp-input"
              />
            </div>

            <div>
              <label className="wp-label">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="wp-input"
              >
                {[
                  'Brakes',
                  'Engine',
                  'Suspension',
                  'Electrical',
                  'Transmission',
                  'Filters',
                  'Fluids',
                  'Exhaust',
                  'Body & Lighting',
                  'Accessories',
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="wp-label">Manufacturer / brand</label>
              <input
                type="text"
                required
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="Bosch, Brembo, Lumax"
                className="wp-input"
              />
            </div>

            <div>
              <label className="wp-label">Supplier</label>
              <select
                required
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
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
              <label className="wp-label">Unit of measure</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="pcs, sets, cans"
                className="wp-input"
              />
            </div>

            <div>
              <label className="wp-label">Purchase price (INR)</label>
              <input
                type="number"
                required
                min="0"
                value={formData.purchasePrice}
                onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                className="wp-input font-mono"
              />
            </div>

            <div>
              <label className="wp-label">Selling price (INR)</label>
              <input
                type="number"
                required
                min="0"
                value={formData.sellingPrice}
                onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                className="wp-input font-mono"
              />
            </div>

            {!editingPart && (
              <div>
                <label className="wp-label">Opening quantity</label>
                <input
                  type="number"
                  min="0"
                  value={formData.totalQuantity}
                  onChange={(e) => setFormData({ ...formData, totalQuantity: e.target.value })}
                  className="wp-input font-mono"
                />
              </div>
            )}

            <div>
              <label className="wp-label">Minimum stock level</label>
              <input
                type="number"
                required
                min="0"
                value={formData.minimumStockLevel}
                onChange={(e) => setFormData({ ...formData, minimumStockLevel: e.target.value })}
                className="wp-input font-mono"
              />
            </div>
          </div>

          <div>
            <label className="wp-label">Storage bin location</label>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Rack A"
                value={formData.storageRack}
                onChange={(e) => setFormData({ ...formData, storageRack: e.target.value })}
                className="wp-input font-mono"
              />
              <input
                type="text"
                placeholder="Shelf 1"
                value={formData.storageShelf}
                onChange={(e) => setFormData({ ...formData, storageShelf: e.target.value })}
                className="wp-input font-mono"
              />
              <input
                type="text"
                placeholder="Bin 04"
                value={formData.storageBin}
                onChange={(e) => setFormData({ ...formData, storageBin: e.target.value })}
                className="wp-input font-mono"
              />
            </div>
          </div>

          <div>
            <label className="wp-label">Compatible vehicles (comma separated)</label>
            <input
              type="text"
              value={formData.compatibleVehicles}
              onChange={(e) => setFormData({ ...formData, compatibleVehicles: e.target.value })}
              placeholder="Maruti Swift, Hyundai Creta, Kia Seltos"
              className="wp-input"
            />
          </div>

          <div>
            <label className="wp-label">Description and notes</label>
            <textarea
              rows="2"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Specification notes, OEM references..."
              className="wp-textarea"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-rule">
            <Button variant="secondary" onClick={() => setPartModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {editingPart ? 'Save changes' : 'Create part'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete spare part"
        message={`Delete ${partToDelete?.name} (${partToDelete?.sku})? This action cannot be undone.`}
        confirmText="Delete part"
        loading={submitting}
      />
    </div>
  );
};
