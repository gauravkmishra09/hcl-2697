import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    if (onLogout) onLogout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/employees', label: 'Employees' },
    { path: '/attendance', label: 'Attendance' },
    { path: '/payroll', label: 'Payroll' },
  ];

  return (
    <nav className="hrms-navbar py-2">
      <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3">
        <Link
          to={user ? '/dashboard' : '/login'}
          className="d-flex align-items-center gap-2 text-decoration-none"
        >
          <span className="hrms-brand-badge">HR</span>
          <div>
            <div className="fw-bold text-dark lh-1" style={{ fontSize: '1.02rem' }}>
              HRMS Suite
            </div>
            <small className="text-muted" style={{ fontSize: '0.72rem' }}>
              Gateway :8080 • Day Mode
            </small>
          </div>
        </Link>

        {user ? (
          <div className="d-flex flex-wrap align-items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`hrms-nav-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        ) : null}

        <div className="d-flex align-items-center gap-2">
          {!user ? (
            <>
              <Link
                className={`hrms-nav-link ${location.pathname === '/login' ? 'active' : ''}`}
                to="/login"
              >
                Login
              </Link>
              <Link
                className="btn btn-primary btn-sm px-3 py-2"
                to="/registeration"
              >
                Register Employee
              </Link>
            </>
          ) : (
            <>
              <span className="hrms-pill hrms-pill-blue">
                EMP #{user.emp_id}
              </span>
              <button
                className="btn btn-sm btn-outline-danger px-3"
                onClick={handleLogoutClick}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
