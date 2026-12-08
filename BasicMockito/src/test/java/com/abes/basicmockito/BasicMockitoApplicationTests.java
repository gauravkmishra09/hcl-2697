package com.abes.basicmockito;

import com.abes.basicmockito.repository.StudentRepository;
import com.abes.basicmockito.service.StudentService;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class BasicMockitoApplicationTests {
    @Mock
    StudentRepository studentRepository;
    @InjectMocks
    StudentService studentService;

    @Test
    void contextLoads() {
    }

}
