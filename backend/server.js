const express = require('express');
const cors = require('cors');
const { sql, connectDB } = require('./db');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174').split(',').map((origin) => origin.trim());
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)) }));
app.use(express.json({ limit: '32kb' }));

const employeeSelect = `SELECT E.EmployeeID, E.FirstName, E.LastName, E.Email,
    E.DepartmentID, D.DepartmentName AS Department, E.Position, E.HireDate, E.Status
    FROM Employees E INNER JOIN Departments D ON E.DepartmentID = D.DepartmentID`;

function validId(value) { return /^\d+$/.test(String(value)) && Number(value) > 0; }
function normalizeEmployee(body, allowDepartmentName = false) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw Object.assign(new Error('Provide employee details as a JSON object.'), { status: 400 });
    const legacyName = typeof body.name === 'string' ? body.name.trim() : '';
    const firstName = String(body.firstName ?? legacyName.split(/\s+/)[0] ?? '').trim();
    const lastName = String(body.lastName ?? legacyName.split(/\s+/).slice(1).join(' ') ?? '').trim();
    const email = String(body.email ?? '').trim();
    const position = String(body.position ?? '').trim();
    const departmentID = Number(body.departmentID ?? body.DepartmentID);
    const status = String(body.status ?? 'Active').trim();
    const hireDate = String(body.hireDate || new Date().toISOString().slice(0, 10));
    if (!firstName || !lastName || firstName.length > 50 || lastName.length > 50) throw Object.assign(new Error('Enter a first and last name (50 characters maximum each).'), { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) throw Object.assign(new Error('Enter a valid email address (100 characters maximum).'), { status: 400 });
    if ((!Number.isInteger(departmentID) || departmentID < 1) && !(allowDepartmentName && body.department)) throw Object.assign(new Error('Select a valid department.'), { status: 400 });
    if (!position || position.length > 100) throw Object.assign(new Error('Enter a position (100 characters maximum).'), { status: 400 });
    if (!['Active', 'Inactive'].includes(status)) throw Object.assign(new Error('Status must be Active or Inactive.'), { status: 400 });
    const parsedHireDate = new Date(`${hireDate}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(hireDate) || Number.isNaN(parsedHireDate.getTime()) || parsedHireDate.toISOString().slice(0, 10) !== hireDate) throw Object.assign(new Error('Enter a valid hire date.'), { status: 400 });
    return { firstName, lastName, email, departmentID: Number.isInteger(departmentID) && departmentID > 0 ? departmentID : null, position, status, hireDate };
}
async function resolveLegacyDepartment(body, pool) {
    if (body.departmentID || body.DepartmentID || !body.department) return body;
    const result = await pool.request().input('name', sql.VarChar(100), String(body.department).trim())
        .query('SELECT DepartmentID FROM Departments WHERE DepartmentName=@name');
    if (result.recordset.length) body.departmentID = result.recordset[0].DepartmentID;
    return body;
}

app.get('/', (_req, res) => res.send('Employee Management API is running'));
app.get('/api/health', async (_req, res) => {
    try { await connectDB(); res.json({ status: 'ok', database: 'connected' }); }
    catch (error) { res.status(503).json({ message: 'Database connection unavailable.' }); }
});

app.get('/api/dashboard', async (_req, res) => {
    try {
        const pool = await connectDB();
        const [totals, departments, recent] = await Promise.all([
            pool.request().query(`SELECT COUNT(*) AS Total, SUM(CASE WHEN Status='Active' THEN 1 ELSE 0 END) AS Active,
                SUM(CASE WHEN Status='Inactive' THEN 1 ELSE 0 END) AS Inactive FROM Employees`),
            pool.request().query(`SELECT D.DepartmentID, D.DepartmentName, COUNT(E.EmployeeID) AS EmployeeCount
                FROM Departments D LEFT JOIN Employees E ON E.DepartmentID=D.DepartmentID GROUP BY D.DepartmentID,D.DepartmentName ORDER BY D.DepartmentName`),
            pool.request().query(`${employeeSelect} ORDER BY E.HireDate DESC, E.EmployeeID DESC OFFSET 0 ROWS FETCH NEXT 6 ROWS ONLY`),
        ]);
        res.json({ totals: totals.recordset[0], departments: departments.recordset, recent: recent.recordset });
    } catch (error) { console.error('Dashboard query failed:', error); res.status(500).json({ message: 'Unable to load dashboard data.' }); }
});

app.get('/api/departments', async (_req, res) => {
    try {
        const pool = await connectDB();
        const result = await pool.request().query(`SELECT D.DepartmentID, D.DepartmentName, COUNT(E.EmployeeID) AS EmployeeCount
            FROM Departments D LEFT JOIN Employees E ON E.DepartmentID=D.DepartmentID GROUP BY D.DepartmentID,D.DepartmentName ORDER BY D.DepartmentName`);
        res.json(result.recordset);
    } catch (error) { console.error('Department query failed:', error); res.status(500).json({ message: 'Unable to load departments.' }); }
});
app.get('/api/positions', async (_req, res) => {
    try {
        const result = await (await connectDB()).request().query('SELECT DISTINCT Position FROM Employees ORDER BY Position');
        res.json(result.recordset.map((row) => row.Position));
    } catch (error) { console.error('Position query failed:', error); res.status(500).json({ message: 'Unable to load positions.' }); }
});
app.post('/api/departments', async (req, res) => {
    const name = String(req.body.name || '').trim();
    if (!name || name.length > 100) return res.status(400).json({ message: 'Department name is required (100 characters maximum).' });
    try {
        const pool = await connectDB(); const result = await pool.request().input('name', sql.VarChar(100), name)
            .query('INSERT INTO Departments (DepartmentName) OUTPUT INSERTED.DepartmentID, INSERTED.DepartmentName VALUES (@name)');
        res.status(201).json(result.recordset[0]);
    } catch (error) { if (error.number === 2627 || error.number === 2601) return res.status(409).json({ message: 'That department already exists.' }); console.error(error); res.status(500).json({ message: 'Unable to create department.' }); }
});
app.put('/api/departments/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid department ID.' });
    const name = String(req.body.name || '').trim();
    if (!name || name.length > 100) return res.status(400).json({ message: 'Department name is required (100 characters maximum).' });
    try {
        const pool = await connectDB(); const result = await pool.request().input('id', sql.Int, Number(req.params.id)).input('name', sql.VarChar(100), name)
            .query('UPDATE Departments SET DepartmentName=@name OUTPUT INSERTED.DepartmentID, INSERTED.DepartmentName WHERE DepartmentID=@id');
        if (!result.recordset.length) return res.status(404).json({ message: 'Department not found.' });
        res.json(result.recordset[0]);
    } catch (error) { if (error.number === 2627 || error.number === 2601) return res.status(409).json({ message: 'That department already exists.' }); console.error(error); res.status(500).json({ message: 'Unable to update department.' }); }
});
app.delete('/api/departments/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid department ID.' });
    try {
        const pool = await connectDB(); const tx = new sql.Transaction(pool); await tx.begin();
        try {
            const usage = await new sql.Request(tx).input('id', sql.Int, Number(req.params.id)).query('SELECT COUNT(*) AS Count FROM Employees WHERE DepartmentID=@id');
            if (usage.recordset[0].Count) { await tx.rollback(); return res.status(409).json({ message: 'Move or remove employees in this department before deleting it.' }); }
            const removed = await new sql.Request(tx).input('id', sql.Int, Number(req.params.id)).query('DELETE FROM Departments OUTPUT DELETED.DepartmentID WHERE DepartmentID=@id');
            await tx.commit();
            if (!removed.recordset.length) return res.status(404).json({ message: 'Department not found.' });
            res.json({ message: 'Department deleted.' });
        } catch (error) { await tx.rollback(); throw error; }
    } catch (error) { if (error.number === 547) return res.status(409).json({ message: 'Move employees in this department before deleting it.' }); console.error(error); res.status(500).json({ message: 'Unable to delete department.' }); }
});

app.get('/api/employees', async (req, res) => {
    if (req.query.departmentId && !validId(req.query.departmentId)) return res.status(400).json({ message: 'Invalid department filter.' });
    if (req.query.status && !['Active', 'Inactive'].includes(req.query.status)) return res.status(400).json({ message: 'Invalid status filter.' });
    if (req.query.position && String(req.query.position).length > 100) return res.status(400).json({ message: 'Invalid position filter.' });
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, Number.parseInt(req.query.pageSize, 10) || 100));
    const sortColumns = { name: 'E.LastName', email: 'E.Email', department: 'D.DepartmentName', position: 'E.Position', hireDate: 'E.HireDate', status: 'E.Status' };
    const sort = sortColumns[req.query.sort] || 'E.LastName'; const direction = req.query.direction === 'desc' ? 'DESC' : 'ASC';
    try {
        const pool = await connectDB(); const request = pool.request();
        const where = [];
        if (req.query.search) { request.input('search', sql.VarChar(200), `%${String(req.query.search).slice(0, 200)}%`); where.push('(E.FirstName + \' \' + E.LastName LIKE @search OR E.Email LIKE @search OR E.Position LIKE @search)'); }
        if (req.query.departmentId) { request.input('departmentId', sql.Int, Number(req.query.departmentId)); where.push('E.DepartmentID=@departmentId'); }
        if (req.query.position) { request.input('position', sql.VarChar(100), req.query.position); where.push('E.Position=@position'); }
        if (['Active', 'Inactive'].includes(req.query.status)) { request.input('status', sql.VarChar(20), req.query.status); where.push('E.Status=@status'); }
        const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const count = await request.query(`SELECT COUNT(*) AS Total FROM Employees E INNER JOIN Departments D ON E.DepartmentID=D.DepartmentID ${clause}`);
        request.input('offset', sql.Int, (page - 1) * pageSize).input('pageSize', sql.Int, pageSize);
        const rows = await request.query(`${employeeSelect} ${clause} ORDER BY ${sort} ${direction}, E.EmployeeID OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY`);
        res.json({ data: rows.recordset, pagination: { page, pageSize, total: count.recordset[0].Total, totalPages: Math.ceil(count.recordset[0].Total / pageSize) } });
    } catch (error) { console.error('Employee query failed:', error); res.status(500).json({ message: 'Unable to load employees.' }); }
});
app.get('/api/employees/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid employee ID.' });
    try {
        const result = await (await connectDB()).request().input('id', sql.Int, Number(req.params.id)).query(`${employeeSelect} WHERE E.EmployeeID=@id`);
        if (!result.recordset.length) return res.status(404).json({ message: 'Employee not found.' });
        res.json(result.recordset[0]);
    } catch (error) { console.error(error); res.status(500).json({ message: 'Unable to load employee.' }); }
});
app.post('/api/employees', async (req, res) => {
    try {
        let employee = normalizeEmployee(req.body, true); const pool = await connectDB();
        if (!employee.departmentID && req.body.department) employee = normalizeEmployee(await resolveLegacyDepartment(req.body, pool));
        const result = await pool.request().input('FirstName', sql.VarChar(50), employee.firstName).input('LastName', sql.VarChar(50), employee.lastName)
            .input('Email', sql.VarChar(100), employee.email).input('DepartmentID', sql.Int, employee.departmentID).input('Position', sql.VarChar(100), employee.position)
            .input('HireDate', sql.Date, employee.hireDate).input('Status', sql.VarChar(20), employee.status)
            .query(`INSERT INTO Employees (FirstName,LastName,Email,DepartmentID,Position,HireDate,Status)
                OUTPUT INSERTED.EmployeeID VALUES (@FirstName,@LastName,@Email,@DepartmentID,@Position,@HireDate,@Status)`);
        res.status(201).json({ message: 'Employee added successfully.', employeeId: result.recordset[0].EmployeeID });
    } catch (error) { if (error.status) return res.status(error.status).json({ message: error.message }); if (error.number === 2627 || error.number === 2601) return res.status(409).json({ message: 'An employee with this email already exists.' }); if (error.number === 547) return res.status(400).json({ message: 'Select an existing department.' }); console.error(error); res.status(500).json({ message: 'Unable to add employee.' }); }
});
app.put('/api/employees/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid employee ID.' });
    try {
        let employee = normalizeEmployee(req.body, true); const pool = await connectDB();
        if (!employee.departmentID && req.body.department) employee = normalizeEmployee(await resolveLegacyDepartment(req.body, pool));
        const result = await pool.request().input('id', sql.Int, Number(req.params.id)).input('FirstName', sql.VarChar(50), employee.firstName).input('LastName', sql.VarChar(50), employee.lastName)
            .input('Email', sql.VarChar(100), employee.email).input('DepartmentID', sql.Int, employee.departmentID).input('Position', sql.VarChar(100), employee.position)
            .input('HireDate', sql.Date, employee.hireDate).input('Status', sql.VarChar(20), employee.status)
            .query(`UPDATE Employees SET FirstName=@FirstName,LastName=@LastName,Email=@Email,DepartmentID=@DepartmentID,
                Position=@Position,HireDate=@HireDate,Status=@Status OUTPUT INSERTED.EmployeeID WHERE EmployeeID=@id`);
        if (!result.recordset.length) return res.status(404).json({ message: 'Employee not found.' });
        res.json({ message: 'Employee updated successfully.' });
    } catch (error) { if (error.status) return res.status(error.status).json({ message: error.message }); if (error.number === 2627 || error.number === 2601) return res.status(409).json({ message: 'An employee with this email already exists.' }); if (error.number === 547) return res.status(400).json({ message: 'Select an existing department.' }); console.error(error); res.status(500).json({ message: 'Unable to update employee.' }); }
});
app.delete('/api/employees/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid employee ID.' });
    try {
        const result = await (await connectDB()).request().input('id', sql.Int, Number(req.params.id)).query('DELETE FROM Employees OUTPUT DELETED.EmployeeID WHERE EmployeeID=@id');
        if (!result.recordset.length) return res.status(404).json({ message: 'Employee not found.' });
        res.json({ message: 'Employee deleted successfully.' });
    } catch (error) { console.error(error); res.status(500).json({ message: 'Unable to delete employee.' }); }
});

app.use('/api', (_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
app.use((error, _req, res, _next) => { console.error(error); res.status(400).json({ message: 'Invalid request.' }); });
if (require.main === module) {
    const port = Number(process.env.PORT) || 5000;
    app.listen(port, () => console.log(`Employee Management API listening on port ${port}`));
}
module.exports = app;
