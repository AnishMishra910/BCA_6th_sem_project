import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, AlertCircle, ExternalLink, LogOut } from "lucide-react";
import { useTheme } from "../../context/ThemeProvider";
import ModeToggle from "../ModeToggle";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardShell({ badge, navItems, children }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const shellBg = isDark
    ? "bg-gray-950 text-gray-100 min-h-screen"
    : "bg-gray-50 text-gray-900 min-h-screen";

  const sidebarClass = isDark
    ? "bg-gray-900/95 border-gray-800 backdrop-blur-2xl"
    : "bg-white/95 border-gray-200 shadow-2xl backdrop-blur-2xl";

  // Link styling
  const getLinkClass = (isActive) => `
    group flex items-center gap-3 px-5 py-3.5 rounded-2xl text-sm font-medium transition-all duration-300
    ${
      isActive
        ? isDark
          ? "bg-red-600 text-white shadow-lg shadow-red-500/30"
          : "bg-red-600 text-white shadow-lg shadow-red-500/30"
        : isDark
          ? "text-gray-300 hover:bg-gray-800 hover:text-white"
          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
    }
  `;

  return (
    <div className={shellBg}>
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden md:flex w-72 flex-col border-r ${sidebarClass} sticky top-0 h-screen`}
        >
          {/* Logo */}
          <div className="p-6 border-b border-inherit">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-red-600 flex items-center justify-center shadow-xl transition-transform group-hover:rotate-12">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <span
                  className={`font-bold text-2xl tracking-tighter ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  Complaint<span className="text-red-500">Hub</span>
                </span>
                <p
                  className={`text-xs uppercase tracking-widest mt-0.5 ${isDark ? "text-gray-500" : "text-gray-500"}`}
                >
                  {badge} Portal
                </p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => getLinkClass(isActive)}
                >
                  <Icon className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="p-5 border-t border-inherit space-y-3">
            <Link
              to="/"
              className={`flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-sm font-medium border transition-all hover:scale-105 ${
                isDark
                  ? "border-gray-700 text-gray-300 hover:bg-gray-800"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <ExternalLink className="w-4 h-4" />
              View Public Site
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header
            className={`sticky top-0 z-40 border-b backdrop-blur-2xl transition-all ${
              isDark
                ? "bg-gray-950/90 border-gray-800"
                : "bg-white/90 border-gray-200"
            }`}
          >
            <div className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-4">
                {/* Mobile Menu Button */}
                <button
                  onClick={() => setSidebarOpen(true)}
                  className={`md:hidden p-3 rounded-2xl transition-colors ${
                    isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"
                  }`}
                >
                  <Menu
                    className={`w-6 h-6 ${isDark ? "text-white" : "text-gray-900"}`}
                  />
                </button>

                <div>
                  <p
                    className={`text-xs tracking-[1px] uppercase ${isDark ? "text-gray-500" : "text-gray-500"}`}
                  >
                    Welcome back
                  </p>
                  <p
                    className={`font-semibold text-lg ${isDark ? "text-white" : "text-gray-900"}`}
                  >
                    {badge}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <ModeToggle />
                <button
                  onClick={handleLogout}
                  className={`hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                    isDark
                      ? "bg-red-600/10 text-red-400 hover:bg-red-600/20"
                      : "bg-red-50 text-red-700 hover:bg-red-100"
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />

            {/* Mobile Drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`fixed inset-y-0 left-0 z-50 w-80 max-w-[90vw] flex flex-col ${sidebarClass} md:hidden`}
            >
              {/* Mobile Header */}
              <div className="flex items-center justify-between p-6 border-b border-inherit">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-red-600 flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-bold text-2xl tracking-tighter text-red-600">
                    ComplaintHub
                  </span>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Mobile Navigation */}
              <nav className="flex-1 p-5 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) => getLinkClass(isActive)}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      {item.label}
                    </NavLink>
                  );
                })}
              </nav>

              {/* Mobile Bottom */}
              <div className="p-6 border-t border-inherit space-y-3">
                <Link
                  to="/"
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-sm font-medium border transition-all ${
                    isDark
                      ? "border-gray-700 text-gray-300 hover:bg-gray-800"
                      : "border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <ExternalLink className="w-4 h-4" />
                  View Public Site
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
