const express = require("express");
const path = require("path");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

/* Serve frontend files */
app.use(express.static(__dirname));

/* Home page */
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

/* Test API */
app.get("/api/test", (req, res) => {
    res.json({
        message: "Backend is working"
    });
});

/* Get all assignments */
app.get("/api/assignments", (req, res) => {

    db.all(
        "SELECT * FROM assignments ORDER BY id DESC",
        [],
        (error, rows) => {

            if (error) {
                return res.status(500).json({
                    error: "Failed to fetch assignments"
                });
            }

            res.json(rows);
        }
    );
});

/* Add assignment */
app.post("/api/assignments", (req, res) => {

    const {
        title,
        subject,
        deadline,
        status
    } = req.body;

    if (!title || !subject || !deadline || !status) {
        return res.status(400).json({
            error: "All fields are required"
        });
    }

    const sql = `
        INSERT INTO assignments
        (title, subject, deadline, status)
        VALUES (?, ?, ?, ?)
    `;

    db.run(
        sql,
        [title, subject, deadline, status],
        function (error) {

            if (error) {
                return res.status(500).json({
                    error: "Failed to add assignment"
                });
            }

            res.status(201).json({
                message: "Assignment added successfully",
                id: this.lastID
            });
        }
    );
});

/* Update assignment */

app.put("/api/assignments/:id", (req, res) => {

    const id = req.params.id;

    const {
        title,
        subject,
        deadline,
        status
    } = req.body;

    if (!title || !subject || !deadline || !status) {
        return res.status(400).json({
            error: "All fields are required"
        });
    }

    const sql = `
        UPDATE assignments
        SET title = ?, subject = ?, deadline = ?, status = ?
        WHERE id = ?
    `;

    db.run(
        sql,
        [title, subject, deadline, status, id],
        function (error) {

            if (error) {
                return res.status(500).json({
                    error: "Failed to update assignment"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Assignment not found"
                });
            }

            res.json({
                message: "Assignment updated successfully"
            });
        }
    );
});
/* Delete assignment */
app.delete("/api/assignments/:id", (req, res) => {

    const id = req.params.id;

    db.run(
        "DELETE FROM assignments WHERE id = ?",
        [id],
        function (error) {

            if (error) {
                return res.status(500).json({
                    error: "Failed to delete assignment"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Assignment not found"
                });
            }

            res.json({
                message: "Assignment deleted successfully"
            });
        }
    );
});

/* Start server */
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});