import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const STEPS = [
  { t: 'Report', d: 'Citizen logs in and submits a complaint with photo and location.' },
  { t: 'Receive', d: 'Admin views the complaint on the dashboard.' },
  { t: 'Assign', d: 'Admin assigns it to the concerned department and officer.' },
  { t: 'Update', d: 'Officer updates the status and uploads resolution proof.' },
  { t: 'Track', d: 'Citizen tracks progress and rates the resolution.' },
];

const ROLES = [
  { r: 'Citizen', d: 'Register, report issues, upload images, track complaints' },
  { r: 'Admin', d: 'Manage officers, verify complaints, assign departments' },
  { r: 'Department Officer', d: 'View assigned complaints, update status, upload resolution proof' },
];

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="container py-4">
      <section className="hero p-4 p-md-5 text-center mb-5 fade-in-up">
        <h1 className="fw-bold">JanSamadhan</h1>
        <p className="lead mb-1">Smart Civic Issue Reporting &amp; Resolution System</p>
        <p className="mb-4">
          Report damaged roads, garbage, broken streetlights, water leakage and drainage problems online
          and track them until they are resolved.
        </p>
        {/* Conditional rendering based on login state */}
        {user ? (
          <Link to="/dashboard" className="btn btn-light btn-lg">Go to Dashboard</Link>
        ) : (
          <>
            <Link to="/register" className="btn btn-light btn-lg me-2 mb-2">Get Started</Link>
            <Link to="/login" className="btn btn-outline-light btn-lg mb-2">Login</Link>
          </>
        )}
      </section>

      <section className="mb-5">
        <h3 className="text-center mb-4">The Problem</h3>
        <div className="row justify-content-center">
          <div className="col-lg-9 fade-in-up delay-1">
            <p className="text-center text-muted">
              Citizens often have to visit government offices or make phone calls to report civic problems and
              never know whether their complaint was received or resolved. JanSamadhan gives them one online
              platform to report, track and give feedback, while officials get a clear dashboard to manage work.
            </p>
          </div>
        </div>
      </section>

      <section className="mb-5">
        <h3 className="text-center mb-4">How It Works</h3>
        <div className="row g-3">
          {STEPS.map((s, i) => (
            <div className="col-12 col-sm-6 col-lg" key={s.t}>
              <div className={`card h-100 text-center shadow-sm hover-lift fade-in-up delay-${i % 3 + 1}`}>
                <div className="card-body">
                  <div className="step-circle">{i + 1}</div>
                  <h6>{s.t}</h6>
                  <p className="small text-muted mb-0">{s.d}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-center mb-4">User Roles</h3>
        <div className="row g-3">
          {ROLES.map((x, i) => (
            <div className="col-12 col-md-4" key={x.r}>
              <div className={`card h-100 shadow-sm hover-lift fade-in-up delay-${i + 1}`}>
                <div className="card-body">
                  <h5 className="text-primary">{x.r}</h5>
                  <p className="mb-0">{x.d}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
