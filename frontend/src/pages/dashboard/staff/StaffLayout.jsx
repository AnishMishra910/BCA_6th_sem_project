import { Outlet } from "react-router-dom";
import { LayoutDashboard, ClipboardList } from "lucide-react";
import DashboardShell from "../../../components/dashboard/DashboardShell";
import RequireRole from "../../../components/dashboard/RequireRole";
import { ComplaintsRealtimeProvider } from "../../../context/ComplaintsRealtimeContext";

const navItems = [
  {
    to: "/staff/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/staff/dashboard/complaints",
    label: "My Assignments",
    icon: ClipboardList, // Better icon for assignments
  },
];

export default function StaffLayout() {
  return (
    <RequireRole allow={["STAFF"]}>
      <DashboardShell badge="Staff" navItems={navItems}>
        <ComplaintsRealtimeProvider>
          <Outlet />
        </ComplaintsRealtimeProvider>
      </DashboardShell>
    </RequireRole>
  );
}
