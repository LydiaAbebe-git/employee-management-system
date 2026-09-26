import StatCard from '../components/StatCard';

function Dashboard() {
  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p>Welcome to the Employee Management System</p>

      <div className="stats-container">
        <StatCard title="Total Employees" value="25" />
        <StatCard title="Active Employees" value="21" />
        <StatCard title="Departments" value="5" />
      </div>
    </div>
  );
}

export default Dashboard;