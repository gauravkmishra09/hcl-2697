package com.example.hrmspayroll;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
public class HrmspayrollApplication {

	public static void main(String[] args) {
		SpringApplication.run(HrmspayrollApplication.class, args);
	}

}
