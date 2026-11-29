package com.employee.management.service;

import java.math.BigDecimal;
import java.util.List;

import com.employee.management.dto.EmployeeDTO;

public interface EmployeeService {

    // Add Employee
    EmployeeDTO addEmployee(EmployeeDTO employeeDTO);

    // Display All Employees
    List<EmployeeDTO> getAllEmployees();

    // Get Employee By ID
    EmployeeDTO getEmployeeById(Long empNo);

    // Update Employee
    EmployeeDTO updateEmployee(Long empNo, EmployeeDTO employeeDTO);

    // Delete Employee
    void deleteEmployee(Long empNo);

    // Search Employees By Name Prefix
    List<EmployeeDTO> getEmployeesByPrefix(String letter);

    // Search Employees By Experience
    List<EmployeeDTO> getEmployeesByExperience(int years);

    // Search Employees By Minimum Salary
    List<EmployeeDTO> getEmployeesByMinimumSalary(BigDecimal minSalary);
}