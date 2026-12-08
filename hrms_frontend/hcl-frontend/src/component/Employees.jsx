import React, { useEffect, useState } from 'react';
import {
  getAllEmployees,
  addEmployee,
  deleteEmployeeById,
} from '../services/api';

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    emp_id: '',
    emp_name: '',
    email: '',
    designation: '',
    stack: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function fetchEmployees() {
    setLoading(true);
    try {
      const data = await getAllEmployees();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleAddEmployee(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSubmitting(true);

    try {
      const msg = await addEmployee({
        ...form,
        emp_id: Number(form.emp_id),
      });
      setFeedback({
        type: 'success',
        text: typeof msg === 'string' ? msg : 'Employee added successfully!',
      });
      setForm({
        emp_id: '',
        emp_name: '',
        email: '',
        designation: '',
        stack: '',
        password: '',
      });
      fetchEmployees();
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(empId) {
    if (!window.confirm(`Delete employee #${empId}?`)) return;
    setFeedback({ type: '', text: '' });
    try {
      await deleteEmployeeById(empId);
      setFeedback({ type: 'success', text: `Employee #${empId} deleted.` });
      fetchEmployees();
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    }
  }

  const filtered = employees.filter((emp) => {
    const q = search.toLowerCase();
    return (
      String(emp.emp_id).includes(q) ||
      (emp.emp_name || '').toLowerCase().includes(q) ||
      (emp.designation || '').toLowerCase().includes(q) ||
      (emp.stack || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Employee Directory</h2>
          <p className="text-muted small mb-0">
            Manage employees via <code>/v1/user/*</code> through API Gateway
          </p>
        </div>
        <input
          type="text"
          className="form-control"
          style={{ maxWidth: 280 }}
          placeholder="Search by ID, name, role, stack..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} py-2 small`} role="alert">
          {feedback.text}
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="hrms-card">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">Add New Employee</h5>
            </div>
            <div className="hrms-card-body">
              <form onSubmit={handleAddEmployee} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label">Employee ID</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 103"
                    value={form.emp_id}
                    onChange={(e) => setForm({ ...form, emp_id: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Aman Verma"
                    value={form.emp_name}
                    onChange={(e) => setForm({ ...form, emp_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="aman@company.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Designation</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Software Developer"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Tech Stack</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Java, Spring Boot"
                    value={form.stack}
                    onChange={(e) => setForm({ ...form, stack: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : 'Add Employee'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="hrms-card">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">
                All Employees ({filtered.length})
              </h5>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={fetchEmployees}
              >
                Refresh
              </button>
            </div>
            <div className="table-responsive">
              <table className="table hrms-table mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Designation</th>
                    <th>Stack</th>
                    <th>Email</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">
                        Loading employees...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">
                        No employees found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((emp) => (
                      <tr key={emp.emp_id}>
                        <td>
                          <span className="hrms-pill hrms-pill-blue">
                            #{emp.emp_id}
                          </span>
                        </td>
                        <td className="fw-semibold">{emp.emp_name}</td>
                        <td>{emp.designation || '-'}</td>
                        <td>
                          <span className="hrms-pill hrms-pill-amber">
                            {emp.stack || '-'}
                          </span>
                        </td>
                        <td className="text-muted small">{emp.email || '-'}</td>
                        <td className="text-end">
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(emp.emp_id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Employees;
