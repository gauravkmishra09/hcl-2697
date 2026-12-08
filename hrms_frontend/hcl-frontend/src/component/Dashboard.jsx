import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getEmployeeById,
  getAllEmployees,
  getAllAttendance,
  getMonthlyAttendance,
  getPayrollHistory,
} from '../services/api';

function Dashboard({ user }) {
  const empId = user?.emp_id;
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalAttendance: 0,
    presentThisMonth: 0,
    latestNetSalary: null,
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!empId) return;
    loadDashboard();
  }, [empId]);

  async function loadDashboard() {
    setLoading(true);
    try {
      const [empRes, allEmpRes, allAttRes, monthlyRes, payrollRes] =
        await Promise.allSettled([
          getEmployeeById(empId),
          getAllEmployees(),
          getAllAttendance(),
          getMonthlyAttendance(empId, currentMonth, currentYear),
          getPayrollHistory(empId),
        ]);

      if (empRes.status === 'fulfilled') setProfile(empRes.value);

      const empList =
        allEmpRes.status === 'fulfilled' && Array.isArray(allEmpRes.value)
          ? allEmpRes.value
          : [];
      const attList =
        allAttRes.status === 'fulfilled' && Array.isArray(allAttRes.value)
          ? allAttRes.value
          : [];
      const presentDays =
        monthlyRes.status === 'fulfilled' && monthlyRes.value
          ? monthlyRes.value.presentDays
          : 0;
      const payrollList =
        payrollRes.status === 'fulfilled' && Array.isArray(payrollRes.value)
          ? payrollRes.value
          : [];

      const latestPayroll =
        payrollList.length > 0 ? payrollList[payrollList.length - 1] : null;

      setStats({
        totalEmployees: empList.length,
        totalAttendance: attList.length,
        presentThisMonth: presentDays,
        latestNetSalary: latestPayroll ? latestPayroll.netSalary : null,
      });

      setRecentLogs(attList.slice(-5).reverse());
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">
            {profile?.emp_name ? `Hello, ${profile.emp_name}` : `Employee #${empId}`}
          </h2>
          <p className="text-muted mb-0 small">
            {profile?.designation
              ? `${profile.designation} • ${profile.stack || 'HRMS'} • ${profile.email || ''}`
              : 'Welcome to your Day Mode HRMS & Payroll workspace'}
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/attendance" className="btn btn-primary px-3">
            Mark Attendance
          </Link>
          <Link to="/payroll" className="btn btn-outline-secondary px-3">
            View Payroll
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3">
          <div className="hrms-kpi-card">
            <div className="hrms-kpi-label">Total Employees</div>
            <div className="hrms-kpi-value">
              {loading ? '...' : stats.totalEmployees}
            </div>
            <small className="text-muted">Registered in HRMS</small>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="hrms-kpi-card">
            <div className="hrms-kpi-label">Present This Month</div>
            <div className="hrms-kpi-value text-success">
              {loading ? '...' : `${stats.presentThisMonth} days`}
            </div>
            <small className="text-muted">
              Month {currentMonth}/{currentYear}
            </small>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="hrms-kpi-card">
            <div className="hrms-kpi-label">Total Check-ins</div>
            <div className="hrms-kpi-value">
              {loading ? '...' : stats.totalAttendance}
            </div>
            <small className="text-muted">All attendance logs</small>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="hrms-kpi-card">
            <div className="hrms-kpi-label">Latest Net Salary</div>
            <div className="hrms-kpi-value text-primary">
              {loading
                ? '...'
                : stats.latestNetSalary !== null
                  ? `₹${Number(stats.latestNetSalary).toLocaleString('en-IN')}`
                  : 'N/A'}
            </div>
            <small className="text-muted">From Payroll Service</small>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="hrms-card h-100">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">Recent Attendance Activity</h5>
              <Link to="/attendance" className="btn btn-sm btn-outline-primary">
                View All
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table hrms-table mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLogs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-4">
                        No attendance logs yet.
                      </td>
                    </tr>
                  ) : (
                    recentLogs.map((log) => (
                      <tr key={log.attendanceId}>
                        <td className="text-muted">#{log.attendanceId}</td>
                        <td className="fw-semibold">
                          {log.employee?.emp_name || `EMP #${log.employee?.emp_id}`}
                        </td>
                        <td>{log.attendancedate}</td>
                        <td>
                          <span className="hrms-pill hrms-pill-green">
                            {log.comment || 'Present'}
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

        <div className="col-lg-5">
          <div className="hrms-card h-100">
            <div className="hrms-card-header">
              <h5 className="fw-bold mb-0">Quick Navigation</h5>
            </div>
            <div className="hrms-card-body d-flex flex-column gap-3">
              <Link
                to="/employees"
                className="p-3 rounded-3 border text-decoration-none d-flex justify-content-between align-items-center bg-light"
              >
                <div>
                  <div className="fw-semibold text-dark">Employee Directory</div>
                  <small className="text-muted">Add, view, or remove employees</small>
                </div>
                <span className="hrms-pill hrms-pill-blue">Open →</span>
              </Link>

              <Link
                to="/attendance"
                className="p-3 rounded-3 border text-decoration-none d-flex justify-content-between align-items-center bg-light"
              >
                <div>
                  <div className="fw-semibold text-dark">Daily Attendance & Monthly Stats</div>
                  <small className="text-muted">Mark check-ins & verify monthly days</small>
                </div>
                <span className="hrms-pill hrms-pill-green">Open →</span>
              </Link>

              <Link
                to="/payroll"
                className="p-3 rounded-3 border text-decoration-none d-flex justify-content-between align-items-center bg-light"
              >
                <div>
                  <div className="fw-semibold text-dark">Payroll & Payslips</div>
                  <small className="text-muted">Salary structure & Feign auto-calculation</small>
                </div>
                <span className="hrms-pill hrms-pill-amber">Open →</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
