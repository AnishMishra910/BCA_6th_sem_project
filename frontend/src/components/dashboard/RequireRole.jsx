import { Navigate, useLocation } from "react-router-dom";

const roleHome = {
  ADMIN: "/admin/dashboard",
  STAFF: "/staff/dashboard",
  USER: "/user/dashboard",
};

export default function RequireRole({ allow, children }) {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!role || !allow.includes(role)) {
    const target = roleHome[role] || "/";
    return <Navigate to={target} replace />;
  }

  return children;
}
