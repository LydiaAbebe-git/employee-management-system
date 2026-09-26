USE EmployeeManagementDB;
GO

CREATE VIEW vw_EmployeeDetails
AS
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

SELECT * FROM vw_EmployeeDetails;
GO