package com.employee.management.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "employee")
public class Employee {

    // Employee Number
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long empno;

    // Employee Name
    @NotBlank(message = "Employee name cannot be blank")
    @Size(max = 100, message = "Employee name cannot exceed 100 characters")
    @Column(name = "emp_name", nullable = false, length = 100)
    private String empName;

    // Date of Joining
    @NotNull(message = "Date of joining is required")
    @PastOrPresent(message = "Date of joining cannot be in the future")
    @Column(nullable = false)
    private LocalDate doj;

    // Gender
    @NotBlank(message = "Gender cannot be blank")
    @Size(max = 10, message = "Gender cannot exceed 10 characters")
    @Column(nullable = false, length = 10)
    private String gender;

    // Basic Salary
    @NotNull(message = "Basic salary is required")
    @DecimalMin(value = "0.01", message = "Salary must be greater than zero")
    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal bsalary;

    // Default Constructor
    public Employee() {
    }

    // Parameterized Constructor
    public Employee(Long empno, String empName, LocalDate doj,
                    String gender, BigDecimal bsalary) {
        this.empno = empno;
        this.empName = empName;
        this.doj = doj;
        this.gender = gender;
        this.bsalary = bsalary;
    }

    // Getters and Setters

    public Long getEmpno() {
        return empno;
    }

    public void setEmpno(Long empno) {
        this.empno = empno;
    }

    public String getEmpName() {
        return empName;
    }

    public void setEmpName(String empName) {
        this.empName = empName;
    }

    public LocalDate getDoj() {
        return doj;
    }

    public void setDoj(LocalDate doj) {
        this.doj = doj;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public BigDecimal getBsalary() {
        return bsalary;
    }

    public void setBsalary(BigDecimal bsalary) {
        this.bsalary = bsalary;
    }
}