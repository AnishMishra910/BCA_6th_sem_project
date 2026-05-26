import { Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  ClipboardList,
  Users,
} from "lucide-react";
import DashboardShell from "../../../components/dashboard/DashboardShell";
import RequireRole from "../../../components/dashboard/RequireRole";
import { ComplaintsRealtimeProvider } from "../../../context/ComplaintsRealtimeContext";

const navItems = [
  {
    to: "/admin/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/admin/dashboard/complaints",
    label: "All Complaints",
    icon: FileText,
  },
  {
    to: "/admin/dashboard/categories",
    label: "Categories",
    icon: FolderTree,
  },
  {
    to: "/admin/dashboard/assignments",
    label: "Assignments",
    icon: ClipboardList,
  },
  {
    to: "/admin/dashboard/users",
    label: "Users",
    icon: Users,
  },
];

export default function AdminLayout() {
  return (
    <RequireRole allow={["ADMIN"]}>
      <DashboardShell badge="Administrator" navItems={navItems}>
        <ComplaintsRealtimeProvider>
          <Outlet />
        </ComplaintsRealtimeProvider>
      </DashboardShell>
    </RequireRole>
  );
}
