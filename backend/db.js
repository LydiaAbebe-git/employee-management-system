const sql = require('mssql/msnodesqlv8');

const config = {
    connectionString:
        'Driver={ODBC Driver 17 for SQL Server};Server=LYDIA;Database=EmployeeManagementDB;Trusted_Connection=Yes;'
};

const connectDB = async () => {
    try {
        await sql.connect(config);
        console.log('Connected to SQL Server successfully!');
    } catch (error) {
        console.error('Database connection failed:', error);
    }
};

module.exports = { sql, connectDB };