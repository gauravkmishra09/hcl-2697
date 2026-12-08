import React, { useEffect, useState } from 'react';
import {
  getAllEmployees,
  getSalaryStructure,
  addSalaryStructure,
  calculateSalaryFromAttendance,
  calculateSalaryManual,
  getPayrollHistory,
} from '../services/api';

function Payroll({ user }) {
  const defaultEmpId = String(user?.emp_id || 101);
  const now = new Date();

  const [employees, setEmployees] = useState([]);
  const [selectedEmpId, setSelectedEmpId] = useState(defaultEmpId);

  const [structure, setStructure] = useState(null);
  const [structureForm, setStructureForm] = useState({
    basicSalary: 30000,
    hra: 10000,
    otherAllowance: 5000,
    pf: 1800,
    esi: 500,
  });

  const [calcMode, setCalcMode] = useState('auto');
  const [calcForm, setCalcForm] = useState({
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    totalWorkingDays: 30,
    presentDays: 26,
  });

  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAllEmployees()
      .then((list) => Array.isArray(list) && setEmployees(list))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedEmpId) {
      loadEmployeePayroll(selectedEmpId);
    }
  }, [selectedEmpId]);

  async function loadEmployeePayroll(empId) {
    setFeedback({ type: '', text: '' });
    try {
      const struct = await getSalaryStructure(empId);
      setStructure(struct);
    } catch {
      setStructure(null);
    }

    try {
      const hist = await getPayrollHistory(empId);
      setHistory(Array.isArray(hist) ? hist.slice().reverse() : []);
    } catch {
      setHistory([]);
    }
  }

  async function handleSaveStructure(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setLoading(true);
    try {
      const saved = await addSalaryStructure({
        employeeId: Number(selectedEmpId),
        basicSalary: Number(structureForm.basicSalary),
        hra: Number(structureForm.hra),
        otherAllowance: Number(structureForm.otherAllowance),
        pf: Number(structureForm.pf),
        esi: Number(structureForm.esi),
      });
      setStructure(saved);
      setFeedback({
        type: 'success',
        text: `Salary structure saved for Employee #${selectedEmpId}!`,
      });
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleCalculatePayroll(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setLoading(true);
    try {
      if (calcMode === 'auto') {
        await calculateSalaryFromAttendance({
          empId: Number(selectedEmpId),
          month: Number(calcForm.month),
          year: Number(calcForm.year),
          totalWorkingDays: Number(calcForm.totalWorkingDays),
        });
      } else {
        await calculateSalaryManual({
          employeeId: Number(selectedEmpId),
          month: Number(calcForm.month),
          year: Number(calcForm.year),
          totalWorkingDays: Number(calcForm.totalWorkingDays),
          presentDays: Number(calcForm.presentDays),
        });
      }
      setFeedback({
        type: 'success',
        text: 'Payroll calculated & saved successfully!',
      });
      loadEmployeePayroll(selectedEmpId);
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  const formatINR = (val) =>
    `₹${Number(val || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Payroll & Payslips</h2>
          <p className="text-muted small mb-0">
            Powered by <code>payroll-service</code> + OpenFeign Attendance sync
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <label className="form-label mb-0 text-nowrap">Employee:</label>
          <select
            className="form-select"
            style={{ width: 220 }}
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
          >
            {employees.length === 0 && (
              <option value={selectedEmpId}>Employee #{selectedEmpId}</option>
            )}
            {employees.map((emp) => (
              <option key={emp.emp_id} value={emp.emp_id}>
                #{emp.emp_id} — {emp.emp_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} py-2 small`} role="alert">
          {feedback.text}
        </div>
      )}

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="hrms-card h-100">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">
                Salary Structure (#{selectedEmpId})
              </h5>
              {structure && (
                <span className="hrms-pill hrms-pill-green">Configured</span>
              )}
            </div>
            <div className="hrms-card-body">
              {structure ? (
                <div className="row g-3">
                  <div className="col-6">
                    <div className="p-3 rounded-3 bg-light border">
                      <small className="text-muted d-block">Basic Salary</small>
                      <strong className="fs-5">{formatINR(structure.basicSalary)}</strong>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 rounded-3 bg-light border">
                      <small className="text-muted d-block">HRA</small>
                      <strong className="fs-5">{formatINR(structure.hra)}</strong>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-3 rounded-3 bg-light border">
                      <small className="text-muted d-block">Allowance</small>
                      <strong>{formatINR(structure.otherAllowance)}</strong>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-3 rounded-3 bg-light border">
                      <small className="text-muted d-block">PF</small>
                      <strong className="text-danger">-{formatINR(structure.pf)}</strong>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-3 rounded-3 bg-light border">
                      <small className="text-muted d-block">ESI</small>
                      <strong className="text-danger">-{formatINR(structure.esi)}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveStructure} className="row g-3">
                  <div className="col-12">
                    <small className="text-muted">
                      No salary structure found for #{selectedEmpId}. Create one below:
                    </small>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Basic Salary</label>
                    <input
                      type="number"
                      className="form-control"
                      value={structureForm.basicSalary}
                      onChange={(e) =>
                        setStructureForm({ ...structureForm, basicSalary: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">HRA</label>
                    <input
                      type="number"
                      className="form-control"
                      value={structureForm.hra}
                      onChange={(e) =>
                        setStructureForm({ ...structureForm, hra: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Other Allowance</label>
                    <input
                      type="number"
                      className="form-control"
                      value={structureForm.otherAllowance}
                      onChange={(e) =>
                        setStructureForm({
                          ...structureForm,
                          otherAllowance: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">PF</label>
                    <input
                      type="number"
                      className="form-control"
                      value={structureForm.pf}
                      onChange={(e) =>
                        setStructureForm({ ...structureForm, pf: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">ESI</label>
                    <input
                      type="number"
                      className="form-control"
                      value={structureForm.esi}
                      onChange={(e) =>
                        setStructureForm({ ...structureForm, esi: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-primary w-100 py-2"
                      disabled={loading}
                    >
                      Save Salary Structure
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="hrms-card h-100">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">Calculate Monthly Salary</h5>
              <div className="btn-group btn-group-sm">
                <button
                  type="button"
                  className={`btn ${calcMode === 'auto' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setCalcMode('auto')}
                >
                  Auto (Feign)
                </button>
                <button
                  type="button"
                  className={`btn ${calcMode === 'manual' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setCalcMode('manual')}
                >
                  Manual
                </button>
              </div>
            </div>
            <div className="hrms-card-body">
              <form onSubmit={handleCalculatePayroll} className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Month (1-12)</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    className="form-control"
                    value={calcForm.month}
                    onChange={(e) =>
                      setCalcForm({ ...calcForm, month: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Year</label>
                  <input
                    type="number"
                    min="2000"
                    className="form-control"
                    value={calcForm.year}
                    onChange={(e) =>
                      setCalcForm({ ...calcForm, year: e.target.value })
                    }
                    required
                  />
                </div>
                <div className={calcMode === 'manual' ? 'col-md-6' : 'col-12'}>
                  <label className="form-label">Total Working Days</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    className="form-control"
                    value={calcForm.totalWorkingDays}
                    onChange={(e) =>
                      setCalcForm({ ...calcForm, totalWorkingDays: e.target.value })
                    }
                    required
                  />
                </div>
                {calcMode === 'manual' && (
                  <div className="col-md-6">
                    <label className="form-label">Present Days</label>
                    <input
                      type="number"
                      min="0"
                      max="31"
                      className="form-control"
                      value={calcForm.presentDays}
                      onChange={(e) =>
                        setCalcForm({ ...calcForm, presentDays: e.target.value })
                      }
                      required
                    />
                  </div>
                )}
                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-primary w-100 py-2"
                    disabled={loading || !structure}
                  >
                    {calcMode === 'auto'
                      ? 'Auto-Calculate from Attendance (Feign)'
                      : 'Calculate Salary Manually'}
                  </button>
                  {!structure && (
                    <small className="text-muted d-block mt-2">
                      Configure salary structure on the left before calculating payroll.
                    </small>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="hrms-card">
        <div className="hrms-card-header">
          <h5 className="fw-bold mb-0">Payroll History / Payslips (#{selectedEmpId})</h5>
          <span className="hrms-pill hrms-pill-blue">{history.length} Records</span>
        </div>
        <div className="table-responsive">
          <table className="table hrms-table mb-0">
            <thead>
              <tr>
                <th>Period</th>
                <th>Working / Present / Absent</th>
                <th>Gross Salary</th>
                <th>Absent Deduction</th>
                <th>PF + ESI</th>
                <th>Net Salary</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No payroll records calculated yet for Employee #{selectedEmpId}.
                  </td>
                </tr>
              ) : (
                history.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold">
                      {p.month}/{p.year}
                    </td>
                    <td>
                      <span className="text-dark">{p.totalWorkingDays}</span> /{' '}
                      <span className="text-success fw-semibold">{p.presentDays}</span> /{' '}
                      <span className="text-danger">{p.absentDays}</span>
                    </td>
                    <td>{formatINR(p.grossSalary)}</td>
                    <td className="text-danger">-{formatINR(p.absentDeduction)}</td>
                    <td className="text-danger">
                      -{formatINR(Number(p.pf || 0) + Number(p.esi || 0))}
                    </td>
                    <td>
                      <span className="hrms-pill hrms-pill-green fs-6">
                        {formatINR(p.netSalary)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Payroll;
