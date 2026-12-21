import React, { useState, useEffect } from 'react';
import { Search, Package, Wrench, ShoppingCart, Truck, ArrowUpRight, Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { partsAPI, repairJobsAPI, purchaseRequestsAPI, suppliersAPI } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

export const GlobalSearchModal = ({ isOpen, onClose, onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({
    parts: [],
    jobs: [],
    prs: [],
    suppliers: [],
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onNavigate(null, 'open_search');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onNavigate]);

  useEffect(() => {
    if (!searchTerm.trim() || searchTerm.length < 2) {
      setResults({ parts: [], jobs: [], prs: [], suppliers: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const [partsRes, jobsRes, prsRes, supRes] = await Promise.all([
          partsAPI.getParts({ search: searchTerm, limit: 4 }),
          repairJobsAPI.getJobs({ search: searchTerm, limit: 4 }),
          purchaseRequestsAPI.getRequests({ search: searchTerm, limit: 4 }),
          suppliersAPI.getSuppliers({ search: searchTerm }),
        ]);

        setResults({
          parts: partsRes.data.data || [],
          jobs: jobsRes.data.data || [],
          prs: prsRes.data.data || [],
          suppliers: (supRes.data.suppliers || []).slice(0, 4),
        });
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 240);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const hasAnyResults =
    results.parts.length > 0 ||
    results.jobs.length > 0 ||
    results.prs.length > 0 ||
    results.suppliers.length > 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-2xl" showClose={false}>
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-3 w-4 h-4 text-ink-subtle" strokeWidth={1.75} />
        <input
          type="text"
          autoFocus
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search spare parts, SKUs, job tickets, purchase orders, suppliers..."
          className="wp-input !h-10 !pl-10 !pr-10 !bg-paper"
        />
        {loading && (
          <Loader2 className="absolute right-3.5 top-3 w-4 h-4 text-ink-subtle animate-spin" />
        )}
      </div>

      <div className="space-y-5 max-h-[58vh] overflow-y-auto pr-1">
        {!searchTerm && (
          <div className="text-center py-10 text-[13px] text-ink-muted">
            Type at least two characters to search across the ledger.
          </div>
        )}

        {searchTerm && !loading && !hasAnyResults && (
          <div className="text-center py-10 text-[13.5px] text-ink-muted">
            No records found matching “{searchTerm}”.
          </div>
        )}

        {results.parts.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-[12px] font-medium text-ink-muted pb-2 border-b border-rule mb-1">
              <Package className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Spare parts ({results.parts.length})</span>
            </div>
            <div className="divide-y divide-rule">
              {results.parts.map((part) => (
                <button
                  type="button"
                  key={part._id}
                  onClick={() => {
                    onClose();
                    onNavigate('parts', part._id);
                  }}
                  className="w-full flex items-center justify-between py-2.5 px-2 hover:bg-paper text-left transition-colors duration-[120ms]"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-ink truncate">{part.name}</div>
                    <div className="text-[12px] text-ink-muted flex items-center gap-3 mt-0.5">
                      <span className="font-mono">{part.sku}</span>
                      <span>{part.category}</span>
                      <span className="font-mono text-ink-2 tabular-nums">{formatCurrency(part.sellingPrice)}</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-ink-subtle shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {results.jobs.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-[12px] font-medium text-ink-muted pb-2 border-b border-rule mb-1">
              <Wrench className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Repair jobs ({results.jobs.length})</span>
            </div>
            <div className="divide-y divide-rule">
              {results.jobs.map((job) => (
                <button
                  type="button"
                  key={job._id}
                  onClick={() => {
                    onClose();
                    onNavigate('jobs', job._id);
                  }}
                  className="w-full flex items-center justify-between py-2.5 px-2 hover:bg-paper text-left transition-colors duration-[120ms]"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-ink flex items-center gap-2">
                      <span className="font-mono">{job.jobId}</span>
                      <span className="text-ink-muted font-normal">{job.customerName}</span>
                    </div>
                    <div className="text-[12px] text-ink-muted mt-0.5 flex items-center gap-3">
                      <span className="font-mono">{job.registrationNumber}</span>
                      <span>{job.vehicleDetails?.make} {job.vehicleDetails?.model}</span>
                      <span>{job.status}</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-ink-subtle shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {results.prs.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-[12px] font-medium text-ink-muted pb-2 border-b border-rule mb-1">
              <ShoppingCart className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Purchase requests ({results.prs.length})</span>
            </div>
            <div className="divide-y divide-rule">
              {results.prs.map((pr) => (
                <button
                  type="button"
                  key={pr._id}
                  onClick={() => {
                    onClose();
                    onNavigate('purchases', pr._id);
                  }}
                  className="w-full flex items-center justify-between py-2.5 px-2 hover:bg-paper text-left transition-colors duration-[120ms]"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-ink flex items-center gap-2">
                      <span className="font-mono">{pr.requestNumber}</span>
                      <span className="text-ink-muted font-normal">{pr.supplierName}</span>
                    </div>
                    <div className="text-[12px] text-ink-muted mt-0.5 flex items-center gap-3">
                      <span>{pr.items?.length || 0} items</span>
                      <span className="font-mono tabular-nums">{formatCurrency(pr.totalEstimatedCost)}</span>
                      <span>{pr.status}</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-ink-subtle shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {results.suppliers.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-[12px] font-medium text-ink-muted pb-2 border-b border-rule mb-1">
              <Truck className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Suppliers ({results.suppliers.length})</span>
            </div>
            <div className="divide-y divide-rule">
              {results.suppliers.map((sup) => (
                <button
                  type="button"
                  key={sup._id}
                  onClick={() => {
                    onClose();
                    onNavigate('suppliers', sup._id);
                  }}
                  className="w-full flex items-center justify-between py-2.5 px-2 hover:bg-paper text-left transition-colors duration-[120ms]"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-ink truncate">{sup.name}</div>
                    <div className="text-[12px] text-ink-muted mt-0.5 flex items-center gap-3">
                      <span className="font-mono">{sup.supplierId}</span>
                      <span>{sup.contactPerson}</span>
                      <span className="font-mono">{sup.phone}</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-ink-subtle shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
