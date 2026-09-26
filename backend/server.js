const express = require("express");
const cors = require("cors");
const { sql, connectDB } = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

// Test route
app.get("/", (req, res) => {
    res.send("Employee Management API is running");
});

// GET all employees
app.get("/api/employees", async (req, res) => {
    try {
        const result = await sql.query(`
            SELECT
                E.EmployeeID,
                E.FirstName,
                E.LastName,
                E.Email,
                D.DepartmentName AS Department,
                E.Position,
                E.HireDate,
                E.Status
            FROM Employees E
            INNER JOIN Departments D
                ON E.DepartmentID = D.DepartmentID
        `);

        res.json(result.recordset);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch employees"
        });
    }
});

// ADD employee
app.post("/api/employees", async (req, res) => {
    try {
        const { name, email, department, position } = req.body;

        if (!name || !email || !department || !position) {
            return res.status(400).json({
                message: "Please fill in all fields"
            });
        }

        const nameParts = name.trim().split(" ");
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(" ");

        const departmentMap = {
            Finance: 1,
            "Human Resources": 2,
            IT: 3
        };

        const departmentID = departmentMap[department];

        if (!departmentID) {
            return res.status(400).json({
                message: "Invalid department"
            });
        }

        const request = new sql.Request();

        request.input("FirstName", sql.VarChar(50), firstName);
        request.input("LastName", sql.VarChar(50), lastName);
        request.input("Email", sql.VarChar(100), email);
        request.input("DepartmentID", sql.Int, departmentID);
        request.input("Position", sql.VarChar(100), position);

        await request.query(`
            INSERT INTO Employees
            (
                FirstName,
                LastName,
                Email,
                DepartmentID,
                Position,
                HireDate
            )
            VALUES
            (
                @FirstName,
                @LastName,
                @Email,
                @DepartmentID,
                @Position,
                GETDATE()
            )
        `);

        res.status(201).json({
            message: "Employee added successfully"
        });

    } catch (error) {
        console.error("ADD EMPLOYEE ERROR:", error);

        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                message: "An employee with this email already exists."
            });
        }

        res.status(500).json({
            message: error.message || "Failed to add employee"
        });
    }
});
// GET employee by ID
app.get("/api/employees/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const request = new sql.Request();

        request.input("EmployeeID", sql.Int, id);

        const result = await request.query(`
            SELECT
                E.EmployeeID,
                E.FirstName,
                E.LastName,
                E.Email,
                E.DepartmentID,
                D.DepartmentName,
                E.Position,
                E.HireDate,
                E.Status
            FROM Employees E
            INNER JOIN Departments D
                ON E.DepartmentID = D.DepartmentID
            WHERE E.EmployeeID = @EmployeeID
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.json(result.recordset[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch employee"
        });
    }
});

// UPDATE employee
app.put("/api/employees/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, department, position } = req.body;

        const nameParts = name.trim().split(" ");
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(" ");

        const departmentMap = {
            Finance: 1,
            "Human Resources": 2,
            IT: 3
        };

        const departmentID = departmentMap[department];

        if (!departmentID) {
            return res.status(400).json({
                message: "Invalid department"
            });
        }

        const request = new sql.Request();

        request.input("EmployeeID", sql.Int, id);
        request.input("FirstName", sql.VarChar, firstName);
        request.input("LastName", sql.VarChar, lastName);
        request.input("Email", sql.VarChar, email);
        request.input("DepartmentID", sql.Int, departmentID);
        request.input("Position", sql.VarChar, position);

        await request.query(`
            UPDATE Employees
            SET
                FirstName = @FirstName,
                LastName = @LastName,
                Email = @Email,
                DepartmentID = @DepartmentID,
                Position = @Position
            WHERE EmployeeID = @EmployeeID
        `);

        res.json({
            message: "Employee updated successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update employee"
        });
    }
});

// DELETE employee
app.delete("/api/employees/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const request = new sql.Request();

        request.input("EmployeeID", sql.Int, id);

        const result = await request.query(`
            DELETE FROM Employees
            WHERE EmployeeID = @EmployeeID
        `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.json({
            message: "Employee deleted successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete employee"
        });
    }
});

// Start server
const server = app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});

// Server error handling
server.on("error", (error) => {
    console.error("SERVER ERROR:", error);
});