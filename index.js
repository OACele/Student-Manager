const sqlite3 = require('sqlite3').verbose();
const express = require('express');
const cors = require('cors');
const path = require('path');   

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const Port = 3000;



const db = new sqlite3.Database('./students.db', (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
        return;    
    }
    console.log('Connected to the SQLite database.');});

// Create the students table if it doesn't exist
//Added UNIQUE constraint to S_EMAIL for better data integrity
    db.run(`
        CREATE TABLE IF NOT EXISTS students (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            S_NAME TEXT NOT NULL,
            S_SURNAME TEXT NOT NULL,
            S_EMAIL TEXT UNIQUE NOT NULL
    )
    `,(createErr) => {
        if (createErr) {
            console.error('Error creating students table:', createErr.message);
        } else {
            console.log('Students table is checked/created.');
            //Optional: Insert some dummy data if the table is empty for easy testing
            db.get('SELECT COUNT(*) AS count FROM students', (countErr, result) => {
                if (countErr) {
                    console.error('Error counting students:', countErr.message);
                return;
                }
                if (result.count === 0) {
                    db.run(`INSERT INTO students (S_NAME, S_SURNAME, S_EMAIL) VALUES (?, ?, ?)`,
                        ['John', 'Doe', 'john.doe@example.com'], (insertErr) => {
                            if (insertErr) console.error("Error inserting sample data 1:", insertErr.message);
                            else console.log(`Sample data 1 inserted.`);
                        });
                    db.run(`INSERT INTO STUDENTS (S_NAME, S_SURNAME, S_EMAIL) VALUES (?, ?, ?)`,
                        ['Jane', 'Smith', 'jane.smith@example.com'], (insertErr) => {
                            if (insertErr) console.error(`Error inserting sample data 2:`, insertErr.message);
                            else console.log(`Sample data 2 inserted.`);
                        });
                }
            });
        }
    });

app.listen(Port, () => {
    console.log(`API Server is running on http://localhost:${Port}`);
});

//CREATE - Add Student
app.post(`/students`, (req, res) => {
    // console.log("Received POST /students with body:", req.body);
    
    const { S_NAME, S_SURNAME, S_EMAIL } = req.body;



    if (!S_NAME || !S_SURNAME || !S_EMAIL) {
        return res.status(400).json({
            error:"Bad Request",
            message: `All fields (S_NAME, S_SURNAME, S_EMAIL) are required.`
        });
    }
    const query = `INSERT INTO students (S_NAME, S_SURNAME, S_EMAIL) VALUES (?, ?, ?)`;
    db.run(query, [S_NAME, S_SURNAME, S_EMAIL], function (err) {
        if (err) {
            console.error('Error adding student:', err.message);
            if (err.message.includes('SQLITE_CONSTRAINT')) {
                return res.status(409).json({ 
                    error: "Constraint Violation",
                    message: 'A student with this email already exists. Please use a unique email.'
                });
            }
            return res.status(500).json({error:"Failed to add student", message: err.message});
        }
        res.status(201).json({
            message: `Student added successfully`
        });
    });
});

//READ - Get All Students
app.get(`/students`, (req, res) => {
    const query = `SELECT * FROM students`;
    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Error fetching students:', err.message);
            return res.status(500).json({error:"Failed to fetch students", message: err.message});
        }
        res.json(rows);
    });
});

//UPDATE - Update Student
app.put(`/students/:id`, (req, res) => {
    const { id } = req.params;
    
    const { S_NAME, S_SURNAME, S_EMAIL } = req.body;

    if (!S_NAME || !S_SURNAME || !S_EMAIL) {
        return res.status(400).json({
            error: "Bad Request",
            message: `All fields (S_NAME, S_SURNAME, S_EMAIL) are required.`
        });
    }

    const query = `UPDATE students SET S_NAME = ?, S_SURNAME = ?, S_EMAIL = ? WHERE ID = ?`;
    db.run(query, [S_NAME, S_SURNAME, S_EMAIL, id], function (err) {
        if (err) {
            console.error('Error updating student:', err.message);
            if (err.message.includes('SQLITE_CONSTRAINT')) {
                return res.status(409).json({
                    error: "Constraint Violation",
                    message: 'A student with this email already exists. Please use a unique email.'
                });
            }
            return res.status(500).json({error:"Failed to update student", message: err.message});
        }
        res.status(200).json({message: `Student with ID ${id} updated successfully`});
    });
});

//DELETE - Delete Student
app.delete(`/students/:id`, (req, res) => {
    const { id } = req.params;

    const query = `DELETE FROM students WHERE ID = ?`;
    db.run(query, [id], function (err) {
        if (err) {
            console.error('Error deleting student:', err.message);
            return res.status(500).json({error:"Failed to delete student", message: err.message});
        }
        res.status(200).json({message: `Student with ID ${id} deleted successfully`});
    });
});