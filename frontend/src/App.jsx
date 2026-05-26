import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";
import { ThemeProvider } from "./context/ThemeProvider";

import Footer from "./components/footer";
import Navbar from "./components/navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ScrollToTop from "./components/ScrollToTop";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Complaints from "./pages/Complaints";

import AdminLayout from "./pages/dashboard/admin/AdminLayout";
import AdminOverview from "./pages/dashboard/admin/AdminOverview";
import AdminComplaintsPage from "./pages/dashboard/admin/AdminComplaintsPage";
import AdminCategoriesPage from "./pages/dashboard/admin/AdminCategoriesPage";
import AdminAssignmentsPage from "./pages/dashboard/admin/AdminAssignmentsPage";

import StaffLayout from "./pages/dashboard/staff/StaffLayout";
import StaffOverview from "./pages/dashboard/staff/StaffOverview";
import StaffComplaintsPage from "./pages/dashboard/staff/StaffComplaintsPage";

import UserLayout from "./pages/dashboard/user/UserLayout";
import UserOverview from "./pages/dashboard/user/UserOverview";
import UserComplaintsPage from "./pages/dashboard/user/UserComplaintsPage";
import UserNewComplaintPage from "./pages/dashboard/user/UserNewComplaintPage";

import ComplaintDetailPage from "./pages/dashboard/ComplaintDetailPage";
import AdminUsersPage from "./pages/dashboard/admin/AdminUsersPage";

// Layout function - App.jsx mai banako
function Layout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Login - NO navbar/footer */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/admin/dashboard" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="complaints" element={<AdminComplaintsPage />} />
            <Route path="complaints/:id" element={<ComplaintDetailPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="assignments" element={<AdminAssignmentsPage />} />
            <Route path="/admin/dashboard/users" element={<AdminUsersPage />} />
          </Route>

          <Route path="/staff/dashboard" element={<StaffLayout />}>
            <Route index element={<StaffOverview />} />
            <Route path="complaints" element={<StaffComplaintsPage />} />
            <Route path="complaints/:id" element={<ComplaintDetailPage />} />
          </Route>

          <Route path="/user/dashboard" element={<UserLayout />}>
            <Route index element={<UserOverview />} />
            <Route path="complaints/new" element={<UserNewComplaintPage />} />
            <Route path="complaints/:id" element={<ComplaintDetailPage />} />
            <Route path="complaints" element={<UserComplaintsPage />} />
          </Route>

          {/* Other pages - WITH navbar/footer */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/complaints" element={<Complaints />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
