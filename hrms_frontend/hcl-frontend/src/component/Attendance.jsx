import React, { useState, useEffect } from 'react';
import {
  markAttendance,
  getAllAttendance,
  getAttendanceByEmployee,
  getMonthlyAttendance,
  getAllEmployees,
} from '../services/api';

function Attendance({ user }) {
  const defaultEmpId = user?.emp_id || '';
  const today = new Date().toISOString().split('T')[0];
  const nowDate = new Date();

  const [employees, setEmployees] = useState([]);
  const [selectedEmpId, setSelectedEmpId] = useState(String(defaultEmpId));
  const [attendanceDate, setAttendanceDate] = useState(today);
  const [inTime, setInTime] = useState(`${today}T09:30`);
  const [outTime, setOutTime] = useState(`${today}T18:30`);
  const [comment, setComment] = useState('Present');

  const [month, setMonth] = useState(nowDate.getMonth() + 1);
  const [year, setYear] = useState(nowDate.getFullYear());
  const [monthlySummary, setMonthlySummary] = useState(null);

  const [filterMode, setFilterMode] = useState('all');
  const [attendanceList, setAttendanceList] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    if (selectedEmpId) {
      fetchMonthlySummary(selectedEmpId, month, year);
    }
  }, [selectedEmpId, month, year]);

  useEffect(() => {
    fetchAttendanceLogs();
  }, [filterMode, selectedEmpId]);

  async function loadInitial() {
    try {
      const empData = await getAllEmployees();
      if (Array.isArray(empData)) setEmployees(empData);
    } catch {
      // ignore if empty
    }
    fetchAttendanceLogs();
  }

  async function fetchAttendanceLogs() {
    try {
      const data =
        filterMode === 'mine' && selectedEmpId
          ? await getAttendanceByEmployee(selectedEmpId)
          : await getAllAttendance();
      setAttendanceList(Array.isArray(data) ? data.slice().reverse() : []);
    } catch {
      setAttendanceList([]);
    }
  }

  async function fetchMonthlySummary(empId, m, y) {
    try {
      const summary = await getMonthlyAttendance(empId, m, y);
      setMonthlySummary(summary);
    } catch {
      setMonthlySummary(null);
    }
  }

  async function handleMarkAttendance(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (!selectedEmpId) {
      setFeedback({ type: 'danger', text: 'Please select or enter an Employee ID.' });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        employee: { emp_id: Number(selectedEmpId) },
        attendancedate: attendanceDate,
        inTime: inTime ? `${inTime}:00` : null,
        outTime: outTime ? `${outTime}:00` : null,
        comment: comment || 'Present',
      };

      const resultText = await markAttendance(payload);
      const isOk =
        typeof resultText === 'string' &&
        resultText.toLowerCase().includes('success');

      setFeedback({
        type: isOk ? 'success' : 'warning',
        text: typeof resultText === 'string' ? resultText : 'Attendance updated.',
      });

      if (isOk) {
        fetchAttendanceLogs();
        fetchMonthlySummary(selectedEmpId, month, year);
      }
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Attendance Management</h2>
          <p className="text-muted small mb-0">
            Mark daily attendance & check monthly summary via Gateway
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select"
            style={{ width: 200 }}
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
          >
            {employees.length === 0 && defaultEmpId && (
              <option value={defaultEmpId}>Employee #{defaultEmpId}</option>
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

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="hrms-card mb-4">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">Mark Daily Attendance</h5>
            </div>
            <div className="hrms-card-body">
              <form onSubmit={handleMarkAttendance} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label">Employee ID</label>
                  <input
                    type="number"
                    className="form-control"
                    value={selectedEmpId}
                    onChange={(e) => setSelectedEmpId(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    required
                  />
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label">In Time</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={inTime}
                      onChange={(e) => setInTime(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Out Time</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={outTime}
                      onChange={(e) => setOutTime(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Status / Comment</label>
                  <select
                    className="form-select"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  >
                    <option value="Present">Present</option>
                    <option value="Work From Home">Work From Home</option>
                    <option value="Half Day">Half Day</option>
                    <option value="On Duty">On Duty</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Mark Attendance'}
                </button>
              </form>
            </div>
          </div>

          <div className="hrms-card">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">Monthly Summary</h5>
            </div>
            <div className="hrms-card-body">
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label">Month</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    className="form-control"
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label">Year</label>
                  <input
                    type="number"
                    min="2020"
                    max="2035"
                    className="form-control"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                  />
                </div>
              </div>

              {monthlySummary ? (
                <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-semibold">{monthlySummary.empName}</div>
                    <small className="text-muted">
                      {monthlySummary.designation || 'Employee'} • {month}/{year}
                    </small>
                  </div>
                  <div className="text-end">
                    <div className="fs-4 fw-bold text-success lh-1">
                      {monthlySummary.presentDays}
                    </div>
                    <small className="text-muted">Present Days</small>
                  </div>
                </div>
              ) : (
                <p className="text-muted small mb-0">
                  No monthly summary found for Employee #{selectedEmpId}.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="hrms-card">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">
                Attendance Records ({attendanceList.length})
              </h5>
              <div className="btn-group btn-group-sm">
                <button
                  type="button"
                  className={`btn ${filterMode === 'all' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setFilterMode('all')}
                >
                  All Employees
                </button>
                <button
                  type="button"
                  className={`btn ${filterMode === 'mine' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setFilterMode('mine')}
                >
                  Selected (#{selectedEmpId})
                </button>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table hrms-table mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>In Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No attendance records found.
                      </td>
                    </tr>
                  ) : (
                    attendanceList.map((record) => (
                      <tr key={record.attendanceId}>
                        <td className="text-muted">#{record.attendanceId}</td>
                        <td className="fw-semibold">
                          {record.employee?.emp_name || `EMP #${record.employee?.emp_id}`}
                        </td>
                        <td>{record.attendancedate}</td>
                        <td className="text-muted small">
                          {record.inTime
                            ? record.inTime.replace('T', ' ').slice(0, 16)
                            : '-'}
                        </td>
                        <td>
                          <span className="hrms-pill hrms-pill-green">
                            {record.comment || 'Present'}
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
      </div>
    </div>
  );
}

export default Attendance;
