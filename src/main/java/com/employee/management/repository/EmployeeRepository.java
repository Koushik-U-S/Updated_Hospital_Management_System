package com.employee.management.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.employee.management.entity.Employee;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    // Search employees by name starting with a letter
    List<Employee> findByEmpNameStartingWithIgnoreCase(String letter);

    // Find employees who joined before a particular date
    List<Employee> findByDojBefore(LocalDate cutoffDate);

    // Find employees whose salary is greater than or equal to given salary
    List<Employee> findByBsalaryGreaterThanEqual(BigDecimal salary);

}