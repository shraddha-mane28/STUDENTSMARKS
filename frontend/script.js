const API = window.location.hostname === "localhost"
    ? "http://localhost:3000"
    : "https://studentsmarks-8h6k.onrender.com";

// VALIDATE MARKS
function validMarks(values) {
    return values.every(value =>
        value !== "" &&
        Number.isInteger(Number(value)) &&
        Number(value) >= 0 &&
        Number(value) <= 100
    );
}

// ADD STUDENT
document.getElementById("studentForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const student = {
        student_id: document.getElementById("student_id").value,
        name: document.getElementById("name").value,
        department: document.getElementById("department").value,
        semester: document.getElementById("semester").value
    };

    try {
        const response = await fetch(API + "/students", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(student)
        });

        const result = await response.text();
        if (!response.ok) throw new Error(result);

        alert(result);
        this.reset();

        loadStudents();
        loadStats();

    } catch(error) {
        alert(error.message);
    }
});

// VIEW ALL STUDENTS
async function loadStudents() {
    try {
        const response = await fetch(API + "/students");
        if (!response.ok) throw new Error("Unable to load students");

        const students = await response.json();
        const table = document.getElementById("studentTable");

        table.innerHTML = "";

        students.forEach(student => {
            const row = document.createElement("tr");

            [
                student.student_id,
                student.name,
                student.department,
                student.semester
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    } catch(error) {
        alert(error.message);
    }
}

// SEARCH STUDENT
async function searchStudent() {
    const id = document.getElementById("searchId").value;

    if (!id) return alert("Enter Student ID");

    try {
        const response = await fetch(API + "/students/" + id);
        if (!response.ok) throw new Error("Student Not Found!");

        const students = await response.json();

        if (students.length === 0) throw new Error("Student Not Found!");

        const student = students[0];

        document.getElementById("searchResult").textContent =
            "ID: " + student.student_id +
            " | Name: " + student.name +
            " | Department: " + student.department +
            " | Semester: " + student.semester;

    } catch(error) {
        document.getElementById("searchResult").textContent = error.message;
    }
}

// UPDATE STUDENT - PARTIAL UPDATE
async function updateStudent() {

    const id = document.getElementById("updateId").value;
    const name = document.getElementById("updateName").value.trim();
    const department = document.getElementById("updateDepartment").value.trim();
    const semester = document.getElementById("updateSemester").value;

    if (!id) return alert("Enter Student ID!");

    if (!name && !department && semester === "") {
        return alert("Enter at least one field to update!");
    }

    const updatedData = {};

    if (name) updatedData.name = name;
    if (department) updatedData.department = department;
    if (semester !== "") updatedData.semester = Number(semester);

    try {
        const response = await fetch(API + "/students/" + id, {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(updatedData)
        });

        const result = await response.text();
        if (!response.ok) throw new Error(result);

        alert(result);

        loadStudents();
        loadStats();

    } catch(error) {
        alert(error.message);
    }
}

// DELETE STUDENT
async function deleteStudent() {

    const id = document.getElementById("deleteId").value;

    if (!id) return alert("Enter Student ID");

    if (!confirm("Delete this student and their marks?")) return;

    try {
        const response = await fetch(API + "/students/" + id, {
            method: "DELETE"
        });

        const result = await response.text();
        if (!response.ok) throw new Error(result);

        alert(result);

        loadStudents();
        loadMarks();
        loadResults();
        loadStats();

    } catch(error) {
        alert(error.message);
    }
}

// ADD MARKS
document.getElementById("marksForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const values = [
        document.getElementById("dbms").value,
        document.getElementById("daa").value,
        document.getElementById("dms").value,
        document.getElementById("os").value,
        document.getElementById("web").value
    ];

    if (!validMarks(values)) {
        return alert("Enter valid integer marks between 0 and 100.");
    }

    const marks = {
        student_id: document.getElementById("marksStudentId").value,
        dbms: values[0],
        daa: values[1],
        dms: values[2],
        os: values[3],
        web: values[4]
    };

    try {
        const response = await fetch(API + "/marks", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(marks)
        });

        const result = await response.text();
        if (!response.ok) throw new Error(result);

        alert(result);
        this.reset();

        loadMarks();
        loadResults();
        loadStats();

    } catch(error) {
        alert(error.message);
    }
});

// VIEW ALL MARKS
async function loadMarks() {

    try {
        const response = await fetch(API + "/marks");
        if (!response.ok) throw new Error("Unable to load marks");

        const marks = await response.json();
        const table = document.getElementById("marksTable");

        table.innerHTML = "";

        marks.forEach(student => {
            const row = document.createElement("tr");

            [
                student.student_id,
                student.name,
                student.dbms,
                student.daa,
                student.dms,
                student.os,
                student.web
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    } catch(error) {
        alert(error.message);
    }
}

// SEARCH MARKS
async function searchMarks() {

    const id = document.getElementById("searchMarksId").value;

    if (!id) return alert("Enter Student ID");

    try {
        const response = await fetch(API + "/marks/" + id);
        if (!response.ok) throw new Error("Marks Not Found!");

        const data = await response.json();

        if (data.length === 0) throw new Error("Marks Not Found!");

        const student = data[0];

        const total =
            Number(student.dbms) +
            Number(student.daa) +
            Number(student.dms) +
            Number(student.os) +
            Number(student.web);

        document.getElementById("marksSearchResult").textContent =
            "Name: " + student.name +
            " | Total: " + total + "/500" +
            " | Average: " + (total / 5).toFixed(2) +
            " | Percentage: " + (total / 5).toFixed(2) + "%";

    } catch(error) {
        document.getElementById("marksSearchResult").textContent = error.message;
    }
}

// UPDATE MARKS - PARTIAL UPDATE
async function updateMarks() {

    const id = document.getElementById("editMarksId").value;

    const dbms = document.getElementById("editDbms").value;
    const daa = document.getElementById("editDaa").value;
    const dms = document.getElementById("editDms").value;
    const os = document.getElementById("editOs").value;
    const web = document.getElementById("editWeb").value;

    if (!id) return alert("Enter Student ID!");

    if (
        dbms === "" &&
        daa === "" &&
        dms === "" &&
        os === "" &&
        web === ""
    ) {
        return alert("Enter at least one subject mark to update!");
    }

    const updatedMarks = {};

    if (dbms !== "") updatedMarks.dbms = Number(dbms);
    if (daa !== "") updatedMarks.daa = Number(daa);
    if (dms !== "") updatedMarks.dms = Number(dms);
    if (os !== "") updatedMarks.os = Number(os);
    if (web !== "") updatedMarks.web = Number(web);

    if (!validMarks([
        dbms === "" ? "0" : dbms,
        daa === "" ? "0" : daa,
        dms === "" ? "0" : dms,
        os === "" ? "0" : os,
        web === "" ? "0" : web
    ])) {
        return alert("Marks must be integers between 0 and 100!");
    }

    try {
        const response = await fetch(API + "/marks/" + id, {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(updatedMarks)
        });

        const result = await response.text();
        if (!response.ok) throw new Error(result);

        alert(result);

        loadMarks();
        loadResults();
        loadStats();

    } catch(error) {
        alert(error.message);
    }
}

// VIEW RESULTS
async function loadResults() {

    try {
        const response = await fetch(API + "/results");
        if (!response.ok) throw new Error("Unable to calculate results");

        const results = await response.json();
        const table = document.getElementById("resultsTable");

        table.innerHTML = "";

        results.forEach(student => {
            const row = document.createElement("tr");

            [
                student.student_id,
                student.name,
                student.department,
                student.total,
                student.average,
                student.percentage + "%"
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

    } catch(error) {
        alert(error.message);
    }
}

// DASHBOARD STATISTICS
async function loadStats() {

    try {
        const response = await fetch(API + "/stats");
        if (!response.ok) throw new Error("Unable to load statistics");

        const stats = await response.json();

        document.getElementById("totalStudents").textContent = stats.total_students;
        document.getElementById("averageMarks").textContent = stats.average_marks;
        document.getElementById("highestMarks").textContent = stats.highest_marks;
        document.getElementById("lowestMarks").textContent = stats.lowest_marks;

    } catch(error) {
        console.log(error.message);
    }
}

// LOAD DASHBOARD STATISTICS WHEN WEBSITE OPENS
window.onload = function() {
    loadStats();
};
