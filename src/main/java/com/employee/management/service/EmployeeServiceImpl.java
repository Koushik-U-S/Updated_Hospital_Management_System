package com.employee.management.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.employee.management.dto.EmployeeDTO;
import com.employee.management.entity.Employee;
import com.employee.management.repository.EmployeeRepository;

@Service
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeServiceImpl(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public EmployeeDTO addEmployee(EmployeeDTO dto) {
        Employee employee = convertToEntity(dto);
        return convertToDTO(employeeRepository.save(employee));
    }

    @Override
    public List<EmployeeDTO> getAllEmployees() {
        return employeeRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Override
    public EmployeeDTO getEmployeeById(Long empNo) {
        Employee employee = employeeRepository.findById(empNo)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"));

        return convertToDTO(employee);
    }

    @Override
    public EmployeeDTO updateEmployee(Long empNo, EmployeeDTO dto) {
        Employee employee = employeeRepository.findById(empNo)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"));

        employee.setEmpName(dto.getEmpName());
        employee.setDoj(dto.getDoj());
        employee.setGender(dto.getGender());
        employee.setBsalary(dto.getBsalary());

        return convertToDTO(employeeRepository.save(employee));
    }

    @Override
    public void deleteEmployee(Long empNo) {
        if (!employeeRepository.existsById(empNo)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Employee not found");
        }

        employeeRepository.deleteById(empNo);
    }

    @Override
    public List<EmployeeDTO> getEmployeesByPrefix(String letter) {
        if (letter == null || letter.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Letter cannot be empty");
        }

        return employeeRepository
                .findByEmpNameStartingWithIgnoreCase(letter.trim())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Override
    public List<EmployeeDTO> getEmployeesByExperience(int years) {
        if (years < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Years cannot be negative");
        }

        LocalDate cutoffDate = LocalDate.now().minusYears(years);

        return employeeRepository.findByDojBefore(cutoffDate)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Override
    public List<EmployeeDTO> getEmployeesByMinimumSalary(BigDecimal minSalary) {
        if (minSalary == null ||
                minSalary.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Salary must be greater than zero");
        }

        return employeeRepository
                .findByBsalaryGreaterThanEqual(minSalary)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    private Employee convertToEntity(EmployeeDTO dto) {
        Employee employee = new Employee();

        employee.setEmpName(dto.getEmpName());
        employee.setDoj(dto.getDoj());
        employee.setGender(dto.getGender());
        employee.setBsalary(dto.getBsalary());

        return employee;
    }

    private EmployeeDTO convertToDTO(Employee employee) {
        EmployeeDTO dto = new EmployeeDTO();

        dto.setEmpno(employee.getEmpno());
        dto.setEmpName(employee.getEmpName());
        dto.setDoj(employee.getDoj());
        dto.setGender(employee.getGender());
        dto.setBsalary(employee.getBsalary());

        return dto;
    }
}