\# Employee Management System



A full-stack Employee Management System built with \*\*React, Node.js, Express, and Microsoft SQL Server\*\*.



The system allows administrators to manage employee records through a simple web interface, including adding, viewing, editing, searching, and deleting employees.



\## Features



\* 📊 Employee management dashboard

\* 👥 View all employees

\* ➕ Add new employees

\* ✏️ Edit employee information

\* 🗑️ Delete employees

\* 🔍 Search employees by name or email

\* 🏢 Filter employees by department

\* 🗄️ SQL Server database

\* 🔗 REST API built with Express

\* 💻 Responsive and clean user interface



\## Technologies Used



\### Frontend



\* React

\* Vite

\* React Router

\* CSS



\### Backend



\* Node.js

\* Express.js

\* CORS

\* Microsoft SQL Server

\* `mssql`

\* `msnodesqlv8`



\### Database



\* Microsoft SQL Server

\* SQL

\* Stored Procedures

\* Views

\* Foreign Keys

\* Relational Database Design



\## Project Structure



```text

employee-management-system/

│

├── backend/

│   ├── db.js

│   ├── package.json

│   ├── package-lock.json

│   └── server.js

│

├── database/

│   ├── 01\_CreateDatabase.sql

│   ├── 02\_CreateTables.sql

│   ├── 03\_InsertDepartments.sql

│   ├── 04\_InsertEmployees.sql

│   ├── 05\_Queries.sql

│   ├── 06\_Views.sql

│   └── 07\_StoredProcedures.sql

│

└── frontend/

&#x20;   ├── src/

&#x20;   │   ├── components/

&#x20;   │   │   ├── Navbar.jsx

&#x20;   │   │   ├── Sidebar.jsx

&#x20;   │   │   └── StatCard.jsx

&#x20;   │   │

&#x20;   │   ├── pages/

&#x20;   │   │   ├── AddEmployee.jsx

&#x20;   │   │   ├── Dashboard.jsx

&#x20;   │   │   ├── EmployeeDetails.jsx

&#x20;   │   │   └── Employees.jsx

&#x20;   │   │

&#x20;   │   ├── App.jsx

&#x20;   │   ├── main.jsx

&#x20;   │   └── style.css

&#x20;   │

&#x20;   ├── package.json

&#x20;   └── vite.config.js

```



\## Database



The system uses \*\*EmployeeManagementDB\*\* in Microsoft SQL Server.



\### Main Tables



\* `Employees`

\* `Departments`



Each employee is connected to a department using a foreign key relationship.



The database also includes:



\* Sample employee data

\* SQL queries

\* Views

\* Stored procedures



\## REST API



The Express backend provides the following endpoints:



| Method | Endpoint             | Description        |

| ------ | -------------------- | ------------------ |

| GET    | `/api/employees`     | Get all employees  |

| GET    | `/api/employees/:id` | Get one employee   |

| POST   | `/api/employees`     | Add an employee    |

| PUT    | `/api/employees/:id` | Update an employee |

| DELETE | `/api/employees/:id` | Delete an employee |



\## How to Run



\### 1. Clone the repository



```bash

git clone https://github.com/LydiaAbebe-git/employee-management-system.git

cd employee-management-system

```



\### 2. Set up the database



Open \*\*SQL Server Management Studio\*\* and run the SQL files in the `database` folder in order:



```text

01\_CreateDatabase.sql

02\_CreateTables.sql

03\_InsertDepartments.sql

04\_InsertEmployees.sql

05\_Queries.sql

06\_Views.sql

07\_StoredProcedures.sql

```



\### 3. Start the backend



Open a terminal:



```bash

cd backend

npm install

node server.js

```



The API will run at:



```text

http://localhost:5000

```



\### 4. Start the frontend



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Then open the local Vite URL shown in the terminal.



\## API Connection



The backend connects to SQL Server using Windows Authentication through `msnodesqlv8`.



The database configuration is located in:



```text

backend/db.js

```



\## Future Improvements



Possible future additions include:



\* Employee profile photos

\* Authentication and login

\* Role-based access

\* Department management

\* Employee statistics

\* Pagination

\* Better form validation

\* Deployment to a cloud platform



\## Author



\*\*Lydia Abebe\*\*



Software Engineering Student



GitHub: \[LydiaAbebe-git](https://github.com/LydiaAbebe-git)



