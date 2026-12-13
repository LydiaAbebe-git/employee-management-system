# Northstar People

A responsive employee management workspace built with React, Vite, Express, and Microsoft SQL Server. Northstar People works with the existing `EmployeeManagementDB` database and manages its `Employees` and `Departments` records.

## What’s included

- **People dashboard** — database-backed workforce totals, active and inactive counts, department distribution, and recent hires.
- **Employee directory** — search by name, email, or role; filter by department, job title, and employment status; sort columns and move through paginated results.
- **Employee profiles** — create, view, update, and delete employee records, including department, hire date, and status.
- **Department management** — add, rename, and remove departments, view team sizes, and prevent removal while employees are assigned.
- **Workspace experience** — responsive collapsible navigation, global people search, recent-hire panel, loading and empty states, and clear error feedback.
- **SQL Server API** — parameterized queries, server-side validation, duplicate-email handling, and database-backed aggregates.

## Technology

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, React Router, CSS |
| Backend | Node.js, Express 5 |
| Database | Microsoft SQL Server, `mssql`, `msnodesqlv8` |

## Requirements

- Node.js 20.19+ or 22.12+
- Microsoft SQL Server with `EmployeeManagementDB`
- On Windows, ODBC Driver 17 for SQL Server and a Windows account with database access

## Run locally

### 1. Configure SQL Server

The backend defaults to the original Windows-authenticated connection: server `LYDIA`, database `EmployeeManagementDB`. If your SQL Server uses another server or instance name, set `DB_CONNECTION_STRING` in the backend terminal before starting it:

```powershell
$env:DB_CONNECTION_STRING = 'Driver={ODBC Driver 17 for SQL Server};Server=YOUR_SERVER_OR_INSTANCE;Database=EmployeeManagementDB;Trusted_Connection=Yes;'
```

Use the authentication method configured for your SQL Server. Keep connection details private and never commit credentials.

### 2. Start the API

```powershell
cd backend
npm.cmd install
npm.cmd start
```

The API listens at `http://localhost:5000`. Check the database connection at `http://localhost:5000/api/health`.

### 3. Start the frontend

In a second terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open the Vite URL shown in the terminal. The frontend uses `http://localhost:5000/api` by default. Set `VITE_API_URL` before starting Vite to use another API URL. If the frontend runs from an origin other than `http://localhost:5173` or `http://localhost:5174`, set `CORS_ORIGIN` on the backend to a comma-separated list of allowed origins.

## Database setup

The app is designed to use the existing `EmployeeManagementDB`. **Do not rerun the setup or sample-data scripts against a populated database.** The insert scripts are not idempotent.

For a new, empty database only, the initial setup scripts are:

1. `database/01_CreateDatabase.sql`
2. `database/02_CreateTables.sql`
3. `database/03_InsertDepartments.sql`
4. `database/04_InsertEmployees.sql`

`05_Queries.sql` contains example queries. `06_Views.sql` creates a view. `07_StoredProcedures.sql` creates procedures and also includes executable examples that insert, update, and delete records; review it carefully before running it.

## API reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check SQL Server connectivity |
| `GET` | `/api/dashboard` | Workforce totals, department counts, and recent hires |
| `GET` | `/api/employees` | Search, filter, sort, and paginate employees |
| `GET` | `/api/employees/:id` | Get an employee profile |
| `POST` | `/api/employees` | Create an employee |
| `PUT` | `/api/employees/:id` | Update an employee |
| `DELETE` | `/api/employees/:id` | Delete an employee |
| `GET` | `/api/positions` | List job titles for directory filters |
| `GET` | `/api/departments` | List departments and employee counts |
| `POST` | `/api/departments` | Create a department |
| `PUT` | `/api/departments/:id` | Rename a department |
| `DELETE` | `/api/departments/:id` | Delete an unused department |

Employee listing supports `search`, `departmentId`, `position`, `status`, `sort`, `direction`, `page`, and `pageSize`. Department deletion returns a conflict if employees are still assigned.

## Development checks

```powershell
cd frontend
npm.cmd run build
npm.cmd run lint
cd ../backend
npm.cmd run check
```

These checks do not require SQL Server. Live API requests do.

## Current scope

The existing database has no user accounts, roles, or audit-event tables. This application does not provide sign-in or role-based access, and its recent activity view reflects recent hires. Add authentication and an audit trail before using it for a broader or externally accessible deployment.
