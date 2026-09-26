USE EmployeeManagementDB;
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

SELECT
    E.EmployeeID,
    E.FirstName + ' ' + E.LastName AS EmployeeName,
    E.Email,
    D.DepartmentName,
    E.Position
FROM Employees E
INNER JOIN Departments D
    ON E.DepartmentID = D.DepartmentID
WHERE D.DepartmentName = 'IT';
GO

SELECT
    E.EmployeeID,
    E.FirstName + ' ' + E.LastName AS EmployeeName,
    D.DepartmentName,
    E.Position
FROM Employees E
INNER JOIN Departments D
    ON E.DepartmentID = D.DepartmentID
WHERE E.Status = 'Active';
GO

SELECT
    D.DepartmentName,
    COUNT(E.EmployeeID) AS EmployeeCount
FROM Departments D
LEFT JOIN Employees E
    ON D.DepartmentID = E.DepartmentID
GROUP BY D.DepartmentName;
GO

SELECT
    E.EmployeeID,
    E.FirstName + ' ' + E.LastName AS EmployeeName,
    E.Email,
    D.DepartmentName,
    E.Position
FROM Employees E
INNER JOIN Departments D
    ON E.DepartmentID = D.DepartmentID
WHERE E.FirstName LIKE '%Sarah%'
   OR E.LastName LIKE '%Sarah%';
GO

