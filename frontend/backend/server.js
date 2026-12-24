const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

// HOME
app.get('/', (req, res) => {
    res.send("Student Database Management System is Running!");
});

// 1. ADD STUDENT
app.post('/students', (req, res) => {

    const { student_id, name, department, semester } = req.body;

    const sql = "INSERT INTO Students VALUES (?, ?, ?, ?)";

    db.query(sql, [student_id, name, department, semester], (err) => {
        if (err) return res.status(500).send(err.message);

        res.send("Student Added Successfully!");
    });
});

// 2. VIEW ALL STUDENTS
app.get('/students', (req, res) => {

    db.query("SELECT * FROM Students", (err, result) => {
        if (err) return res.status(500).send(err.message);

        res.json(result);
    });
});

// 3. SEARCH STUDENT
app.get('/students/:id', (req, res) => {

    db.query(
        "SELECT * FROM Students WHERE student_id = ?",
        [req.params.id],
        (err, result) => {
            if (err) return res.status(500).send(err.message);

            res.json(result);
        }
    );
});

// 4. UPDATE STUDENT (PARTIAL UPDATE)
app.put('/students/:id', (req, res) => {

    const { name, department, semester } = req.body;

    let fields = [];
    let values = [];

    if (name !== undefined && name !== "") {
        fields.push("name = ?");
        values.push(name);
    }

    if (department !== undefined && department !== "") {
        fields.push("department = ?");
        values.push(department);
    }

    if (semester !== undefined && semester !== "") {

        if (!Number.isInteger(Number(semester)) || Number(semester) <= 0) {
            return res.status(400).send("Invalid semester");
        }

        fields.push("semester = ?");
        values.push(Number(semester));
    }

    if (fields.length === 0) {
        return res.status(400).send("Enter at least one field to update");
    }

    values.push(req.params.id);

    const sql = `UPDATE Students SET ${fields.join(", ")} WHERE student_id = ?`;

    db.query(sql, values, (err, result) => {

        if (err) return res.status(500).send(err.message);

        if (result.affectedRows === 0) {
            return res.status(404).send("Student not found");
        }

        res.send("Student updated successfully!");
    });
});

// 5. DELETE STUDENT AND MARKS
app.delete('/students/:id', (req, res) => {

    db.query(
        "DELETE FROM Marks WHERE student_id = ?",
        [req.params.id],
        (err) => {

            if (err) return res.status(500).send(err.message);

            db.query(
                "DELETE FROM Students WHERE student_id = ?",
                [req.params.id],
                (err, result) => {

                    if (err) return res.status(500).send(err.message);

                    if (result.affectedRows === 0) {
                        return res.status(404).send("Student Not Found!");
                    }

                    res.send("Student and Marks Deleted Successfully!");
                }
            );
        }
    );
});

// 6. ADD MARKS
app.post('/marks', (req, res) => {

    const { student_id, dbms, daa, dms, os, web } = req.body;

    const marks = [dbms, daa, dms, os, web];

    if (!student_id || marks.some(mark =>
        mark === undefined ||
        mark === "" ||
        !Number.isInteger(Number(mark)) ||
        Number(mark) < 0 ||
        Number(mark) > 100
    )) {
        return res.status(400).send("Enter valid Student ID and marks between 0 and 100.");
    }

    const sql = `
        INSERT INTO Marks
        (student_id, dbms, daa, dms, os, web)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [student_id, dbms, daa, dms, os, web], (err) => {

        if (err) return res.status(500).send(err.message);

        res.send("Marks Added Successfully!");
    });
});

// 7. VIEW ALL MARKS
app.get('/marks', (req, res) => {

    const sql = `
        SELECT Students.student_id, Students.name,
        Marks.dbms, Marks.daa, Marks.dms, Marks.os, Marks.web
        FROM Students
        INNER JOIN Marks
        ON Students.student_id = Marks.student_id
    `;

    db.query(sql, (err, result) => {

        if (err) return res.status(500).send(err.message);

        res.json(result);
    });
});

// 8. SEARCH MARKS
app.get('/marks/:id', (req, res) => {

    const sql = `
        SELECT Students.student_id, Students.name,
        Marks.dbms, Marks.daa, Marks.dms, Marks.os, Marks.web
        FROM Students
        INNER JOIN Marks
        ON Students.student_id = Marks.student_id
        WHERE Students.student_id = ?
    `;

    db.query(sql, [req.params.id], (err, result) => {

        if (err) return res.status(500).send(err.message);

        res.json(result);
    });
});

// 9. UPDATE MARKS (PARTIAL UPDATE)
app.put('/marks/:id', (req, res) => {

    const { dbms, daa, dms, os, web } = req.body;

    let fields = [];
    let values = [];

    const marks = { dbms, daa, dms, os, web };

    for (const subject in marks) {

        const mark = marks[subject];

        if (mark !== undefined && mark !== "") {

            if (
                !Number.isInteger(Number(mark)) ||
                Number(mark) < 0 ||
                Number(mark) > 100
            ) {
                return res.status(400).send("Marks must be integers between 0 and 100");
            }

            fields.push(`${subject} = ?`);
            values.push(Number(mark));
        }
    }

    if (fields.length === 0) {
        return res.status(400).send("Enter at least one subject mark to update");
    }

    values.push(req.params.id);

    const sql = `UPDATE Marks SET ${fields.join(", ")} WHERE student_id = ?`;

    db.query(sql, values, (err, result) => {

        if (err) return res.status(500).send(err.message);

        if (result.affectedRows === 0) {
            return res.status(404).send("Marks not found for this student");
        }

        res.send("Marks updated successfully!");
    });
});

// 10. STUDENT RESULTS
app.get('/results', (req, res) => {

    const sql = `
        SELECT
            Students.student_id,
            Students.name,
            Students.department,

            (Marks.dbms + Marks.daa + Marks.dms + Marks.os + Marks.web) AS total,

            ROUND(
                (Marks.dbms + Marks.daa + Marks.dms + Marks.os + Marks.web) / 5, 2
            ) AS average,

            ROUND(
                (Marks.dbms + Marks.daa + Marks.dms + Marks.os + Marks.web) / 5, 2
            ) AS percentage

        FROM Students
        INNER JOIN Marks
        ON Students.student_id = Marks.student_id

        ORDER BY total DESC
    `;

    db.query(sql, (err, result) => {

        if (err) return res.status(500).send(err.message);

        res.json(result);
    });
});

// 11. DASHBOARD STATISTICS
app.get('/stats', (req, res) => {

    const sql = `
        SELECT
            COUNT(*) AS marks_count,
            ROUND(AVG(total), 2) AS average_marks,
            MAX(total) AS highest_marks,
            MIN(total) AS lowest_marks
        FROM (
            SELECT
                dbms + daa + dms + os + web AS total
            FROM Marks
        ) AS student_results
    `;

    db.query(sql, (err, result) => {

        if (err) return res.status(500).send(err.message);

        db.query(
            "SELECT COUNT(*) AS total_students FROM Students",
            (err, students) => {

                if (err) return res.status(500).send(err.message);

                res.json({
                    total_students: students[0].total_students,
                    average_marks: result[0].average_marks || 0,
                    highest_marks: result[0].highest_marks || 0,
                    lowest_marks: result[0].lowest_marks || 0
                });
            }
        );
    });
});

// START SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
