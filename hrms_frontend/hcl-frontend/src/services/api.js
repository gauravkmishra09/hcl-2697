const parseResponse = async (res) => {
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const errMsg =
      (data && (data.message || data.error)) ||
      (typeof data === 'string' && data) ||
      `Request failed with status ${res.status}`;
    throw new Error(errMsg);
  }
  return data;
};

// ---------------- EMPLOYEE APIs (via Gateway 8080 -> hrmsDatabase 8081) ----------------

export const loginEmployee = async (empid, password) => {
  const res = await fetch(
    `/v1/user/login?empid=${encodeURIComponent(empid)}&password=${encodeURIComponent(password)}`,
    { method: 'POST' }
  );
  return parseResponse(res);
};

export const addEmployee = async (employee) => {
  const res = await fetch('/v1/user/addemp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(employee),
  });
  return parseResponse(res);
};

export const getAllEmployees = async () => {
  const res = await fetch('/v1/user/getall');
  return parseResponse(res);
};

export const getEmployeeById = async (empid) => {
  const res = await fetch(`/v1/user/getbyid/${empid}`);
  return parseResponse(res);
};

export const deleteEmployeeById = async (empid) => {
  const res = await fetch(`/v1/user/deletebyid/${empid}`, {
    method: 'DELETE',
  });
  return parseResponse(res);
};

// ---------------- ATTENDANCE APIs (via Gateway 8080 -> hrmsDatabase 8081) ----------------

export const markAttendance = async (payload) => {
  const res = await fetch('/v1/user/attendance/markattendance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
};

export const getAllAttendance = async () => {
  const res = await fetch('/v1/user/attendance/getall');
  return parseResponse(res);
};

export const getAttendanceByEmployee = async (empid) => {
  const res = await fetch(`/v1/user/attendance/getbyemp/${empid}`);
  return parseResponse(res);
};

export const getMonthlyAttendance = async (empId, month, year) => {
  const res = await fetch(
    `/v1/user/attendance/employee/${empId}/monthly?month=${month}&year=${year}`
  );
  return parseResponse(res);
};

// ---------------- PAYROLL APIs (via Gateway 8080 -> payroll-service 8082) ----------------

export const addSalaryStructure = async (structure) => {
  const res = await fetch('/api/payroll/structure', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(structure),
  });
  return parseResponse(res);
};

export const getSalaryStructure = async (employeeId) => {
  const res = await fetch(`/api/payroll/structure/${employeeId}`);
  return parseResponse(res);
};

export const calculateSalaryManual = async ({
  employeeId,
  month,
  year,
  totalWorkingDays,
  presentDays,
}) => {
  const params = new URLSearchParams({
    employeeId,
    month,
    year,
    totalWorkingDays,
    presentDays,
  });
  const res = await fetch(`/api/payroll/calculate?${params.toString()}`, {
    method: 'POST',
  });
  return parseResponse(res);
};

export const calculateSalaryFromAttendance = async ({
  empId,
  month,
  year,
  totalWorkingDays,
}) => {
  const params = new URLSearchParams({
    empId,
    month,
    year,
    totalWorkingDays,
  });
  const res = await fetch(`/api/payroll/calculate-from-attendance?${params.toString()}`, {
    method: 'POST',
  });
  return parseResponse(res);
};

export const getPayrollHistory = async (employeeId) => {
  const res = await fetch(`/api/payroll/history/${employeeId}`);
  return parseResponse(res);
};
