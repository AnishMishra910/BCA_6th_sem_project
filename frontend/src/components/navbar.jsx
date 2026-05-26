import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  AlertCircle,
  ChevronRight,
  Home,
  FileText,
  Info,
  Mail,
} from "lucide-react";
import { useTheme } from "../context/ThemeProvider";
import ModeToggle from "./ModeToggle";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { name: "Home", path: "/", icon: Home },
  { name: "Complaints", path: "/complaints", icon: FileText },
  { name: "About", path: "/about", icon: Info },
  { name: "Contact", path: "/contact", icon: Mail },
];

function dashboardPathForRole(role) {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "STAFF") return "/staff/dashboard";
  if (role === "USER") return "/user/dashboard";
  return null;
}

export default function Navbar() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const location = useLocation();
  const navigate = useNavigate();

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const userRole =
    typeof window !== "undefined" ? localStorage.getItem("role") : null;
  const dashboardHref =
    token && userRole ? dashboardPathForRole(userRole) : null;

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // ── Tubelight States ──
  const navRefs = useRef([]);
  const containerRef = useRef(null);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0 });

  const activePath = location.pathname;
  const activeIndex = navLinks.findIndex((link) => link.path === activePath);

  const movePillTo = (idx) => {
    const el = navRefs.current[idx];
    const container = containerRef.current;
    if (!el || !container) return;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    setPillStyle({ left: eRect.left - cRect.left, width: eRect.width });
  };

  const handleNavClick = (index) => movePillTo(index);

  // Snap pill on route change
  useEffect(() => {
    const idx = activeIndex >= 0 ? activeIndex : 0;
    const timer = setTimeout(() => movePillTo(idx), 50);
    return () => clearTimeout(timer);
  }, [activeIndex]);

  // Scroll detection — only for bg blur, NOT for hiding
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const menuVariants = {
    closed: { x: "100%" },
    open: { x: 0, transition: { type: "spring", stiffness: 300, damping: 30 } },
  };

  const itemVariants = {
    closed: { opacity: 0, x: 30 },
    open: (i) => ({
      opacity: 1,
      x: 0,
      transition: { delay: i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    }),
  };

  return (
    <>
      {/* ── Navbar — always fixed, never hides ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? isDark
              ? "bg-gray-950/92 backdrop-blur-xl border-b border-gray-800/70 shadow-xl"
              : "bg-white/96 backdrop-blur-xl border-b border-gray-200/80 shadow-lg"
            : isDark
              ? "bg-gray-950/60 backdrop-blur-lg"
              : "bg-white/75 backdrop-blur-md"
        }`}
      >
        <div className="container mx-auto px-4">
          <nav className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5">
              <motion.div
                whileHover={{ scale: 1.12, rotate: 8 }}
                whileTap={{ scale: 0.95 }}
                className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shadow-lg"
              >
                <AlertCircle className="w-6 h-6 text-white" />
              </motion.div>
              <span
                className={`font-bold text-2xl tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}
              >
                Complaint<span className="text-red-600">Hub</span>
              </span>
            </Link>

            {/* Desktop — Tubelight nav */}
            <div
              ref={containerRef}
              className={`hidden md:flex items-center gap-1.5 py-1.5 px-2 rounded-full relative ring-1 ${
                isDark
                  ? "bg-gray-900/60 ring-gray-700/60 backdrop-blur-lg"
                  : "bg-white/75 ring-gray-200/70 backdrop-blur-lg"
              }`}
            >
              {/* Tubelight — top beam only, no pill background */}
              <motion.div
                className="absolute top-0 h-[2px] pointer-events-none z-10"
                animate={{
                  left: (pillStyle.left || 0) + 10,
                  width: Math.max((pillStyle.width || 0) - 20, 0),
                }}
                transition={{ type: "spring", stiffness: 340, damping: 28 }}
              >
                {/* Glowing line */}
                <div className="w-full h-full bg-gradient-to-r from-transparent via-red-400 to-transparent rounded-full opacity-70" />
                {/* Downward bloom — softened */}
                <div
                  style={{
                    position: "absolute",
                    top: "0px",
                    left: "-10px",
                    right: "-10px",
                    height: "28px",
                    background:
                      "radial-gradient(ellipse at 50% 0%, rgba(220,38,38,0.28) 0%, transparent 75%)",
                    filter: "blur(8px)",
                  }}
                />
              </motion.div>

              {/* Links */}
              {navLinks.map((link, index) => (
                <Link
                  key={link.name}
                  to={link.path}
                  ref={(el) => (navRefs.current[index] = el)}
                  onClick={() => handleNavClick(index)}
                  className={`relative px-6 py-2.5 text-sm font-medium rounded-full transition-colors duration-200 z-10 ${
                    activePath === link.path
                      ? isDark
                        ? "text-white font-semibold"
                        : "text-gray-900 font-semibold"
                      : isDark
                        ? "text-gray-400 hover:text-gray-200"
                        : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Desktop actions */}
            <div className="hidden md:flex items-center gap-3">
              <ModeToggle />
              {dashboardHref ? (
                <>
                  <Link to={dashboardHref}>
                    <motion.button
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.96 }}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-300 text-sm cursor-pointer border bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-700"
                    >
                      Dashboard <ChevronRight className="h-4 w-4" />
                    </motion.button>
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className={`text-sm font-medium px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                      isDark
                        ? "text-gray-300 hover:bg-gray-800"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <Link to="/login">
                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.96 }}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-300 text-sm cursor-pointer border bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-700"
                  >
                    Sign In <ChevronRight className="h-4 w-4" />
                  </motion.button>
                </Link>
              )}
            </div>

            {/* Mobile toggle */}
            <motion.button
              whileTap={{ scale: 0.92 }}
              className={`md:hidden p-2.5 rounded-lg transition-colors ${
                isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"
              }`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isMobileMenuOpen ? (
                  <motion.span
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <X
                      className={`h-6 w-6 ${isDark ? "text-white" : "text-gray-900"}`}
                    />
                  </motion.span>
                ) : (
                  <motion.span
                    key="open"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Menu
                      className={`h-6 w-6 ${isDark ? "text-white" : "text-gray-900"}`}
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </nav>
        </div>
      </header>

      {/* ── Mobile Overlay ── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Mobile Drawer ── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="drawer"
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className={`fixed inset-y-0 right-0 z-50 w-80 max-w-[85vw] md:hidden flex flex-col
              ${isDark ? "bg-gray-950/98" : "bg-white/98"} backdrop-blur-xl shadow-2xl border-l ${
                isDark ? "border-gray-800" : "border-gray-200"
              }`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between p-5 border-b ${isDark ? "border-gray-800" : "border-gray-200"}`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
                  <AlertCircle
                    className="w-4.5 h-4.5 text-white"
                    style={{ width: "18px", height: "18px" }}
                  />
                </div>
                <span
                  className={`font-bold text-lg ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  Complaint<span className="text-red-600">Hub</span>
                </span>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`p-2 rounded-xl transition-colors ${isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"}`}
              >
                <X
                  className={`h-5 w-5 ${isDark ? "text-white" : "text-gray-900"}`}
                />
              </motion.button>
            </div>

            {/* Nav links */}
            <div className="flex flex-col p-4 space-y-1 flex-1">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.name}
                  variants={itemVariants}
                  custom={i}
                  initial="closed"
                  animate="open"
                >
                  <Link
                    to={link.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      activePath === link.path
                        ? isDark
                          ? "bg-gray-800 text-white border border-gray-700"
                          : "bg-gray-100 text-gray-900 border border-gray-200"
                        : isDark
                          ? "text-gray-300 hover:bg-gray-800/70 hover:text-white"
                          : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <link.icon
                      className="h-4.5 w-4.5 flex-shrink-0"
                      style={{ width: "18px", height: "18px" }}
                    />
                    {link.name}
                    {activePath === link.path && (
                      <motion.div
                        layoutId="mobile-active-dot"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-gray-500"
                      />
                    )}
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            <div
              className={`p-5 border-t ${isDark ? "border-gray-800" : "border-gray-200"} space-y-3`}
            >
              <div className="flex justify-center mb-2">
                <ModeToggle />
              </div>
              {dashboardHref ? (
                <>
                  <Link
                    to={dashboardHref}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full py-3.5 border border-gray-300 dark:border-gray-700 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 font-medium rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer text-sm"
                    >
                      Dashboard <ChevronRight className="h-4 w-4" />
                    </motion.button>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      logout();
                    }}
                    className={`w-full py-3 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                      isDark
                        ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full py-3.5 border border-gray-300 dark:border-gray-700 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 font-medium rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    Sign In <ChevronRight className="h-4 w-4" />
                  </motion.button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer */}
      <div className="h-16 md:h-20" />
    </>
  );
}
