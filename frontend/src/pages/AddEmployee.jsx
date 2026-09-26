import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AddEmployee() {
  const navigate = useNavigate();

  const [employee, setEmployee] = useState({
    name: '',
    email: '',
    department: '',
    position: '',
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setEmployee({
      ...employee,
      [name]: value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch('http://localhost:5000/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(employee),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Failed to add employee');
        return;
      }

      alert(data.message || 'Employee added successfully!');

      navigate('/employees');

    } catch (error) {
      console.error('Error adding employee:', error);
      alert('Cannot connect to the server. Make sure the backend is running.');
    }
  };

  return (
    <div className="add-employee-page">
      <h1>Add Employee</h1>
      <p>Create a new employee record.</p>

      <form className="employee-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter employee name"
            value={employee.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Email</label>

          <input
            type="email"
            name="email"
            placeholder="Enter employee email"
            value={employee.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Department</label>

          <select
            name="department"
            value={employee.department}
            onChange={handleChange}
            required
          >
            <option value="">Select department</option>
            <option value="IT">IT</option>
            <option value="Human Resources">Human Resources</option>
            <option value="Finance">Finance</option>
          </select>
        </div>

        <div className="form-group">
          <label>Position</label>

          <input
            type="text"
            name="position"
            placeholder="Enter position"
            value={employee.position}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit">Add Employee</button>
      </form>
    </div>
  );
}

export default AddEmployee;