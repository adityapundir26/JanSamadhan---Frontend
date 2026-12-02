const COLORS = {
  Pending: 'warning text-dark',
  Assigned: 'info text-dark',
  'In Progress': 'primary',
  Resolved: 'success',
};

export default function StatusBadge({ status }) {
  return <span className={`badge bg-${COLORS[status] || 'secondary'}`}>{status}</span>;
}
