import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, fileUrl } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [c, setC] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    api(`/api/complaints/${id}`)
      .then(setC)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Spinner />;
  if (!c) return <div className="container py-4"><Alert message={error || 'Complaint not found'} /></div>;

  const onSaved = (updated, msg) => {
    setC(updated);
    setError('');
    setMessage(msg);
  };

  const isAssignedOfficer = user.role === 'officer' && c.assignedTo && c.assignedTo._id === user._id;
  const canUpdateStatus = (isAssignedOfficer || user.role === 'admin') && c.status !== 'Pending' && c.status !== 'Resolved';

  return (
    <div className="container py-4">
      <Link to="/dashboard" className="btn btn-outline-secondary btn-sm mb-3">&larr; Back</Link>
      <Alert message={error} />
      <Alert type="success" message={message} />

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm fade-in-up">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <h4>{c.title}</h4>
                <StatusBadge status={c.status} />
              </div>
              <p className="text-muted small mb-2">
                {c.category} &bull; {c.location} &bull; {new Date(c.createdAt).toLocaleString()}
              </p>
              <p>{c.description}</p>
              {c.image && <img src={fileUrl(c.image)} alt="Reported issue" className="complaint-img mb-3" />}
              <p className="small mb-1"><strong>Reported by:</strong> {c.citizen?.name}</p>
              <p className="small mb-1"><strong>Department:</strong> {c.department?.name || 'Not assigned yet'}</p>
              <p className="small mb-0"><strong>Officer:</strong> {c.assignedTo?.name || 'Not assigned yet'}</p>
            </div>
          </div>

          {/* Resolution proof shown only when available */}
          {(c.resolutionNote || c.resolutionImage) && (
            <div className="card shadow-sm mt-3 border-success fade-in-up">
              <div className="card-body">
                <h6 className="text-success">Resolution Update</h6>
                {c.resolutionNote && <p>{c.resolutionNote}</p>}
                {c.resolutionImage && <img src={fileUrl(c.resolutionImage)} alt="Resolution proof" className="complaint-img" />}
              </div>
            </div>
          )}
        </div>

        <div className="col-12 col-lg-5">
          {user.role === 'admin' && <AssignForm complaint={c} onSaved={onSaved} setError={setError} />}
          {canUpdateStatus && <StatusForm complaint={c} onSaved={onSaved} setError={setError} />}
          {user.role === 'citizen' && c.status === 'Resolved' && (
            c.rating
              ? <RatingView complaint={c} />
              : <FeedbackForm complaint={c} onSaved={onSaved} setError={setError} />
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Admin: assign to department/officer ---------- */
function AssignForm({ complaint, onSaved, setError }) {
  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [department, setDepartment] = useState(complaint.department?._id || '');
  const [officer, setOfficer] = useState(complaint.assignedTo?._id || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api('/api/admin/departments'), api('/api/admin/officers')])
      .then(([d, o]) => { setDepartments(d); setOfficers(o); })
      .catch((err) => setError(err.message));
  }, [setError]);

  const deptOfficers = officers.filter((o) => o.department?._id === department);

  const submit = async (e) => {
    e.preventDefault();
    if (!department) return setError('Please select a department');
    setSaving(true);
    try {
      const updated = await api(`/api/complaints/${complaint._id}/assign`, { method: 'PUT', body: { department, officer } });
      onSaved(updated, 'Complaint assigned successfully');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card shadow-sm mb-3 fade-in-up delay-1">
      <div className="card-body">
        <h6>Assign Complaint</h6>
        <form onSubmit={submit}>
          <select className="form-select mb-2" value={department} onChange={(e) => { setDepartment(e.target.value); setOfficer(''); }}>
            <option value="">Select department</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select className="form-select mb-2" value={officer} onChange={(e) => setOfficer(e.target.value)} disabled={!department}>
            <option value="">Select officer (optional)</option>
            {deptOfficers.map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
          </select>
          <button className="btn btn-js btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Assign'}</button>
        </form>
      </div>
    </div>
  );
}

/* ---------- Officer/Admin: update status with proof ---------- */
function StatusForm({ complaint, onSaved, setError }) {
  const [status, setStatus] = useState('In Progress');
  const [note, setNote] = useState('');
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (status === 'Resolved' && note.trim().length < 5) {
      return setError('Add a short resolution note before marking as Resolved');
    }
    const data = new FormData();
    data.append('status', status);
    data.append('resolutionNote', note.trim());
    if (image) data.append('image', image);
    setSaving(true);
    try {
      const updated = await api(`/api/complaints/${complaint._id}/status`, { method: 'PUT', body: data, isForm: true });
      onSaved(updated, `Status updated to ${updated.status}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card shadow-sm mb-3 fade-in-up delay-1">
      <div className="card-body">
        <h6>Update Status</h6>
        <form onSubmit={submit}>
          <select className="form-select mb-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>
          <textarea className="form-control mb-2" rows="3" placeholder="Progress / resolution note" value={note} onChange={(e) => setNote(e.target.value)} />
          <input type="file" accept="image/*" className="form-control mb-2" onChange={(e) => setImage(e.target.files[0] || null)} />
          <button className="btn btn-js btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Update'}</button>
        </form>
      </div>
    </div>
  );
}

/* ---------- Citizen: rate the resolution ---------- */
function FeedbackForm({ complaint, onSaved, setError }) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return setError('Please select a star rating');
    setSaving(true);
    try {
      const updated = await api(`/api/complaints/${complaint._id}/feedback`, { method: 'PUT', body: { rating, feedback } });
      onSaved(updated, 'Thank you for your feedback!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card shadow-sm fade-in-up delay-2">
      <div className="card-body">
        <h6>Rate the Resolution</h6>
        <form onSubmit={submit}>
          <div className="mb-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`star ${n <= rating ? 'on' : ''}`} onClick={() => setRating(n)}>&#9733;</span>
            ))}
          </div>
          <textarea className="form-control mb-2" rows="2" placeholder="Comments (optional)" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
          <button className="btn btn-js btn-sm" disabled={saving}>{saving ? 'Submitting...' : 'Submit Feedback'}</button>
        </form>
      </div>
    </div>
  );
}

function RatingView({ complaint }) {
  return (
    <div className="card shadow-sm fade-in-up">
      <div className="card-body">
        <h6>Your Feedback</h6>
        <div className="mb-1">
          {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`star ${n <= complaint.rating ? 'on' : ''}`} style={{ cursor: 'default' }}>&#9733;</span>)}
        </div>
        {complaint.feedback && <p className="mb-0 small">{complaint.feedback}</p>}
      </div>
    </div>
  );
}
