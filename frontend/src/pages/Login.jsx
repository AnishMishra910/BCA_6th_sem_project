// Login.jsx - Polished with smooth animations & micro-interactions

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeProvider";
import { API_BASE } from "../config/api";
import DemoCredentialsModal from "../components/DemoCredentialsModal";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  FileText,
  Users,
  Settings,
  AlertCircle,
  Zap,
} from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [focusedField, setFocusedField] = useState(null);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed");

      localStorage.setItem("token", data.data.token || data.data.access_token);

      const userRole = data.data.role;
      localStorage.setItem("role", String(userRole || "").toUpperCase());

      if (userRole === "ADMIN") navigate("/admin/dashboard");
      else if (userRole === "STAFF") navigate("/staff/dashboard");
      else navigate("/user/dashboard");
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCredential = (credential) => {
    // Map the role from credential to form role
    const roleMapping = {
      USER: "user",
      STAFF: "staff",
      ADMIN: "admin",
    };

    setEmail(credential.email);
    setPassword(credential.password);

    // If we can determine the role from the context, set it
    // Otherwise keep current selection
  };

  const roles = [
    {
      id: "user",
      name: "Citizen",
      icon: Users,
      desc: "File & track complaints",
      color: "blue",
    },
    {
      id: "staff",
      name: "Staff",
      icon: FileText,
      desc: "Review & process complaints",
      color: "orange",
    },
    {
      id: "admin",
      name: "Admin",
      icon: Settings,
      desc: "Full system control",
      color: "red",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 280, damping: 24 },
    },
  };

  const inputClass = (fieldName, extra = "") => {
    const isFocused = focusedField === fieldName;
    return `w-full py-3 text-sm border rounded-xl focus:outline-none transition-all duration-200 ${extra} ${isDark
        ? `bg-gray-800/80 border-gray-700 text-white placeholder-gray-500 ${isFocused ? "border-red-500 ring-2 ring-red-500/20 bg-gray-800" : "hover:border-gray-600"}`
        : `bg-white border-gray-200 text-gray-900 placeholder-gray-400 ${isFocused ? "border-blue-500 ring-2 ring-blue-500/15 shadow-sm" : "hover:border-gray-300"}`
      }`;
  };

  const roleColor = (r) => {
    if (r.color === "blue")
      return isDark
        ? {
          border: "border-blue-500",
          bg: "bg-blue-500/10",
          iconBg: "bg-blue-500/20",
          icon: "text-blue-400",
          dot: "bg-blue-500",
        }
        : {
          border: "border-blue-600",
          bg: "bg-blue-50",
          iconBg: "bg-blue-100",
          icon: "text-blue-600",
          dot: "bg-blue-600",
        };
    if (r.color === "orange")
      return isDark
        ? {
          border: "border-orange-500",
          bg: "bg-orange-500/10",
          iconBg: "bg-orange-500/20",
          icon: "text-orange-400",
          dot: "bg-orange-500",
        }
        : {
          border: "border-orange-600",
          bg: "bg-orange-50",
          iconBg: "bg-orange-100",
          icon: "text-orange-600",
          dot: "bg-orange-600",
        };
    return isDark
      ? {
        border: "border-red-500",
        bg: "bg-red-500/10",
        iconBg: "bg-red-500/20",
        icon: "text-red-400",
        dot: "bg-red-500",
      }
      : {
        border: "border-red-600",
        bg: "bg-red-50",
        iconBg: "bg-red-100",
        icon: "text-red-600",
        dot: "bg-red-600",
      };
  };

  return (
    <div
      className={`fixed inset-0 overflow-y-auto transition-colors duration-500 flex flex-col ${isDark
          ? "bg-gray-950"
          : "bg-gradient-to-br from-gray-50 via-white to-gray-100"
        }`}
    >
      {/* Back button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="fixed top-4 left-4 sm:top-6 sm:left-6 z-50"
      >
        <Link
          to="/"
          className={`flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-xl backdrop-blur-sm border text-xs sm:text-sm transition-all hover:scale-105 shadow-lg ${isDark
              ? "bg-gray-800/80 border-gray-700 text-gray-200 hover:bg-gray-700/80"
              : "bg-white/80 border-gray-200 text-gray-700 hover:bg-white shadow-gray-200/50"
            }`}
        >
          <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
        </Link>
      </motion.div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <motion.div
          className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 lg:gap-12 items-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* LEFT: Form */}
          <div className="w-full max-w-md mx-auto lg:mx-0 space-y-5 lg:space-y-6">
            {/* Logo */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-2.5"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <span
                  className={`font-bold text-2xl tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  Complaint<span className="text-red-600">Hub</span>
                </span>
                <p
                  className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}
                >
                  Real-time Tracking System
                </p>
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <h2
                className={`text-2xl sm:text-3xl font-bold mb-1 ${isDark ? "text-white" : "text-gray-900"}`}
              >
                Welcome back
              </h2>
              <p
                className={`text-sm sm:text-base ${isDark ? "text-gray-400" : "text-gray-500"}`}
              >
                Sign in to access your dashboard
              </p>
            </motion.div>

            <motion.div className="space-y-4" variants={containerVariants}>
              {/* Role Selection */}
              <motion.div variants={itemVariants} className="space-y-2">
                <label
                  className={`block text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                >
                  Select Role
                </label>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  {roles.map((r) => {
                    const Icon = r.icon;
                    const active = role === r.id;
                    const c = roleColor(r);
                    return (
                      <motion.button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id)}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        className={`relative p-3 sm:p-4 rounded-xl border-2 transition-all duration-200 ${active
                            ? `${c.border} ${c.bg}`
                            : isDark
                              ? "border-gray-700 bg-gray-800/50 hover:border-gray-600"
                              : "border-gray-200 bg-white hover:border-gray-300 shadow-sm"
                          }`}
                      >
                        <div className="flex flex-col items-center gap-1.5">
                          <div
                            className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-colors ${active ? c.iconBg : isDark ? "bg-gray-700" : "bg-gray-100"}`}
                          >
                            <Icon
                              className={`w-5 h-5 sm:w-6 sm:h-6 transition-colors ${active ? c.icon : isDark ? "text-gray-400" : "text-gray-500"}`}
                            />
                          </div>
                          <span
                            className={`text-xs sm:text-sm font-medium ${active ? (isDark ? "text-white" : "text-gray-900") : isDark ? "text-gray-400" : "text-gray-600"}`}
                          >
                            {r.name}
                          </span>
                        </div>

                        <AnimatePresence>
                          {active && (
                            <motion.div
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 20,
                              }}
                              className={`absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center shadow-md ${c.dot}`}
                            >
                              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={role}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.18 }}
                    className={`text-xs ${isDark ? "text-gray-500" : "text-gray-500"}`}
                  >
                    {roles.find((r) => r.id === role)?.desc}
                  </motion.p>
                </AnimatePresence>
              </motion.div>

              {/* Error Message */}
              <AnimatePresence mode="wait">
                {errorMsg && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.22 }}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {errorMsg}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Email */}
              <motion.div variants={itemVariants} className="space-y-1.5">
                <label
                  htmlFor="email"
                  className={`block text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${focusedField === "email"
                        ? isDark
                          ? "text-red-400"
                          : "text-blue-500"
                        : isDark
                          ? "text-gray-500"
                          : "text-gray-400"
                      }`}
                    style={{ width: "18px", height: "18px" }}
                  />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg("");
                    }}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="name@example.com"
                    className={inputClass("email", "pl-10 pr-4")}
                    required
                  />
                </div>
              </motion.div>

              {/* Password */}
              <motion.div variants={itemVariants} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                  >
                    Password
                  </label>
                  <Link
                    to=""
                    className={`text-sm font-medium underline underline-offset-2 decoration-dotted transition-colors ${isDark
                        ? "text-red-500 hover:text-red-400"
                        : "text-blue-600 hover:text-blue-700"
                      }`}
                  >
                    Forgot?
                  </Link>
                </div>
                <div className="relative">
                  <Lock
                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${focusedField === "password"
                        ? isDark
                          ? "text-red-400"
                          : "text-blue-500"
                        : isDark
                          ? "text-gray-500"
                          : "text-gray-400"
                      }`}
                    style={{ width: "18px", height: "18px" }}
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg("");
                    }}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Enter your password"
                    className={inputClass("password", "pl-10 pr-12")}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isDark
                        ? "text-gray-500 hover:text-gray-300"
                        : "text-gray-400 hover:text-gray-600"
                      }`}
                  >
                    {showPassword ? (
                      <EyeOff style={{ width: "18px", height: "18px" }} />
                    ) : (
                      <Eye style={{ width: "18px", height: "18px" }} />
                    )}
                  </button>
                </div>
              </motion.div>

              {/* Demo Credentials Button */}
              <motion.button
                type="button"
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowDemoModal(true)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium border-2 transition-all ${isDark
                    ? "border-blue-500/50 bg-blue-500/10 text-blue-400 hover:border-blue-400 hover:bg-blue-500/15"
                    : "border-blue-200 bg-blue-50/50 text-blue-600 hover:border-blue-300 hover:bg-blue-50"
                  }`}
              >
                <Zap className="w-4 h-4" />
                Demo Credentials
              </motion.button>

              {/* Remember me */}
              <motion.div
                variants={itemVariants}
                className="flex items-center gap-2"
              >
                <input
                  type="checkbox"
                  id="remember"
                  className={`w-4 h-4 rounded transition-colors cursor-pointer ${isDark
                      ? "border-gray-700 bg-gray-800 text-red-600 focus:ring-red-500"
                      : "border-gray-300 bg-white text-blue-600 focus:ring-blue-500"
                    }`}
                />
                <label
                  htmlFor="remember"
                  className={`text-sm cursor-pointer select-none ${isDark ? "text-gray-400" : "text-gray-600"}`}
                >
                  Remember me
                </label>
              </motion.div>

              {/* Submit */}
              <motion.div variants={itemVariants}>
                <motion.button
                  whileHover={{ scale: 1.018 }}
                  whileTap={{ scale: 0.975 }}
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 text-base font-semibold rounded-xl shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer ${isDark
                      ? "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-red-900/40"
                      : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-blue-500/25"
                    }`}
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      Sign in as {roles.find((r) => r.id === role)?.name}
                      <motion.span
                        className="inline-flex"
                        animate={{ x: [0, 3, 0] }}
                        transition={{
                          duration: 1.6,
                          repeat: Infinity,
                          ease: "easeInOut",
                          repeatDelay: 1,
                        }}
                      >
                        <ArrowRight className="w-5 h-5" />
                      </motion.span>
                    </>
                  )}
                </motion.button>
              </motion.div>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className={`text-center text-sm mt-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}
            >
              Don't have an account?{" "}
              <Link
                to="/register"
                className={`font-semibold underline underline-offset-2 decoration-dotted transition-colors ${isDark
                    ? "text-red-500 hover:text-red-400"
                    : "text-blue-600 hover:text-blue-700"
                  }`}
              >
                Sign up
              </Link>
            </motion.p>
          </div>

          {/* RIGHT: Hero — desktop only */}
          <motion.div
            className="hidden lg:flex relative items-center justify-center"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: 0.35,
              duration: 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="absolute inset-0">
              <div
                className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl animate-float ${isDark
                    ? "bg-gradient-to-br from-red-600/20 via-red-500/10 to-transparent"
                    : "bg-gradient-to-br from-blue-400/30 via-blue-300/20 to-transparent"
                  }`}
              />
              <div
                className={`absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-3xl animate-float-delayed ${isDark
                    ? "bg-gradient-to-tl from-orange-600/15 via-red-500/10 to-transparent"
                    : "bg-gradient-to-tl from-cyan-400/20 via-blue-400/15 to-transparent"
                  }`}
              />
              {/* Subtle grid */}
              <div
                className={`absolute inset-0 ${isDark ? "opacity-[0.035]" : "opacity-[0.06]"}`}
                style={{
                  backgroundImage: `linear-gradient(${isDark ? "#fff" : "#000"} 1px, transparent 1px), linear-gradient(90deg, ${isDark ? "#fff" : "#000"} 1px, transparent 1px)`,
                  backgroundSize: "72px 72px",
                }}
              />
            </div>

            <div className="relative z-10 text-center max-w-lg">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                className={`w-28 h-28 mx-auto mb-10 rounded-3xl flex items-center justify-center shadow-2xl bg-gradient-to-br from-red-600 to-red-700 ${isDark ? "shadow-red-900/50" : "shadow-red-500/30"
                  }`}
              >
                <AlertCircle className="w-14 h-14 text-white" />
              </motion.div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.55 }}
                className={`text-4xl font-bold mb-6 ${isDark ? "text-white" : "text-gray-900"}`}
              >
                Track Complaints in Real-time
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.62 }}
                className={`text-lg mb-12 ${isDark ? "text-gray-300" : "text-gray-700"}`}
              >
                Report issues, monitor progress, and help build a better Nepal
                together.
              </motion.p>

              <motion.div
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="grid grid-cols-3 gap-5"
              >
                {[
                  {
                    value: "5.2k+",
                    label: "Complaints",
                    color: isDark ? "text-red-500" : "text-blue-600",
                  },
                  {
                    value: "3.9k",
                    label: "Resolved",
                    color: isDark ? "text-green-500" : "text-green-600",
                  },
                  {
                    value: "77",
                    label: "Districts",
                    color: isDark ? "text-blue-500" : "text-orange-600",
                  },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.72 + i * 0.07 }}
                    whileHover={{ y: -4, scale: 1.04 }}
                    className={`backdrop-blur-md border rounded-2xl p-5 transition-all duration-300 cursor-default hover:shadow-xl ${isDark
                        ? "bg-gray-800/50 border-gray-700"
                        : "bg-white/70 border-gray-200 shadow-md"
                      }`}
                  >
                    <div className={`text-3xl font-bold mb-1 ${stat.color}`}>
                      {stat.value}
                    </div>
                    <div
                      className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -30px) scale(1.04); }
          66% { transform: translate(-20px, 20px) scale(0.96); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-30px, 30px) scale(1.04); }
          66% { transform: translate(20px, -20px) scale(0.96); }
        }
        .animate-float { animation: float 22s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 28s ease-in-out infinite; }
      `}</style>

      {/* Demo Credentials Modal */}
      <DemoCredentialsModal
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
        onSelectCredential={handleSelectCredential}
      />
    </div>
  );
}
