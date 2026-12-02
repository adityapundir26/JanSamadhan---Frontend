import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';

export default function ManageUsers() {
  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deptName, setDeptName] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' });

  const load = () =>
    Promise.all([api('/api/admin/departments'), api('/api/admin/officers')])
      .then(([d, o]) => { setDepartments(d); setOfficers(o); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const addDepartment = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!deptName.trim()) return setError('Enter a department name');
    try {
      await api('/api/admin/departments', { method: 'POST', body: { name: deptName } });
      setDeptName('');
      setSuccess('Department added');
      load();
    } catch (err) { setError(err.message); }
  };

  const addOfficer = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (form.name.trim().length < 3) return setError('Officer name must be at least 3 characters');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid officer email');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (!form.department) return setError('Select a department');
    try {
      await api('/api/admin/officers', { method: 'POST', body: form });
      setForm({ name: '', email: '', password: '', department: '' });
      setSuccess('Officer created');
      load();
    } catch (err) { setError(err.message); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (loading) return <Spinner />;

  return (
    <div className="container py-4">
      <h4 className="mb-3 fade-in">Manage Departments &amp; Officers</h4>
      <Alert message={error} />
      <Alert type="success" message={success} />

      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm mb-3 fade-in-up">
            <div className="card-body">
              <h6>Add Department</h6>
              <form onSubmit={addDepartment} className="d-flex gap-2">
                <input className="form-control" placeholder="Department name" value={deptName} onChange={(e) => setDeptName(e.target.value)} />
                <button className="btn btn-js">Add</button>
              </form>
              <ul className="list-group list-group-flush mt-3">
                {departments.map((d) => <li className="list-group-item" key={d._id}>{d.name}</li>)}
              </ul>
            </div>
          </div>

          <div className="card shadow-sm fade-in-up delay-1">
            <div className="card-body">
              <h6>Add Department Officer</h6>
              <form onSubmit={addOfficer}>
                <input className="form-control mb-2" placeholder="Full name" value={form.name} onChange={set('name')} />
                <input className="form-control mb-2" placeholder="Email" value={form.email} onChange={set('email')} />
                <input className="form-control mb-2" type="password" placeholder="Password" value={form.password} onChange={set('password')} />
                <select className="form-select mb-2" value={form.department} onChange={set('department')}>
                  <option value="">Select department</option>
                  {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
                <button className="btn btn-js">Create Officer</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="card shadow-sm fade-in-up delay-2">
            <div className="card-body">
              <h6>Officers</h6>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead><tr><th>Name</th><th>Email</th><th>Department</th></tr></thead>
                  <tbody>
                    {officers.length === 0 && <tr><td colSpan="3" className="text-center text-muted">No officers yet</td></tr>}
                    {officers.map((o) => (
                      <tr key={o._id}><td>{o.name}</td><td>{o.email}</td><td>{o.department?.name}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
