
package com.abes.hrmsdatabase.repository;

import com.abes.hrmsdatabase.model.Attendance;
import com.abes.hrmsdatabase.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AttendenceRepository extends JpaRepository<Attendance, Long> {

    boolean existsByEmployeeAndAttendancedate(
            Employee employee,
            LocalDate attendancedate
    );

    List<Attendance> findByEmployee(Employee employee);

    @Query("""
            SELECT COUNT(DISTINCT a.attendancedate)
            FROM attendance a
            WHERE a.employee.emp_id = :empId
            AND a.attendancedate BETWEEN :startDate AND :endDate
            """)
    long countPresentDays(
            @Param("empId") long empId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
