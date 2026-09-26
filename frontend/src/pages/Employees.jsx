import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [department, setDepartment] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:5000/api/employees')
      .then((response) => response.json())
      .then((data) => {
        setEmployees(data);
      })
      .catch((error) => {
        console.error('Error fetching employees:', error);
      });
  }, []);

  const filteredEmployees = employees.filter((employee) => {
    const fullName =
      `${employee.FirstName} ${employee.LastName}`.toLowerCase();

    const email = employee.Email?.toLowerCase() || '';

    const matchesSearch =
      fullName.includes(searchTerm.toLowerCase()) ||
      email.includes(searchTerm.toLowerCase());

    const matchesDepartment =
      department === '' || employee.Department === department;

    return matchesSearch && matchesDepartment;
  });

  return (
    <div className="employees-page">
      <div className="page-header">
        <div>
          <h1>Employees</h1>
          <p>Manage your company employees</p>
        </div>

        <Link to="/add-employee">
          Add Employee
        </Link>
      </div>

      <div className="employee-filters">
        <input
          type="text"
          placeholder="Search employees..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <select
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
        >
          <option value="">All Departments</option>
          <option value="IT">IT</option>
          <option value="HR">Human Resources</option>
          <option value="Finance">Finance</option>
        </select>
      </div>

      <div className="employee-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Position</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.map((employee) => (
              <tr key={employee.EmployeeID}>
                <td>
                  {employee.FirstName} {employee.LastName}
                </td>

                <td>{employee.Email}</td>

                <td>{employee.Department}</td>

                <td>{employee.Position}</td>

                <td>
                  <button
                    onClick={() =>
                      navigate(`/employees/${employee.EmployeeID}`)
                    }
                  >
                    Edit
                  </button>

                  <button
  onClick={async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.FirstName} ${employee.LastName}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/employees/${employee.EmployeeID}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete employee');
      }

      setEmployees(
        employees.filter(
          (item) => item.EmployeeID !== employee.EmployeeID
        )
      );

      alert('Employee deleted successfully!');
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert('Failed to delete employee.');
    }
  }}
>
  Delete
</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Employees;