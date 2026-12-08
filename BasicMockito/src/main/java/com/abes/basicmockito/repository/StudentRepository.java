package com.abes.basicmockito.repository;
import com.abes.basicmockito.entity.Student;

import java.util.Optional;
public interface StudentRepository {
    Student save(Student student);
    Optional<Student> existByEmail(String email);
    boolean deleteById(Long id);

}
