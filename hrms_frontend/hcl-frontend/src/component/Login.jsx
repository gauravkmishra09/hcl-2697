import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginEmployee } from '../services/api';

function Login({ onLoginSuccess }) {
  const [empid, setEmpid] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const result = await loginEmployee(empid, password);
      const text = typeof result === 'string' ? result : JSON.stringify(result);

      if (text.toLowerCase().includes('success')) {
        const userData = { emp_id: Number(empid) };
        if (onLoginSuccess) {
          onLoginSuccess(userData);
        } else {
          localStorage.setItem('user', JSON.stringify(userData));
        }
        navigate('/dashboard');
      } else {
        setErrorMsg(text || 'Invalid Employee ID or Password.');
      }
    } catch (err) {
      setErrorMsg(
        err.message || 'Could not reach API Gateway (8080). Ensure microservices are running.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="hrms-card auth-card">
        <div className="hrms-card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <span className="hrms-brand-badge mb-3" style={{ width: 44, height: 44, fontSize: '1.1rem' }}>
              HR
            </span>
            <h3 className="fw-bold mb-1">Welcome back</h3>
            <p className="text-muted small mb-0">
              Sign in with your Employee ID to access Attendance & Payroll
            </p>
          </div>

          {errorMsg && (
            <div className="alert alert-danger py-2 small" role="alert">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label htmlFor="inputEmpId" className="form-label">
                Employee ID
              </label>
              <input
                type="number"
                className="form-control"
                id="inputEmpId"
                placeholder="e.g. 101"
                value={empid}
                onChange={(e) => setEmpid(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="inputPassword" className="form-label">
                Password
              </label>
              <input
                type="password"
                className="form-control"
                id="inputPassword"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <small className="text-muted">
              New employee?{' '}
              <Link to="/registeration" className="fw-semibold text-decoration-none">
                Create an account
              </Link>
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
