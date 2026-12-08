package com.example.hrmspayroll.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "hrmsDatabase")
public interface AttendanceClient {

    @GetMapping("/v1/user/attendance/employee/{empId}/monthly")
    AttendanceResponse getMonthlyAttendance(
            @PathVariable("empId") Long empId,
            @RequestParam("month") int month,
            @RequestParam("year") int year
    );
}
