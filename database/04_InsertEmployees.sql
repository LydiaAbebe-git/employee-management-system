USE EmployeeManagementDB;
GO

INSERT INTO Employees
    (FirstName, LastName, Email, DepartmentID, Position, HireDate, Status)
VALUES
    ('Sarah', 'Johnson', 'sarah@example.com', 2, 'HR Manager', '2023-01-15', 'Active'),
    ('Michael', 'Smith', 'michael@example.com', 1, 'Software Developer', '2023-03-20', 'Active'),
    ('Emily', 'Davis', 'emily@example.com', 3, 'Accountant', '2022-08-10', 'Active'),
    ('David', 'Brown', 'david@example.com', 3, 'Financial Analyst', '2024-02-05', 'Active'),
    ('James', 'Wilson', 'james@example.com', 1, 'System Administrator', '2022-11-18', 'Active'),
    ('Anna', 'Taylor', 'anna@example.com', 2, 'HR Assistant', '2024-06-12', 'Active');
GO

SELECT * FROM Employees;
GO

SELECT
    E.EmployeeID,
    E.FirstName + ' ' + E.LastName AS EmployeeName,
    E.Email,
    D.DepartmentName,
    E.Position,
    E.HireDate,
    E.Status
FROM Employees E
INNER JOIN Departments D
    ON E.DepartmentID = D.DepartmentID;
GO