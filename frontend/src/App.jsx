import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import AddEmployee from "./pages/AddEmployee";
import EmployeeDetails from "./pages/EmployeeDetails";

function App() {
    return (
        <BrowserRouter>
            <div className="app">
                <Sidebar />

                <div className="main-content">
                    <Navbar />

                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/employees" element={<Employees />} />
                        <Route path="/add-employee" element={<AddEmployee />} />
                        <Route
                            path="/employees/:id"
                            element={<EmployeeDetails />}
                        />
                    </Routes>
                </div>
            </div>
        </BrowserRouter>
    );
}

export default App;