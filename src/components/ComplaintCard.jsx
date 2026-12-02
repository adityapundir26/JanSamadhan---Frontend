import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { fileUrl } from '../api.js';

// Props: complaint object, showCitizen flag
export default function ComplaintCard({ complaint, showCitizen }) {
  const c = complaint;
  return (
    <div className="card h-100 shadow-sm hover-lift fade-in-up">
      {c.image && <img src={fileUrl(c.image)} className="card-img-top" alt={c.title} />}
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <span className="badge bg-secondary">{c.category}</span>
          <StatusBadge status={c.status} />
        </div>
        <h6 className="card-title">{c.title}</h6>
        <p className="card-text small text-muted mb-1">{c.location}</p>
        {showCitizen && c.citizen && <p className="small mb-1">By: {c.citizen.name}</p>}
        {c.department && <p className="small mb-1">Dept: {c.department.name}</p>}
        <small className="text-muted mt-auto mb-2">{new Date(c.createdAt).toLocaleDateString()}</small>
        <Link to={`/complaints/${c._id}`} className="btn btn-js btn-sm">View Details</Link>
      </div>
    </div>
  );
}
