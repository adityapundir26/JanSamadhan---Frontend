export const CATEGORIES = ['Road', 'Garbage', 'Streetlight', 'Water Leakage', 'Drainage', 'Other'];
export const STATUSES = ['Pending', 'Assigned', 'In Progress', 'Resolved'];

// Controlled inputs: values and setters are passed down as props
export default function ComplaintFilters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  return (
    <div className="row g-2 mb-3">
      <div className="col-12 col-md-5">
        <input className="form-control" placeholder="Search by title or location" value={filters.search} onChange={set('search')} />
      </div>
      <div className="col-6 col-md-3">
        <select className="form-select" value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="col-6 col-md-3">
        <select className="form-select" value={filters.status} onChange={set('status')}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}
