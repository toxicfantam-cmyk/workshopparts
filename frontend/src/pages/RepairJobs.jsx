import React, { useState, useEffect } from 'react';
import { Plus, Search, Eye, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { repairJobsAPI, partsAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { Pagination } from '../components/common/Pagination';
import {
  formatCurrency,
  getJobStatusConfig,
  getPriorityBadgeConfig,
} from '../utils/formatters';

export const RepairJobs = ({ onSelectJob }) => {
  const { isManager } = useAuth();
  const { showToast } = useNotification();

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [technicians, setTechnicians] = useState([]);
  const [partsList, setPartsList] = useState([]);

  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [technicianFilter, setTechnicianFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    vehicleMake: 'Maruti Suzuki',
    vehicleModel: 'Swift',
    vehicleYear: 2021,
    registrationNumber: '',
    assignedTechnician: '',
    description: '',
    priority: 'Medium',
    estimatedLaborCost: '1200',
    requiredParts: [],
  });

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [usersRes, partsRes] = await Promise.all([
          authAPI.getUsers({ role: 'Technician' }),
          partsAPI.getParts({ limit: 100 }),
        ]);
        if (usersRes.data.success) setTechnicians(usersRes.data.users);
        if (partsRes.data.success) setPartsList(partsRes.data.data);
      } catch (err) {
        console.error('Failed to load job meta:', err);
      }
    };
    fetchMeta();
  }, []);

  const fetchJobs = async (page = 1) => {
    setLoading(true);
    try {
      const res = await repairJobsAPI.getJobs({
        page,
        limit: 10,
        status: statusFilter,
        priority: priorityFilter,
        technicianId: technicianFilter,
        search,
      });
      if (res.data.success) {
        setJobs(res.data.data);
        setPagination(res.data.pagination);
        setCurrentPage(page);
      }
    } catch {
      showToast('Failed to load repair jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(1);
  }, [statusFilter, priorityFilter, technicianFilter, search]);

  const handleOpenCreateModal = () => {
    setFormData({
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      vehicleMake: 'Maruti Suzuki',
      vehicleModel: 'Swift',
      vehicleYear: 2021,
      registrationNumber: '',
      assignedTechnician: technicians[0]?._id || '',
      description: '',
      priority: 'Medium',
      estimatedLaborCost: '1200',
      requiredParts: [],
    });
    setCreateModalOpen(true);
  };

  const handleAddPartToJob = (partId) => {
    if (!partId) return;
    const part = partsList.find((p) => p._id === partId);
    if (!part) return;
    if (formData.requiredParts.some((p) => p.partId === partId)) {
      showToast('Part already added to this job', 'warning');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      requiredParts: [
        ...prev.requiredParts,
        {
          partId: part._id,
          name: part.name,
          sku: part.sku,
          price: part.sellingPrice,
          available: (part.totalQuantity || 0) - (part.reservedQuantity || 0),
          quantity: 1,
        },
      ],
    }));
  };

  const handleUpdatePartQty = (partId, qty) => {
    setFormData((prev) => ({
      ...prev,
      requiredParts: prev.requiredParts.map((p) =>
        p.partId === partId ? { ...p, quantity: Math.max(1, Number(qty) || 1) } : p
      ),
    }));
  };

  const handleRemovePartFromJob = (partId) => {
    setFormData((prev) => ({
      ...prev,
      requiredParts: prev.requiredParts.filter((p) => p.partId !== partId),
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerName || !formData.customerPhone || !formData.registrationNumber || !formData.description) {
      showToast('Please fill out all required fields', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerEmail: formData.customerEmail,
        vehicleDetails: {
          make: formData.vehicleMake,
          model: formData.vehicleModel,
          year: Number(formData.vehicleYear),
        },
        registrationNumber: formData.registrationNumber,
        assignedTechnician: formData.assignedTechnician || null,
        description: formData.description,
        priority: formData.priority,
        estimatedLaborCost: Number(formData.estimatedLaborCost) || 0,
        requiredParts: formData.requiredParts.map((p) => ({
          partId: p.partId,
          quantityRequired: Number(p.quantity),
        })),
      };

      const res = await repairJobsAPI.createJob(payload);
      if (res.data.success) {
        const createdJob = res.data.job;
        if (createdJob.status === 'Waiting for Parts') {
          showToast(
            `Job ${createdJob.jobId} created. Flagged as Waiting for Parts due to stock shortage.`,
            'warning',
            6000
          );
        } else {
          showToast(
            `Job ${createdJob.jobId} created. Required parts reserved and status set to In Progress.`,
            'success',
            5000
          );
        }
        setCreateModalOpen(false);
        fetchJobs(1);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create repair job', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-sheet-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div>
          <h2 className="font-display text-[2rem] font-normal tracking-[-0.025em] leading-none text-ink">
            Repair jobs
          </h2>
          <p className="text-[13.5px] text-ink-muted mt-2">
            Service tickets with automatic inventory verification, part reservations and shortage tracking.
          </p>
        </div>

        {isManager && (
          <Button variant="primary" size="md" onClick={handleOpenCreateModal} icon={Plus}>
            New repair job
          </Button>
        )}
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
        {[
          { id: 'all', label: 'All jobs' },
          { id: 'Waiting for Parts', label: 'Waiting for parts' },
          { id: 'In Progress', label: 'In progress' },
          { id: 'Inspection', label: 'Inspection' },
          { id: 'New', label: 'New' },
          { id: 'Ready for Delivery', label: 'Ready for delivery' },
          { id: 'Completed', label: 'Completed' },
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

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-ink-subtle" strokeWidth={1.75} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job ID, customer, vehicle, registration..."
            className="wp-input !pl-9"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="wp-input"
          >
            <option value="all">All priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            aria-label="Filter by technician"
            value={technicianFilter}
            onChange={(e) => setTechnicianFilter(e.target.value)}
            className="wp-input"
          >
            <option value="all">All technicians</option>
            {technicians.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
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
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No repair jobs found"
            description="No workshop tickets match the current filters."
            actionLabel={isManager ? 'Create repair job' : null}
            onAction={handleOpenCreateModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="wp-table-head">
                <tr>
                  <th>Job &amp; priority</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Parts allocation</th>
                  <th>Technician</th>
                  <th>Status</th>
                  <th className="text-right">Estimate</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => {
                  const statusCfg = getJobStatusConfig(job.status);
                  const priorityCfg = getPriorityBadgeConfig(job.priority);
                  const isBlocked = job.status === 'Waiting for Parts';

                  return (
                    <tr
                      key={job._id}
                      onClick={() => onSelectJob(job._id)}
                      className={`wp-table-row cursor-pointer ${
                        isBlocked ? 'bg-status-bad-soft/35' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono text-[13px] font-medium text-ink">{job.jobId}</div>
                        <div className="mt-1">
                          <Badge variant={priorityCfg.color} size="sm">
                            {priorityCfg.label}
                          </Badge>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[13.5px] font-medium text-ink">{job.customerName}</div>
                        <div className="font-mono text-[11.5px] text-ink-muted mt-0.5">
                          {job.customerPhone}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[13px] text-ink-2">
                          {job.vehicleDetails?.make} {job.vehicleDetails?.model} ({job.vehicleDetails?.year})
                        </div>
                        <div className="font-mono text-[11.5px] text-accent mt-0.5">
                          {job.registrationNumber}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="text-[12.5px] text-ink-2 tabular-nums">
                          {job.requiredParts?.length || 0} part(s)
                        </div>
                        {isBlocked ? (
                          <div className="flex items-center gap-1.5 text-[12px] text-status-bad font-medium mt-0.5">
                            <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Shortage detected</span>
                          </div>
                        ) : job.requiredParts?.length > 0 ? (
                          <div className="flex items-center gap-1.5 text-[12px] text-status-ok font-medium mt-0.5">
                            <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Parts reserved</span>
                          </div>
                        ) : null}
                      </td>

                      <td className="py-3.5 px-4 text-[13px] text-ink-2 whitespace-nowrap">
                        {job.technicianName || 'Unassigned'}
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge variant={statusCfg.color}>{statusCfg.label}</Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="font-mono text-[13.5px] font-medium text-ink tabular-nums">
                          {formatCurrency(job.totalEstimatedCost)}
                        </div>
                        <div className="text-[11.5px] text-ink-muted tabular-nums">
                          Parts <span className="font-mono">{formatCurrency(job.totalPartsCost)}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Button variant="secondary" size="sm" onClick={() => onSelectJob(job._id)} icon={Eye}>
                          Open
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => fetchJobs(p)} />
      </div>

      {/* Create Repair Job Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="New repair job"
        subtitle="Required parts are validated against real-time available stock on save."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="wp-label">Customer name</label>
              <input
                type="text"
                required
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                placeholder="Ramesh Chandra"
                className="wp-input"
              />
            </div>

            <div>
              <label className="wp-label">Phone number</label>
              <input
                type="text"
                required
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                placeholder="+91 98200 12345"
                className="wp-input font-mono"
              />
            </div>

            <div>
              <label className="wp-label">Email address</label>
              <input
                type="email"
                value={formData.customerEmail}
                onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                placeholder="customer@example.com"
                className="wp-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="wp-label">Vehicle make</label>
              <input
                type="text"
                required
                value={formData.vehicleMake}
                onChange={(e) => setFormData({ ...formData, vehicleMake: e.target.value })}
                className="wp-input"
              />
            </div>
            <div>
              <label className="wp-label">Model</label>
              <input
                type="text"
                required
                value={formData.vehicleModel}
                onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
                className="wp-input"
              />
            </div>
            <div>
              <label className="wp-label">Year</label>
              <input
                type="number"
                required
                value={formData.vehicleYear}
                onChange={(e) => setFormData({ ...formData, vehicleYear: e.target.value })}
                className="wp-input font-mono"
              />
            </div>
            <div>
              <label className="wp-label">Registration plate</label>
              <input
                type="text"
                required
                value={formData.registrationNumber}
                onChange={(e) =>
                  setFormData({ ...formData, registrationNumber: e.target.value.toUpperCase() })
                }
                placeholder="MH-02-AB-1234"
                className="wp-input font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="wp-label">Assigned technician</label>
              <select
                value={formData.assignedTechnician}
                onChange={(e) => setFormData({ ...formData, assignedTechnician: e.target.value })}
                className="wp-input"
              >
                <option value="">Unassigned</option>
                {technicians.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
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
            <div>
              <label className="wp-label">Estimated labor (INR)</label>
              <input
                type="number"
                min="0"
                value={formData.estimatedLaborCost}
                onChange={(e) => setFormData({ ...formData, estimatedLaborCost: e.target.value })}
                className="wp-input font-mono"
              />
            </div>
          </div>

          <div>
            <label className="wp-label">Job description</label>
            <textarea
              rows="2"
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Front brake pad replacement and routine oil filter service..."
              className="wp-textarea"
            />
          </div>

          <div className="pt-3 border-t border-rule">
            <div className="flex items-center justify-between mb-2">
              <label className="wp-label !mb-0">Required spare parts</label>
              <span className="text-[12px] text-ink-muted">Checked live against available stock</span>
            </div>

            <select
              id="select-part-dropdown"
              className="wp-input mb-3"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleAddPartToJob(e.target.value);
                  e.target.value = '';
                }
              }}
            >
              <option value="" disabled>
                Add a spare part to this ticket…
              </option>
              {partsList.map((p) => {
                const avail = (p.totalQuantity || 0) - (p.reservedQuantity || 0);
                return (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.sku}) — {avail} available
                  </option>
                );
              })}
            </select>

            {formData.requiredParts.length === 0 ? (
              <div className="py-6 px-4 bg-paper rounded-control border border-dashed border-rule text-center text-[12.5px] text-ink-muted">
                No parts added yet. Select components from the dropdown above.
              </div>
            ) : (
              <div className="divide-y divide-rule border-y border-rule max-h-48 overflow-y-auto">
                {formData.requiredParts.map((item) => {
                  const isShortage = item.available < item.quantity;
                  return (
                    <div
                      key={item.partId}
                      className={`py-2.5 px-2 flex items-center justify-between gap-3 text-[13px] ${
                        isShortage ? 'bg-status-bad-soft/50' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-ink truncate">{item.name}</div>
                        <div className="text-[11.5px] text-ink-muted mt-0.5 flex flex-wrap gap-3">
                          <span className="font-mono">{item.sku}</span>
                          <span>in stock <span className="font-mono">{item.available}</span></span>
                          {isShortage && (
                            <span className="text-status-bad font-medium">
                              shortage <span className="font-mono">{item.quantity - item.available}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <label className="text-[12px] text-ink-muted">Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleUpdatePartQty(item.partId, e.target.value)}
                          className="wp-input !w-16 !h-8 text-center font-mono"
                        />
                        <button
                          type="button"
                          aria-label="Remove part"
                          onClick={() => handleRemovePartFromJob(item.partId)}
                          className="p-1 text-ink-subtle hover:text-status-bad rounded-control"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-rule">
            <Button variant="secondary" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Create &amp; validate stock
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
