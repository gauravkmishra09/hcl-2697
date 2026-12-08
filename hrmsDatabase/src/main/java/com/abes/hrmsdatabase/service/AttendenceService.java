package com.abes.hrmsdatabase.service;

import com.abes.hrmsdatabase.dto.MonthlyAttendanceResponse;
import com.abes.hrmsdatabase.model.Attendance;
import com.abes.hrmsdatabase.model.Employee;
import com.abes.hrmsdatabase.repository.AttendenceRepository;
import com.abes.hrmsdatabase.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

@Service
public class AttendenceService {

    @Autowired
    private AttendenceRepository attendenceRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    public String markAttendence(Attendance attendance) {
        if (attendance == null || attendance.getEmployee() == null) {
            return "Employee details are required";
        }

        long empId = attendance.getEmployee().getEmp_id();
        Optional<Employee> empOpt = employeeRepository.findById(empId);
        if (empOpt.isEmpty()) {
            return "Employee not found with id: " + empId;
        }

        Employee employee = empOpt.get();
        attendance.setEmployee(employee);

        if (attendance.getAttendancedate() == null) {
            attendance.setAttendancedate(LocalDate.now());
        }

        if (attendance.getInTime() == null) {
            attendance.setInTime(LocalDateTime.now());
        }

        if (attendenceRepository.existsByEmployeeAndAttendancedate(employee, attendance.getAttendancedate())) {
            return "Attendance already marked for today";
        }

        attendenceRepository.save(attendance);
        return "Attendance marked successfully";
    }

    public List<Attendance> getAllAttendence() {
        return attendenceRepository.findAll();
    }

    public Optional<Attendance> getById(Long id) {
        return attendenceRepository.findById(id);
    }

    public List<Attendance> getByEmployeeId(Long empId) {
        Optional<Employee> empOpt = employeeRepository.findById(empId);
        if (empOpt.isPresent()) {
            return attendenceRepository.findByEmployee(empOpt.get());
        }
        return List.of();
    }

    public MonthlyAttendanceResponse getMonthlyAttendance(long empId, int month, int year) {
        if (month < 1 || month > 12) {
            throw new IllegalArgumentException("Invalid month");
        }

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        Employee employee = employeeRepository.findById(empId)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + empId));

        long presentDays = attendenceRepository.countPresentDays(empId, startDate, endDate);

        return new MonthlyAttendanceResponse(
                employee.getEmp_id(),
                employee.getEmp_name(),
                employee.getDesignation(),
                month,
                year,
                Math.toIntExact(presentDays)
        );
    }
}
