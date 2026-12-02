import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import ComplaintCard from '../components/ComplaintCard.jsx';
import ComplaintFilters, { STATUSES } from '../components/ComplaintFilters.jsx';

const TITLES = {
  citizen: 'My Complaints',
  admin: 'All Complaints',
  officer: 'Complaints Assigned To Me',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', category: '', status: '' });

  // Hook: fetch complaints once when the dashboard loads
  useEffect(() => {
    api('/api/complaints')
      .then(setComplaints)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Summary counts (Total / Pending / Assigned / In Progress / Resolved)
  const counts = useMemo(() => {
    const c = { Total: complaints.length };
    STATUSES.forEach((s) => (c[s] = complaints.filter((x) => x.status === s).length));
    return c;
  }, [complaints]);

  const visible = useMemo(() => {
    const q = filters.search.toLowerCase();
    return complaints.filter(
      (c) =>
        (!filters.category || c.category === filters.category) &&
        (!filters.status || c.status === filters.status) &&
        (!q || c.title.toLowerCase().includes(q) || c.location.toLowerCase().includes(q))
    );
  }, [complaints, filters]);

  if (loading) return <Spinner text="Loading complaints..." />;

  const tiles = [
    ['Total', 'dark'], ['Pending', 'warning'], ['Assigned', 'info'], ['In Progress', 'primary'], ['Resolved', 'success'],
  ];

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 fade-in">
        <div>
          <h4 className="mb-0">{TITLES[user.role]}</h4>
          <small className="text-muted">Welcome, {user.name}</small>
        </div>
        {user.role === 'citizen' && <Link to="/report" className="btn btn-js">+ Report New Issue</Link>}
        {user.role === 'admin' && <Link to="/manage" className="btn btn-js">Manage Departments &amp; Officers</Link>}
      </div>

      <Alert message={error} />

      <div className="row g-3 mb-4">
        {tiles.map(([label, color], i) => (
          <div className="col-6 col-md" key={label}>
            <div className={`card text-center shadow-sm border-${color} hover-lift fade-in-up delay-${i % 3 + 1}`}>
              <div className="card-body py-3">
                <div className="fs-3 fw-bold">{counts[label]}</div>
                <small className="text-muted">{label}</small>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ComplaintFilters filters={filters} onChange={setFilters} />

      {visible.length === 0 ? (
        <div className="alert alert-secondary text-center">No complaints found.</div>
      ) : (
        <div className="row g-3">
          {visible.map((c) => (
            <div className="col-12 col-sm-6 col-lg-4" key={c._id}>
              <ComplaintCard complaint={c} showCitizen={user.role !== 'citizen'} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
