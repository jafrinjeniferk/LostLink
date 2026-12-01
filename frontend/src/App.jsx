import { BrowserRouter, Routes, Route } from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/DashBoard";
import ReportItem from "./pages/ReportItem";
import Items from "./pages/Items";
import ItemDetails from "./pages/ItemDetails";
import MyClaims from "./pages/MyClaims";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/report-item" element={<ReportItem />} />
                <Route path="/items" element={<Items />} />
                <Route path="/items/:id" element={<ItemDetails />} />
                <Route path="/my-claims" element={<MyClaims />} />

                <Route
                    path="/admin-dashboard"
                    element={<AdminDashboard />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;