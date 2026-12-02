import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import Alert from '../components/Alert.jsx';
import { CATEGORIES } from '../components/ComplaintFilters.jsx';

export default function ReportIssue() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '', location: '' });
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 5) e.title = 'Title must be at least 5 characters';
    if (form.description.trim().length < 15) e.description = 'Please describe the issue (min 15 characters)';
    if (!form.category) e.category = 'Select a category';
    if (!form.location.trim()) e.location = 'Location is required';
    if (image) {
      if (!/^image\/(jpeg|png|webp|jpg)$/.test(image.type)) e.image = 'Only JPG, PNG or WEBP images allowed';
      else if (image.size > 3 * 1024 * 1024) e.image = 'Image must be smaller than 3 MB';
    }
    return e;
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    const data = new FormData();
    Object.entries(form).forEach(([k, val]) => data.append(k, val.trim()));
    if (image) data.append('image', image);

    setSubmitting(true);
    setServerError('');
    try {
      const created = await api('/api/complaints', { method: 'POST', body: data, isForm: true });
      navigate(`/complaints/${created._id}`);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm fade-in-up">
            <div className="card-body p-4">
              <h4 className="mb-3">Report a Civic Issue</h4>
              <Alert message={serverError} />
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label">Title</label>
                  <input name="title" className={`form-control ${errors.title ? 'is-invalid' : ''}`} value={form.title} onChange={handleChange} placeholder="e.g. Large pothole near main market" />
                  <div className="invalid-feedback">{errors.title}</div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Category</label>
                    <select name="category" className={`form-select ${errors.category ? 'is-invalid' : ''}`} value={form.category} onChange={handleChange}>
                      <option value="">Select category</option>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                    <div className="invalid-feedback">{errors.category}</div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Location / Address</label>
                    <input name="location" className={`form-control ${errors.location ? 'is-invalid' : ''}`} value={form.location} onChange={handleChange} placeholder="Street, area, landmark" />
                    <div className="invalid-feedback">{errors.location}</div>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea name="description" rows="4" className={`form-control ${errors.description ? 'is-invalid' : ''}`} value={form.description} onChange={handleChange} />
                  <div className="invalid-feedback">{errors.description}</div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Photograph (optional)</label>
                  <input type="file" accept="image/*" className={`form-control ${errors.image ? 'is-invalid' : ''}`} onChange={(e) => setImage(e.target.files[0] || null)} />
                  <div className="invalid-feedback">{errors.image}</div>
                </div>
                {image && !errors.image && (
                  <img src={URL.createObjectURL(image)} alt="preview" className="complaint-img mb-3 fade-in" />
                )}
                <button className="btn btn-js" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Complaint'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
