// ======================================
// EMPLOYEE MANAGEMENT SYSTEM
// ======================================

const API = "/api/v1/employees";

let employees = [];

let selectedEmployeeId = null;

let pendingAddData = null;

let pendingUpdateData = null;


// ======================================
// NAVIGATION
// ======================================

function showSection(sectionId, clickedLink) {

    document.querySelectorAll(".main-content section")
        .forEach(section => {
            section.classList.add("d-none");
        });

    document.getElementById(sectionId).classList.remove("d-none");

    document.querySelectorAll(".sidebar .nav-link")
        .forEach(link => {
            link.classList.remove("active");
        });

    clickedLink.classList.add("active");

    if (sectionId === "dashboard" || sectionId === "employees") {
        loadEmployees();
    }
}


// ======================================
// ALERT MESSAGES
// ======================================

function showAlert(message, type = "success") {

    const alertBox = document.getElementById("alertBox");

    alertBox.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show">

            ${escapeHtml(message)}

            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="alert">
            </button>

        </div>
    `;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ======================================
// HTML SECURITY
// ======================================

function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[character]);
}


// ======================================
// API RESPONSE HANDLING
// ======================================

async function handleResponse(response) {

    if (!response.ok) {

        const message = await response.text();

        throw new Error(
            message || `Request failed: ${response.status}`
        );
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}


// ======================================
// LOAD ALL EMPLOYEES
// ======================================

async function loadEmployees() {

    try {

        const response = await fetch(API);

        employees = await handleResponse(response);

        renderEmployees();

        updateDashboard();

    } catch (error) {

        showAlert(error.message, "danger");
    }
}


// ======================================
// DISPLAY EMPLOYEES
// ======================================

function renderEmployees() {

    const table = document.getElementById("employeeTable");

    if (!table) return;

    const search = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const filteredEmployees = employees.filter(employee =>

        employee.empName.toLowerCase().includes(search)

    );

    table.innerHTML = "";

    if (filteredEmployees.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No employees found
                </td>
            </tr>
        `;

        return;
    }

    filteredEmployees.forEach(employee => {

        table.innerHTML += `
            <tr>

                <td>${employee.empno}</td>

                <td>${escapeHtml(employee.empName)}</td>

                <td>${escapeHtml(employee.doj)}</td>

                <td>${escapeHtml(employee.gender)}</td>

                <td>
                    ₹${Number(employee.bsalary).toLocaleString("en-IN")}
                </td>

                <td>

                    <button class="btn btn-sm btn-warning"
                            onclick="editEmployee(${employee.empno})">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-danger"
                            onclick="deleteEmployee(${employee.empno})">
                        Delete
                    </button>

                </td>

            </tr>
        `;
    });
}


// ======================================
// DASHBOARD STATISTICS
// ======================================

function updateDashboard() {

    document.getElementById("totalEmployees").textContent =
        employees.length;

    document.getElementById("maleEmployees").textContent =

        employees.filter(employee =>

            employee.gender.toLowerCase() === "male"

        ).length;


    document.getElementById("femaleEmployees").textContent =

        employees.filter(employee =>

            employee.gender.toLowerCase() === "female"

        ).length;


    const table = document.getElementById("dashboardTable");

    table.innerHTML = "";

    employees.slice(0, 5).forEach(employee => {

        table.innerHTML += `
            <tr>

                <td>${employee.empno}</td>

                <td>${escapeHtml(employee.empName)}</td>

                <td>${escapeHtml(employee.doj)}</td>

                <td>${escapeHtml(employee.gender)}</td>

                <td>
                    ₹${Number(employee.bsalary).toLocaleString("en-IN")}
                </td>

            </tr>
        `;
    });
}


// ======================================
// OPEN ADD EMPLOYEE FORM
// ======================================

function openAddForm() {

    resetForm();

    document.getElementById("employeeFormCard")
        .scrollIntoView({
            behavior: "smooth"
        });
}


// ======================================
// ADD / UPDATE EMPLOYEE FORM
// ======================================

document.getElementById("employeeForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const empno = document.getElementById("empno").value;

        const employee = {

            empName: document.getElementById("empName")
                .value.trim(),

            doj: document.getElementById("doj").value,

            gender: document.getElementById("gender").value,

            bsalary: Number(
                document.getElementById("bsalary").value
            )

        };


        // Validate fields

        if (

            !employee.empName ||
            employee.empName.length > 100 ||
            !employee.doj ||
            !employee.gender ||
            !Number.isFinite(employee.bsalary) ||
            employee.bsalary <= 0 ||
            employee.bsalary > 99999999.99

        ) {

            showAlert(
                "Please enter valid employee details.",
                "danger"
            );

            return;
        }


        // Validate joining date

        const today = new Date();

        const currentDate = [

            today.getFullYear(),

            String(today.getMonth() + 1).padStart(2, "0"),

            String(today.getDate()).padStart(2, "0")

        ].join("-");


        if (employee.doj > currentDate) {

            showAlert(
                "Joining date cannot be in the future.",
                "danger"
            );

            return;
        }


        // ======================================
        // UPDATE CONFIRMATION
        // ======================================

        if (empno) {

            pendingUpdateData = {
                empno: empno,
                employee: employee
            };

            document.getElementById("updateModal").style.display = "flex";

            document.getElementById("confirmUpdateButton").focus();

            return;
        }


        // ======================================
        // ADD CONFIRMATION
        // ======================================

        pendingAddData = employee;

        document.getElementById("addModal").style.display = "flex";

        document.getElementById("confirmAddButton").focus();

    });


// ======================================
// CLOSE ADD CONFIRMATION MODAL
// ======================================

function closeAddModal() {

    document.getElementById("addModal").style.display = "none";

    pendingAddData = null;

}


// ======================================
// CONFIRM ADD EMPLOYEE
// ======================================

async function confirmAdd() {

    if (!pendingAddData) return;

    const button = document.getElementById("confirmAddButton");

    button.disabled = true;

    button.textContent = "Adding...";

    try {

        const response = await fetch(API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(pendingAddData)

        });

        await handleResponse(response);

        closeAddModal();

        resetForm();

        await loadEmployees();

        showAlert("Employee added successfully!");

    } catch (error) {

        showAlert(error.message, "danger");

    } finally {

        button.disabled = false;

        button.textContent = "Yes, Add";

    }

}


// ======================================
// CLOSE UPDATE CONFIRMATION MODAL
// ======================================

function closeUpdateModal() {

    document.getElementById("updateModal").style.display = "none";

    pendingUpdateData = null;

}


// ======================================
// CONFIRM UPDATE EMPLOYEE
// ======================================

async function confirmUpdate() {

    if (!pendingUpdateData) return;

    const updateButton = document.getElementById("confirmUpdateButton");

    updateButton.disabled = true;

    updateButton.textContent = "Updating...";

    try {

        const response = await fetch(
            `${API}/${encodeURIComponent(pendingUpdateData.empno)}`,
            {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(pendingUpdateData.employee)

            }
        );

        await handleResponse(response);

        closeUpdateModal();

        resetForm();

        await loadEmployees();

        showAlert("Employee updated successfully!");

    } catch (error) {

        showAlert(error.message, "danger");

    } finally {

        updateButton.disabled = false;

        updateButton.textContent = "Yes, Update";

    }

}


// ======================================
// EDIT EMPLOYEE
// ======================================

function editEmployee(empno) {

    const employee = employees.find(

        item => item.empno === empno

    );

    if (!employee) return;


    document.getElementById("empno").value =
        employee.empno;

    document.getElementById("empName").value =
        employee.empName;

    document.getElementById("doj").value =
        employee.doj;

    document.getElementById("gender").value =
        employee.gender;

    document.getElementById("bsalary").value =
        employee.bsalary;


    document.getElementById("formTitle").textContent =
        "Update Employee";


    document.getElementById("employeeFormCard")
        .scrollIntoView({
            behavior: "smooth"
        });

}


// ======================================
// OPEN DELETE CONFIRMATION MODAL
// ======================================

function deleteEmployee(empno) {

    const employee = employees.find(

        item => item.empno === empno

    );

    if (!employee) return;


    selectedEmployeeId = empno;


    document.getElementById("deleteMessage").textContent =

        `Are you sure you want to delete ${employee.empName}?`;


    document.getElementById("deleteModal").style.display = "flex";


    document.getElementById("confirmDeleteButton").focus();

}


// ======================================
// CLOSE DELETE CONFIRMATION MODAL
// ======================================

function closeDeleteModal() {

    document.getElementById("deleteModal").style.display = "none";

    selectedEmployeeId = null;

}


// ======================================
// CONFIRM DELETE EMPLOYEE
// ======================================

async function confirmDelete() {

    if (selectedEmployeeId === null) return;

    const empno = selectedEmployeeId;

    const deleteButton = document.getElementById("confirmDeleteButton");

    deleteButton.disabled = true;

    deleteButton.textContent = "Deleting...";

    try {

        const response = await fetch(`${API}/${empno}`, {

            method: "DELETE"

        });

        await handleResponse(response);

        closeDeleteModal();

        showAlert("Employee deleted successfully!");

        await loadEmployees();

    } catch (error) {

        closeDeleteModal();

        showAlert(error.message, "danger");

    } finally {

        deleteButton.disabled = false;

        deleteButton.textContent = "Yes, Delete";

    }

}


// ======================================
// RESET EMPLOYEE FORM
// ======================================

function resetForm() {

    document.getElementById("employeeForm").reset();

    document.getElementById("empno").value = "";

    document.getElementById("formTitle").textContent =
        "Add New Employee";

}


// ======================================
// DISPLAY REPORT RESULTS
// ======================================

function renderReport(data) {

    const table = document.getElementById("reportTable");

    table.innerHTML = "";

    if (!data || data.length === 0) {

        table.innerHTML = `
            <tr>

                <td colspan="5" class="text-center">

                    No matching employees found

                </td>

            </tr>
        `;

        return;
    }


    data.forEach(employee => {

        table.innerHTML += `
            <tr>

                <td>${employee.empno}</td>

                <td>${escapeHtml(employee.empName)}</td>

                <td>${escapeHtml(employee.doj)}</td>

                <td>${escapeHtml(employee.gender)}</td>

                <td>
                    ₹${Number(employee.bsalary).toLocaleString("en-IN")}
                </td>

            </tr>
        `;
    });

}


// ======================================
// REPORT 1: SEARCH BY NAME PREFIX
// ======================================

async function prefixReport() {

    const letter = document.getElementById("prefix")
        .value.trim();

    if (!letter) {

        showAlert("Enter a starting letter.", "warning");

        return;

    }

    await runReport(

        `${API}/reports/prefix?letter=${encodeURIComponent(letter)}`

    );

}


// ======================================
// REPORT 2: SEARCH BY EXPERIENCE
// ======================================

async function experienceReport() {

    const years = document.getElementById("years").value;

    if (years === "" ||
        !Number.isInteger(Number(years)) ||
        Number(years) < 0) {

        showAlert("Enter a valid number of years.", "warning");

        return;

    }

    await runReport(

        `${API}/reports/experience?years=${encodeURIComponent(years)}`

    );

}


// ======================================
// REPORT 3: SEARCH BY MINIMUM SALARY
// ======================================

async function salaryReport() {

    const salary = document.getElementById("minSalary").value;

    if (

        salary === "" ||
        !Number.isFinite(Number(salary)) ||
        Number(salary) <= 0

    ) {

        showAlert("Enter a valid minimum salary.", "warning");

        return;

    }

    await runReport(

        `${API}/reports/salary?minSalary=${encodeURIComponent(salary)}`

    );

}


// ======================================
// COMMON REPORT FUNCTION
// ======================================

async function runReport(url) {

    try {

        const response = await fetch(url);

        const data = await handleResponse(response);

        renderReport(data);

    } catch (error) {

        showAlert(error.message, "danger");

    }

}


// ======================================
// CLOSE MODALS WHEN CLICKING OUTSIDE
// ======================================

document.getElementById("addModal")
    .addEventListener("click", function(event) {

        if (event.target === this) {
            closeAddModal();
        }

    });


document.getElementById("deleteModal")
    .addEventListener("click", function(event) {

        if (event.target === this) {
            closeDeleteModal();
        }

    });


document.getElementById("updateModal")
    .addEventListener("click", function(event) {

        if (event.target === this) {
            closeUpdateModal();
        }

    });


// ======================================
// CLOSE MODALS USING ESCAPE KEY
// ======================================

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        if (document.getElementById("addModal").style.display === "flex") {
            closeAddModal();
        }

        if (document.getElementById("deleteModal").style.display === "flex") {
            closeDeleteModal();
        }

        if (document.getElementById("updateModal").style.display === "flex") {
            closeUpdateModal();
        }

    }

});


// ======================================
// INITIAL APPLICATION LOAD
// ======================================

document.addEventListener("DOMContentLoaded", function() {

    loadEmployees();

});