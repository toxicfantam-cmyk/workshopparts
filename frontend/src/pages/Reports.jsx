import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { reportsAPI, partsAPI } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { exportToCSV } from '../utils/exportCsv';
import { formatCurrency, formatDate } from '../utils/formatters';

export const Reports = () => {
  const { showToast } = useNotification();

  const [activeReportTab, setActiveReportTab] = useState('valuation');
  const [loading, setLoading] = useState(true);

  const [valuationData, setValuationData] = useState(null);
  const [consumptionData, setConsumptionData] = useState([]);
  const [waitingJobsData, setWaitingJobsData] = useState([]);
  const [spendingData, setSpendingData] = useState(null);

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    partsAPI.getCategories().then((res) => {
      if (res.data.success) setCategories(res.data.categories);
    });
  }, []);

  const fetchActiveReport = async () => {
    setLoading(true);
    try {
      if (activeReportTab === 'valuation') {
        const res = await reportsAPI.getValuation({ category: selectedCategory });
        if (res.data.success) setValuationData(res.data);
      } else if (activeReportTab === 'consumption') {
        const res = await reportsAPI.getConsumption();
        if (res.data.success) setConsumptionData(res.data.data);
      } else if (activeReportTab === 'waiting_jobs') {
        const res = await reportsAPI.getWaitingJobs();
        if (res.data.success) setWaitingJobsData(res.data.data);
      } else if (activeReportTab === 'spending') {
        const res = await reportsAPI.getSpending();
        if (res.data.success) setSpendingData(res.data);
      }
    } catch {
      showToast('Failed to load report data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveReport();
  }, [activeReportTab, selectedCategory]);

  const handleExportCSV = () => {
    if (activeReportTab === 'valuation' && valuationData?.items) {
      const csvData = valuationData.items.map((i) => ({
        SKU: i.sku,
        PartName: i.name,
        Category: i.category,
        Brand: i.brand,
        Supplier: i.supplierName,
        TotalUnits: i.totalQuantity,
        ReservedUnits: i.reservedQuantity,
        AvailableUnits: i.availableQuantity,
        CostPrice: i.purchasePrice,
        RetailPrice: i.sellingPrice,
        TotalCostValuation: i.costValue,
        TotalRetailValuation: i.retailValue,
        MarginPercent: `${i.marginPercent}%`,
      }));
      exportToCSV(csvData, `inventory_valuation_${Date.now()}.csv`);
      showToast('Inventory valuation exported to CSV', 'success');
    } else if (activeReportTab === 'consumption' && consumptionData) {
      const csvData = consumptionData.map((c) => ({
        PartName: c.partName,
        SKU: c.sku,
        Category: c.category,
        TotalUnitsConsumed: c.totalQuantityIssued,
        TimesIssued: c.timesIssued,
        TotalCostConsumed: c.totalCostConsumed,
        TotalRetailBilled: c.totalRetailBilled,
      }));
      exportToCSV(csvData, `parts_consumption_${Date.now()}.csv`);
      showToast('Parts consumption exported to CSV', 'success');
    } else if (activeReportTab === 'waiting_jobs' && waitingJobsData) {
      const csvData = waitingJobsData.map((j) => ({
        JobID: j.jobId,
        Customer: j.customerName,
        Phone: j.customerPhone,
        Vehicle: j.vehicle,
        RegistrationPlate: j.registrationNumber,
        Priority: j.priority,
        Technician: j.technicianName,
        DaysWaiting: j.daysWaiting,
        MissingPartsCount: j.missingPartsCount,
        MissingPartsList: j.missingParts.map((p) => `${p.needed}x ${p.partName}`).join('; '),
      }));
      exportToCSV(csvData, `delayed_jobs_report_${Date.now()}.csv`);
      showToast('Delayed jobs report exported to CSV', 'success');
    } else if (activeReportTab === 'spending' && spendingData?.orders) {
      const csvData = spendingData.orders.map((o) => ({
        OrderNumber: o.requestNumber,
        Supplier: o.supplierName,
        TotalCost: o.totalEstimatedCost,
        Status: o.status,
        Date: o.createdAt,
      }));
      exportToCSV(csvData, `procurement_spending_${Date.now()}.csv`);
      showToast('Procurement spending exported to CSV', 'success');
    }
  };

  return (
    <div className="space-y-6 animate-sheet-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div>
          <h2 className="font-display text-[2rem] font-normal tracking-[-0.025em] leading-none text-ink">
            Reports &amp; statements
          </h2>
          <p className="text-[13.5px] text-ink-muted mt-2">
            Inventory valuation, consumption analysis, delayed jobs and procurement spend exports.
          </p>
        </div>

        <Button variant="secondary" size="md" onClick={handleExportCSV} icon={Download}>
          Export CSV
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
        {[
          { id: 'valuation', label: 'Inventory valuation' },
          { id: 'consumption', label: 'Parts consumption' },
          { id: 'waiting_jobs', label: 'Delayed jobs' },
          { id: 'spending', label: 'Procurement spending' },
        ].map((tab) => {
          const active = activeReportTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveReportTab(tab.id)}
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

      {activeReportTab === 'valuation' && (
        <div className="space-y-6">
          {valuationData && (
            <div className="wp-panel overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 sm:divide-x divide-rule">
              <div className="p-5 border-b sm:border-b-0 border-rule">
                <span className="text-[12.5px] text-ink-muted">Cost valuation</span>
                <div className="mt-2 font-display text-[1.95rem] font-medium leading-none text-ink tabular-nums">
                  {formatCurrency(valuationData.summary.totalCostValuation)}
                </div>
                <p className="mt-2 text-[12px] text-ink-muted">Stock held at purchase price</p>
              </div>
              <div className="p-5 border-b sm:border-b-0 border-rule">
                <span className="text-[12.5px] text-ink-muted">Retail value</span>
                <div className="mt-2 font-display text-[1.95rem] font-medium leading-none text-ink tabular-nums">
                  {formatCurrency(valuationData.summary.totalRetailValuation)}
                </div>
                <p className="mt-2 text-[12px] text-ink-muted">Realizable billing total</p>
              </div>
              <div className="p-5 border-b sm:border-b-0 border-rule">
                <span className="text-[12.5px] text-ink-muted">Gross margin</span>
                <div className="mt-2 font-display text-[1.95rem] font-medium leading-none text-status-ok tabular-nums">
                  {formatCurrency(valuationData.summary.potentialGrossProfit)}
                </div>
                <p className="mt-2 text-[12px] text-ink-muted">Retail minus purchase cost</p>
              </div>
              <div className="p-5">
                <span className="text-[12.5px] text-ink-muted">Units tracked</span>
                <div className="mt-2 font-display text-[1.95rem] font-medium leading-none text-ink tabular-nums">
                  {valuationData.summary.totalStockUnits}
                </div>
                <p className="mt-2 text-[12px] text-ink-muted">
                  Across {valuationData.summary.totalPartsCount} unique SKUs
                </p>
              </div>
            </div>
          )}

          <div className="wp-panel overflow-hidden">
            <div className="px-6 py-4 border-b border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-display text-[1.25rem] font-medium text-ink">Valuation by SKU</h3>
              <select
                aria-label="Filter valuation by category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="wp-input sm:w-56"
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="p-6">
                <LoadingSkeleton rows={6} cols={6} />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="wp-table-head">
                    <tr>
                      <th>Part &amp; SKU</th>
                      <th>Category</th>
                      <th className="text-right">Total / Avail</th>
                      <th className="text-right">Cost</th>
                      <th className="text-right">Retail</th>
                      <th className="text-right">Cost value</th>
                      <th className="text-right">Retail value</th>
                      <th className="text-right">Margin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {valuationData?.items?.map((item) => (
                      <tr key={item._id} className="wp-table-row">
                        <td className="py-3 px-4">
                          <div className="text-[13.5px] font-medium text-ink">{item.name}</div>
                          <div className="font-mono text-[11.5px] text-accent">{item.sku}</div>
                        </td>
                        <td className="py-3 px-4 text-[13px] text-ink-2">{item.category}</td>
                        <td className="py-3 px-4 text-right font-mono text-[12.5px] tabular-nums">
                          <span className="text-ink font-medium">{item.totalQuantity}</span>
                          <span className="text-ink-subtle mx-1">/</span>
                          <span className="text-status-ok">{item.availableQuantity}</span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[12.5px] text-ink-2 tabular-nums">
                          {formatCurrency(item.purchasePrice)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[12.5px] text-ink tabular-nums">
                          {formatCurrency(item.sellingPrice)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                          {formatCurrency(item.costValue)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                          {formatCurrency(item.retailValue)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Badge variant="bg-status-ok-soft text-status-ok border-status-ok-rule font-mono tabular-nums" size="sm">
                            {item.marginPercent}%
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeReportTab === 'consumption' && (
        <div className="wp-panel overflow-hidden">
          <div className="px-6 py-5 border-b border-rule">
            <h3 className="font-display text-[1.25rem] font-medium text-ink">Parts consumption</h3>
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              Components issued and installed across completed repair jobs.
            </p>
          </div>
          {loading ? (
            <div className="p-6">
              <LoadingSkeleton rows={6} cols={5} />
            </div>
          ) : consumptionData.length === 0 ? (
            <div className="p-10 text-center text-[13.5px] text-ink-muted">
              No issued parts recorded yet. Complete a repair job to populate consumption data.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="wp-table-head">
                  <tr>
                    <th>Part &amp; SKU</th>
                    <th>Category</th>
                    <th className="text-right">Units consumed</th>
                    <th className="text-right">Times issued</th>
                    <th className="text-right">Cost consumed</th>
                    <th className="text-right">Retail billed</th>
                  </tr>
                </thead>
                <tbody>
                  {consumptionData.map((row, idx) => (
                    <tr key={idx} className="wp-table-row">
                      <td className="py-3 px-4">
                        <div className="text-[13.5px] font-medium text-ink">{row.partName}</div>
                        <div className="font-mono text-[11.5px] text-accent">{row.sku}</div>
                      </td>
                      <td className="py-3 px-4 text-[13px] text-ink-2">{row.category}</td>
                      <td className="py-3 px-4 text-right font-mono text-[13.5px] font-medium text-ink tabular-nums">
                        {row.totalQuantityIssued}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px] text-ink-2 tabular-nums">
                        {row.timesIssued}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px] text-ink-2 tabular-nums">
                        {formatCurrency(row.totalCostConsumed)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px] font-medium text-status-ok tabular-nums">
                        {formatCurrency(row.totalRetailBilled)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeReportTab === 'waiting_jobs' && (
        <div className="wp-panel overflow-hidden">
          <div className="px-6 py-5 border-b border-rule">
            <h3 className="font-display text-[1.25rem] font-medium text-ink">Delayed jobs shortages</h3>
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              Workshop tickets currently waiting on missing spare parts.
            </p>
          </div>
          {loading ? (
            <div className="p-6">
              <LoadingSkeleton rows={6} cols={5} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="wp-table-head">
                  <tr>
                    <th>Job &amp; priority</th>
                    <th>Customer &amp; vehicle</th>
                    <th>Technician</th>
                    <th className="text-right">Days waiting</th>
                    <th>Missing components</th>
                  </tr>
                </thead>
                <tbody>
                  {waitingJobsData.map((job) => (
                    <tr key={job.jobId} className="wp-table-row">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono text-[13px] font-medium text-ink">{job.jobId}</div>
                        <div className="mt-1">
                          <Badge variant="bg-status-bad-soft text-status-bad border-status-bad-rule" size="sm">
                            {job.priority}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-[13.5px] font-medium text-ink">{job.customerName}</div>
                        <div className="text-[12px] text-ink-muted">
                          {job.vehicle} <span className="font-mono ml-1.5">{job.registrationNumber}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[13px] text-ink-2">{job.technicianName}</td>
                      <td className="py-3.5 px-4 text-right text-[13.5px] font-medium text-ink tabular-nums">
                        <span className="font-mono">{job.daysWaiting}</span> days
                      </td>
                      <td className="py-3.5 px-4 space-y-1 text-[12.5px]">
                        {job.missingParts.map((p, i) => (
                          <div key={i} className="text-status-bad font-medium">
                            {p.needed}× {p.partName}{' '}
                            <span className="font-mono text-[11.5px] text-ink-muted">
                              ({p.sku}, stock {p.inStock})
                            </span>
                          </div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeReportTab === 'spending' && spendingData && (
        <div className="space-y-6">
          <div className="wp-panel overflow-hidden grid grid-cols-1 sm:grid-cols-2 sm:divide-x divide-rule">
            <div className="p-6 border-b sm:border-b-0 border-rule">
              <span className="text-[12.5px] text-ink-muted">Total procurement spend</span>
              <div className="mt-2 font-display text-[2.25rem] font-medium leading-none text-ink tabular-nums">
                {formatCurrency(spendingData.totalSpent)}
              </div>
              <p className="mt-2 text-[12.5px] text-ink-muted">
                Across {spendingData.totalOrders} ordered and received POs
              </p>
            </div>
            <div className="p-6">
              <span className="text-[12.5px] text-ink-muted block mb-3">Top suppliers</span>
              <div className="divide-y divide-rule text-[13px]">
                {spendingData.spendBySupplier?.slice(0, 3).map((s, i) => (
                  <div key={i} className="py-2 flex justify-between gap-4">
                    <span className="text-ink-2 truncate">{s.supplier}</span>
                    <span className="font-mono font-medium text-ink tabular-nums shrink-0">
                      {formatCurrency(s.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="wp-panel overflow-hidden">
            <div className="px-6 py-5 border-b border-rule">
              <h3 className="font-display text-[1.25rem] font-medium text-ink">Order register</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="wp-table-head">
                  <tr>
                    <th>Order number</th>
                    <th>Supplier</th>
                    <th>Date</th>
                    <th className="text-right">Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {spendingData.orders?.map((o) => (
                    <tr key={o._id} className="wp-table-row">
                      <td className="py-3 px-4 font-mono text-[13px] font-medium text-ink">
                        {o.requestNumber}
                      </td>
                      <td className="py-3 px-4 text-[13.5px] text-ink-2">{o.supplierName}</td>
                      <td className="py-3 px-4 font-mono text-[12px] text-ink-muted">
                        {formatDate(o.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                        {formatCurrency(o.totalEstimatedCost)}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="bg-paper-3 text-ink-2 border-rule" size="sm">
                          {o.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
