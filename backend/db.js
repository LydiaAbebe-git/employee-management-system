const sql = require('mssql/msnodesqlv8');

// Preserve the original local Windows-auth connection. Deployments can override it
// without putting usernames or passwords in source control.
const connectionString = process.env.DB_CONNECTION_STRING ||
    'Driver={ODBC Driver 17 for SQL Server};Server=LYDIA;Database=EmployeeManagementDB;Trusted_Connection=Yes;';
let poolPromise;

function connectDB() {
    if (!poolPromise) poolPromise = sql.connect({ connectionString });
    return poolPromise;
}

module.exports = { sql, connectDB };
