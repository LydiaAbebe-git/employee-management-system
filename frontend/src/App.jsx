import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import AddEmployee from "./pages/AddEmployee";
import EmployeeDetails from "./pages/EmployeeDetails";
import Departments from './pages/Departments';

function Workspace() {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();
    const titles = { '/': ['Dashboard', 'A clear view of your people and organization.'], '/employees': ['People', 'Manage your employee directory.'], '/add-employee': ['Add employee', 'Create a new employee record.'], '/departments': ['Departments', 'Organize teams and see how they are growing.'] };
    const title = location.pathname.startsWith('/employees/') ? ['Employee profile', 'Review and update employee information.'] : titles[location.pathname] || titles['/'];
    return <div className={`app ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} onToggle={() => setCollapsed(!collapsed)} />
        {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
        <div className="main-content">
            <Navbar title={title[0]} onMenu={() => setMobileOpen(!mobileOpen)} />
            <main className="page-content"><Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/employees" element={<Employees />} />
                <Route path="/add-employee" element={<AddEmployee />} />
                <Route path="/employees/:id" element={<EmployeeDetails />} />
                <Route path="/departments" element={<Departments />} />
                <Route path="*" element={<Dashboard />} />
            </Routes></main>
            <footer className="app-footer">People operations, made clearer <span>•</span> Employee Management</footer>
        </div>
    </div>;
}

function App() {
    return (
        <BrowserRouter><Workspace /></BrowserRouter>
    );
}

export default App;
