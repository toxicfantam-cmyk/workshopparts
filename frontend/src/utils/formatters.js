export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getPartCategoryImage = (category) => {
  switch (category) {
    case 'Brakes':
      return '/images/parts-brakes.jpg';
    case 'Engine':
    case 'Transmission':
    case 'Suspension':
    case 'Exhaust':
      return '/images/parts-engine.jpg';
    case 'Filters':
      return '/images/parts-filters.jpg';
    case 'Fluids':
      return '/images/parts-fluids.jpg';
    case 'Electrical':
    case 'Body & Lighting':
      return '/images/parts-electrical.jpg';
    default:
      return '/images/parts-engine.jpg';
  }
};

export const getJobStatusConfig = (status) => {
  switch (status) {
    case 'New':
      return { label: 'New', color: 'bg-status-info-soft text-status-info border-status-info-rule' };
    case 'Inspection':
      return { label: 'Inspection', color: 'bg-status-info-soft text-status-info border-status-info-rule' };
    case 'In Progress':
      return { label: 'In progress', color: 'bg-status-warn-soft text-status-warn border-status-warn-rule' };
    case 'Waiting for Parts':
      return { label: 'Waiting for parts', color: 'bg-status-bad-soft text-status-bad border-status-bad-rule' };
    case 'Ready for Delivery':
      return { label: 'Ready for delivery', color: 'bg-status-ok-soft text-status-ok border-status-ok-rule' };
    case 'Completed':
      return { label: 'Completed', color: 'bg-status-ok-soft text-status-ok border-status-ok-rule' };
    case 'Cancelled':
      return { label: 'Cancelled', color: 'bg-paper-3 text-ink-muted border-rule' };
    default:
      return { label: status || 'Unknown', color: 'bg-paper-3 text-ink-muted border-rule' };
  }
};

export const getPRStatusConfig = (status) => {
  switch (status) {
    case 'Draft':
      return { label: 'Draft', color: 'bg-paper-3 text-ink-2 border-rule' };
    case 'Pending Approval':
      return { label: 'Pending approval', color: 'bg-status-warn-soft text-status-warn border-status-warn-rule' };
    case 'Approved':
      return { label: 'Approved', color: 'bg-status-info-soft text-status-info border-status-info-rule' };
    case 'Ordered':
      return { label: 'Ordered', color: 'bg-status-info-soft text-status-info border-status-info-rule' };
    case 'Partially Received':
      return { label: 'Partially received', color: 'bg-status-warn-soft text-status-warn border-status-warn-rule' };
    case 'Received':
      return { label: 'Received', color: 'bg-status-ok-soft text-status-ok border-status-ok-rule' };
    case 'Rejected':
      return { label: 'Rejected', color: 'bg-status-bad-soft text-status-bad border-status-bad-rule' };
    case 'Cancelled':
      return { label: 'Cancelled', color: 'bg-paper-3 text-ink-muted border-rule' };
    default:
      return { label: status || 'Unknown', color: 'bg-paper-3 text-ink-muted border-rule' };
  }
};

export const getStockStatusConfig = (part) => {
  const available = (part.totalQuantity || 0) - (part.reservedQuantity || 0);
  if (available <= 0) {
    return {
      label: 'Out of stock',
      color: 'bg-status-bad-soft text-status-bad border-status-bad-rule',
      type: 'OUT_OF_STOCK',
    };
  }
  if (available <= (part.minimumStockLevel || 5)) {
    return {
      label: 'Low stock',
      color: 'bg-status-warn-soft text-status-warn border-status-warn-rule',
      type: 'LOW_STOCK',
    };
  }
  return {
    label: 'In stock',
    color: 'bg-status-ok-soft text-status-ok border-status-ok-rule',
    type: 'IN_STOCK',
  };
};

export const getPriorityBadgeConfig = (priority) => {
  switch (priority) {
    case 'Urgent':
      return { label: 'Urgent', color: 'bg-status-bad-soft text-status-bad border-status-bad-rule' };
    case 'High':
      return { label: 'High', color: 'bg-accent-soft text-accent border-accent-rule' };
    case 'Medium':
      return { label: 'Medium', color: 'bg-status-info-soft text-status-info border-status-info-rule' };
    case 'Low':
      return { label: 'Low', color: 'bg-paper-3 text-ink-muted border-rule' };
    default:
      return { label: priority, color: 'bg-paper-3 text-ink-muted border-rule' };
  }
};
