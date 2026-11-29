package com.employee.management.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.employee.management.dto.EmployeeDTO;
import com.employee.management.service.EmployeeService;

@RestController
@RequestMapping("/api/v1/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // Add Employee
    @PostMapping
    public ResponseEntity<EmployeeDTO> addEmployee(
            @Valid @RequestBody EmployeeDTO employeeDTO) {

        EmployeeDTO savedEmployee =
                employeeService.addEmployee(employeeDTO);

        return new ResponseEntity<>(savedEmployee, HttpStatus.CREATED);
    }

    // Display All Employees
    @GetMapping
    public ResponseEntity<List<EmployeeDTO>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllEmployees());
    }

    // Get Employee By ID
    @GetMapping("/{empNo}")
    public ResponseEntity<EmployeeDTO> getEmployeeById(
            @PathVariable Long empNo) {

        return ResponseEntity.ok(
                employeeService.getEmployeeById(empNo));
    }

    // Update Employee
    @PutMapping("/{empNo}")
    public ResponseEntity<EmployeeDTO> updateEmployee(
            @PathVariable Long empNo,
            @Valid @RequestBody EmployeeDTO employeeDTO) {

        return ResponseEntity.ok(
                employeeService.updateEmployee(empNo, employeeDTO));
    }

    // Delete Employee
    @DeleteMapping("/{empNo}")
    public ResponseEntity<Void> deleteEmployee(
            @PathVariable Long empNo) {

        employeeService.deleteEmployee(empNo);
        return ResponseEntity.noContent().build();
    }

    // Search By Name Prefix
    @GetMapping("/reports/prefix")
    public ResponseEntity<List<EmployeeDTO>> getEmployeesByPrefix(
            @RequestParam String letter) {

        return ResponseEntity.ok(
                employeeService.getEmployeesByPrefix(letter));
    }

    // Search By Experience
    @GetMapping("/reports/experience")
    public ResponseEntity<List<EmployeeDTO>> getEmployeesByExperience(
            @RequestParam int years) {

        return ResponseEntity.ok(
                employeeService.getEmployeesByExperience(years));
    }

    // Search By Minimum Salary
    @GetMapping("/reports/salary")
    public ResponseEntity<List<EmployeeDTO>> getEmployeesBySalary(
            @RequestParam BigDecimal minSalary) {

        return ResponseEntity.ok(
                employeeService.getEmployeesByMinimumSalary(minSalary));
    }
}