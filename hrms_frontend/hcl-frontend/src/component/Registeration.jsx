import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addEmployee } from '../services/api';

function Registration() {
  const [empid, setEmpid] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('');
  const [techstack, setTechstack] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleRegister(e) {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    setLoading(true);

    try {
      const resText = await addEmployee({
        emp_id: Number(empid),
        emp_name: name,
        email,
        designation,
        stack: techstack,
        password,
      });

      setStatusMsg({
        type: 'success',
        text: `${typeof resText === 'string' ? resText : 'Employee registered!'} Redirecting to login...`,
      });
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setStatusMsg({
        type: 'danger',
        text: err.message || 'Failed to register employee.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="hrms-card auth-card-wide">
        <div className="hrms-card-body p-4 p-md-5">
          <div className="mb-4">
            <h3 className="fw-bold mb-1">Employee Registration</h3>
            <p className="text-muted small mb-0">
              Create an employee profile in HRMS Database via API Gateway
            </p>
          </div>

          {statusMsg.text && (
            <div className={`alert alert-${statusMsg.type} py-2 small`} role="alert">
              {statusMsg.text}
            </div>
          )}

          <form onSubmit={handleRegister}>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="inputEmpid" className="form-label">
                  Employee ID
                </label>
                <input
                  type="number"
                  id="inputEmpid"
                  value={empid}
                  onChange={(e) => setEmpid(e.target.value)}
                  className="form-control"
                  placeholder="e.g. 101"
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="inputName" className="form-label">
                  Full Name
                </label>
                <input
                  type="text"
                  id="inputName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-control"
                  placeholder="Rahul Sharma"
                  required
                />
              </div>

              <div className="col-12">
                <label htmlFor="inputEmail" className="form-label">
                  Work Email
                </label>
                <input
                  type="email"
                  id="inputEmail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control"
                  placeholder="rahul@company.com"
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="inputDesignation" className="form-label">
                  Designation
                </label>
                <input
                  type="text"
                  id="inputDesignation"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="form-control"
                  placeholder="Software Engineer"
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="inputStack" className="form-label">
                  Tech Stack
                </label>
                <input
                  type="text"
                  id="inputStack"
                  value={techstack}
                  onChange={(e) => setTechstack(e.target.value)}
                  className="form-control"
                  placeholder="Java, Spring Boot, React"
                  required
                />
              </div>

              <div className="col-12">
                <label htmlFor="inputPassword" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  id="inputPassword"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-control"
                  placeholder="Create a strong password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 mt-4"
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Register Employee'}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <small className="text-muted">
              Already registered?{' '}
              <Link to="/login" className="fw-semibold text-decoration-none">
                Sign in here
              </Link>
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Registration;
