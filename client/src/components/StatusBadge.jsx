const labels = {
  open: 'Open',
  investigating: 'Investigating',
  resolved: 'Resolved',
  'in-progress': 'In progress',
  succeeded: 'Succeeded',
  failed: 'Failed',
  'rolled-back': 'Rolled back',
  P0: 'P0 · Critical',
  P1: 'P1 · High',
  P2: 'P2 · Medium',
  P3: 'P3 · Low',
};

export default function StatusBadge({ value, type = 'status' }) {
  const safeValue = value || 'unknown';
  return <span className={`badge badge-${type} badge-${safeValue.replace(/[^a-z0-9-]/gi, '').toLowerCase()}`}>
    <span className="badge-dot" />{labels[safeValue] || safeValue}
  </span>;
}
