USE EmployeeManagementDB;
GO

CREATE PROCEDURE sp_GetAllEmployees
AS
BEGIN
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
END;
GO

EXEC sp_GetAllEmployees;
GO

CREATE PROCEDURE sp_SearchEmployees
    @SearchTerm VARCHAR(100)
AS
BEGIN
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
        ON E.DepartmentID = D.DepartmentID
    WHERE E.FirstName LIKE '%' + @SearchTerm + '%'
       OR E.LastName LIKE '%' + @SearchTerm + '%';
END;
GO

EXEC sp_SearchEmployees @SearchTerm = 'Sarah';
GO

CREATE PROCEDURE sp_AddEmployee
    @FirstName VARCHAR(50),
    @LastName VARCHAR(50),
    @Email VARCHAR(100),
    @DepartmentID INT,
    @Position VARCHAR(100),
    @HireDate DATE,
    @Status VARCHAR(20)
AS
BEGIN
    INSERT INTO Employees
        (FirstName, LastName, Email, DepartmentID, Position, HireDate, Status)
    VALUES
        (@FirstName, @LastName, @Email, @DepartmentID, @Position, @HireDate, @Status);
END;
GO

EXEC sp_AddEmployee
    @FirstName = 'Daniel',
    @LastName = 'Thomas',
    @Email = 'daniel@example.com',
    @DepartmentID = 1,
    @Position = 'Network Engineer',
    @HireDate = '2025-01-10',
    @Status = 'Active';
GO

SELECT * FROM vw_EmployeeDetails;
GO

CREATE PROCEDURE sp_UpdateEmployee
    @EmployeeID INT,
    @FirstName VARCHAR(50),
    @LastName VARCHAR(50),
    @Email VARCHAR(100),
    @DepartmentID INT,
    @Position VARCHAR(100),
    @HireDate DATE,
    @Status VARCHAR(20)
AS
BEGIN
    UPDATE Employees
    SET
        FirstName = @FirstName,
        LastName = @LastName,
        Email = @Email,
        DepartmentID = @DepartmentID,
        Position = @Position,
        HireDate = @HireDate,
        Status = @Status
    WHERE EmployeeID = @EmployeeID;
END;
GO
EXEC sp_UpdateEmployee
    @EmployeeID = 7,
    @FirstName = 'Daniel',
    @LastName = 'Thomas',
    @Email = 'daniel@example.com',
    @DepartmentID = 1,
    @Position = 'Senior Network Engineer',
    @HireDate = '2025-01-10',
    @Status = 'Active';
GO

SELECT * 
FROM vw_EmployeeDetails
WHERE EmployeeID = 7;
GO

CREATE PROCEDURE sp_DeleteEmployee
    @EmployeeID INT
AS
BEGIN
    DELETE FROM Employees
    WHERE EmployeeID = @EmployeeID;
END;
GO
EXEC sp_DeleteEmployee
    @EmployeeID = 7;
GO

SELECT * 
FROM vw_EmployeeDetails;
GO

