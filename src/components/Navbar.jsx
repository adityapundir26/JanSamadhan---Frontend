import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // state controls the mobile menu (responsive)

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };
  const close = () => setOpen(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-js shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/" onClick={close}>JanSamadhan</Link>
        <button className="navbar-toggler" type="button" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li className="nav-item"><NavLink className="nav-link" to="/" onClick={close}>Home</NavLink></li>

            {user ? (
              <>
                <li className="nav-item"><NavLink className="nav-link" to="/dashboard" onClick={close}>Dashboard</NavLink></li>
                {user.role === 'citizen' && (
                  <li className="nav-item"><NavLink className="nav-link" to="/report" onClick={close}>Report Issue</NavLink></li>
                )}
                {user.role === 'admin' && (
                  <li className="nav-item"><NavLink className="nav-link" to="/manage" onClick={close}>Manage</NavLink></li>
                )}
                <li className="nav-item text-white-50 small px-lg-2">{user.name} ({user.role})</li>
                <li className="nav-item">
                  <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Logout</button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item"><NavLink className="nav-link" to="/login" onClick={close}>Login</NavLink></li>
                <li className="nav-item">
                  <Link className="btn btn-light btn-sm" to="/register" onClick={close}>Register</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
