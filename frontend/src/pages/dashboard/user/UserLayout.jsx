import { Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, PlusCircle } from "lucide-react";
import DashboardShell from "../../../components/dashboard/DashboardShell";
import RequireRole from "../../../components/dashboard/RequireRole";
import { ComplaintsRealtimeProvider } from "../../../context/ComplaintsRealtimeContext";

/* ─── keyframes injection ──────────────────────────────────────────────── */
const LAYOUT_STYLES = `
@keyframes pageFadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes layoutFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
.layout-fade-in {
  animation: layoutFadeIn .3s ease both;
}
.page-enter {
  animation: pageFadeUp .38s cubic-bezier(.22,1,.36,1) both;
}
`;

function injectLayoutStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("userlayout-styles")) return;
  const el = document.createElement("style");
  el.id = "userlayout-styles";
  el.textContent = LAYOUT_STYLES;
  document.head.appendChild(el);
}

const navItems = [
  {
    to: "/user/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/user/dashboard/complaints",
    label: "My Complaints",
    icon: FileText,
  },
  {
    to: "/user/dashboard/complaints/new",
    label: "New Complaint",
    icon: PlusCircle,
  },
];

export default function UserLayout() {
  injectLayoutStyles();

  const location = useLocation();

  return (
    <RequireRole allow={["USER"]}>
      <DashboardShell
        badge="Citizen"
        navItems={navItems}
        className="layout-fade-in"
      >
        <ComplaintsRealtimeProvider>
          <div
            key={location.pathname}
            className="page-enter min-h-[calc(100vh-4rem)]"
          >
            <Outlet />
          </div>
        </ComplaintsRealtimeProvider>
      </DashboardShell>
    </RequireRole>
  );
}
