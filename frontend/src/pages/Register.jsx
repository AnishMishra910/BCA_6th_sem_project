// Register.jsx - User registration only
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeProvider";
import { API_BASE } from "../config/api";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  User,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [focusedField, setFocusedField] = useState(null);
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.name.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!formData.password) {
      setErrorMsg("Please enter a password.");
      return;
    }
    if (formData.password.length < 8) {
      setErrorMsg("Password must be at least 8 characters.");
      return;
    }
    if (!formData.confirmPassword) {
      setErrorMsg("Please confirm your password.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg("Passwords do not match!");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: "USER",
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Registration failed");

      setSuccessMsg("Account created successfully! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      console.error("Registration error:", error);
      setErrorMsg(error.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const formContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.18 },
    },
  };

  const formItem = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 26 },
    },
  };

  const leftPanelVariants = {
    hidden: { x: -80, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const inputClass = (fieldName, extra = "") => {
    const isFocused = focusedField === fieldName;
    return `w-full py-3 text-sm border rounded-xl focus:outline-none transition-all duration-200 ${extra} ${
      isDark
        ? `bg-gray-800/80 border-gray-700 text-white placeholder-gray-500 ${isFocused ? "border-red-500 ring-2 ring-red-500/20 bg-gray-800" : "hover:border-gray-600"}`
        : `bg-white border-gray-200 text-gray-900 placeholder-gray-400 ${isFocused ? "border-blue-500 ring-2 ring-blue-500/15 shadow-sm" : "hover:border-gray-300"}`
    }`;
  };

  const passwordStrength = () => {
    const p = formData.password;
    if (!p) return null;
    if (p.length < 6)
      return { label: "Weak", color: "bg-red-500", width: "w-1/4" };
    if (p.length < 8)
      return { label: "Fair", color: "bg-orange-400", width: "w-2/4" };
    if (p.length < 12)
      return { label: "Good", color: "bg-blue-500", width: "w-3/4" };
    return { label: "Strong", color: "bg-green-500", width: "w-full" };
  };

  const strength = passwordStrength();

  return (
    <div
      className={`fixed inset-0 overflow-hidden transition-colors duration-500 ${
        isDark
          ? "bg-gray-950"
          : "bg-gradient-to-br from-gray-50 via-white to-gray-100"
      }`}
    >
      <div className="h-full flex">
        {/* Left panel */}
        <motion.div
          className={`hidden lg:flex flex-1 items-center justify-center p-8 relative overflow-hidden transition-colors duration-500 ${
            isDark
              ? "bg-gradient-to-br from-gray-950 via-gray-900 to-black"
              : "bg-gradient-to-br from-red-100 via-white to-red-50"
          }`}
          initial="hidden"
          animate="visible"
          variants={leftPanelVariants}
        >
          <div className="absolute inset-0">
            <div
              className={`absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-3xl animate-pulse-slow ${isDark ? "bg-gradient-to-br from-red-700/25 via-red-600/15 to-transparent" : "bg-gradient-to-br from-red-500/40 via-red-400/30 to-transparent"}`}
            />
            <div
              className={`absolute bottom-[-15%] left-[-15%] w-[700px] h-[700px] rounded-full blur-3xl animate-pulse-delayed ${isDark ? "bg-gradient-to-tl from-orange-700/20 via-red-600/10 to-transparent" : "bg-gradient-to-tl from-orange-500/35 via-red-400/25 to-transparent"}`}
            />
            {/* Subtle grid overlay */}
            <div
              className={`absolute inset-0 opacity-[0.03] ${isDark ? "opacity-[0.04]" : ""}`}
              style={{
                backgroundImage: `linear-gradient(${isDark ? "#fff" : "#000"} 1px, transparent 1px), linear-gradient(90deg, ${isDark ? "#fff" : "#000"} 1px, transparent 1px)`,
                backgroundSize: "40px 40px",
              }}
            />
          </div>

          <div className="relative z-10 text-center max-w-lg">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="inline-flex items-center gap-4 mb-10"
            >
              <div
                className={`w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl ${isDark ? "bg-gradient-to-br from-red-700 to-red-800 shadow-red-900/50" : "bg-gradient-to-br from-red-600 to-red-700 shadow-red-500/40"}`}
              >
                <AlertCircle className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-5xl font-extrabold tracking-tight">
                <span className={isDark ? "text-white" : "text-gray-900"}>
                  Complaint
                </span>
                <span className="text-red-600">Hub</span>
              </h1>
            </motion.div>

            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.6 }}
              className={`text-4xl md:text-5xl font-bold leading-tight mb-6 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Real-Time Complaints,
              <br />
              <span className="text-red-600">Real Solutions</span>
            </motion.h2>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.6 }}
              className={`text-xl leading-relaxed mb-12 ${isDark ? "text-gray-200 opacity-90" : "text-gray-800"}`}
            >
              Raise your voice instantly. Track progress live. Watch your
              complaints turn into action across all 77 districts of Nepal.
            </motion.p>

            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.6 }}
              className="grid grid-cols-3 gap-6"
            >
              {[
                {
                  value: "12K+",
                  label: "Active Citizens",
                  color: "text-red-600",
                },
                {
                  value: "3.9K+",
                  label: "Resolved Cases",
                  color: "text-green-600",
                },
                {
                  value: "77",
                  label: "Districts Covered",
                  color: "text-blue-600",
                },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 + i * 0.08, duration: 0.5 }}
                  whileHover={{ y: -4, scale: 1.04 }}
                  className={`backdrop-blur-md border rounded-2xl p-6 transition-all duration-300 hover:shadow-xl cursor-default ${isDark ? "bg-gray-900/40 border-red-900/30" : "bg-white/90 border-gray-200/60 shadow-md"}`}
                >
                  <div className={`text-4xl font-bold ${stat.color} mb-2`}>
                    {stat.value}
                  </div>
                  <div
                    className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                  >
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className={`mt-12 text-sm italic ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Your complaint matters. We make it visible.
            </motion.p>
          </div>
        </motion.div>

        {/* Right side - Form */}
        <div className="flex-1 flex items-center justify-center p-4 sm:p-8 overflow-y-auto">
          <motion.div
            className="w-full max-w-md py-4"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            {/* Logo */}
            <motion.div
              initial={{ y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="flex items-center gap-3 mb-8"
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg bg-gradient-to-br from-red-600 to-red-700">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <span
                  className={`font-bold text-2xl ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  Complaint
                  <span className={isDark ? "text-red-500" : "text-red-600"}>
                    Hub
                  </span>
                </span>
                <p
                  className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}
                >
                  Real-time Tracking System
                </p>
              </div>
            </motion.div>

            <motion.h1
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className={`text-3xl font-bold mb-1 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Create an account
            </motion.h1>

            <motion.p
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={`text-sm mb-8 ${isDark ? "text-gray-400" : "text-gray-500"}`}
            >
              Sign up to start reporting and tracking complaints
            </motion.p>

            <motion.div
              variants={formContainer}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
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
                {successMsg && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.22 }}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-500 text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {successMsg}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Full Name */}
              <motion.div variants={formItem} className="space-y-1.5">
                <label
                  htmlFor="name"
                  className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className={`absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 transition-colors duration-200 ${
                      focusedField === "name"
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
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Sabin Khatri"
                    value={formData.name}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                    className={inputClass("name", "pl-10 pr-4")}
                    required
                  />
                </div>
              </motion.div>

              {/* Email */}
              <motion.div variants={formItem} className="space-y-1.5">
                <label
                  htmlFor="email"
                  className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
                      focusedField === "email"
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
                    name="email"
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    className={inputClass("email", "pl-10 pr-4")}
                    required
                  />
                </div>
              </motion.div>

              {/* Password */}
              <motion.div variants={formItem} className="space-y-1.5">
                <label
                  htmlFor="password"
                  className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
                      focusedField === "password"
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
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password (min. 8 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    className={inputClass("password", "pl-10 pr-12")}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isDark ? "text-gray-500 hover:text-gray-300" : "text-gray-400 hover:text-gray-600"}`}
                  >
                    {showPassword ? (
                      <EyeOff style={{ width: "18px", height: "18px" }} />
                    ) : (
                      <Eye style={{ width: "18px", height: "18px" }} />
                    )}
                  </button>
                </div>

                {/* Password strength bar */}
                <AnimatePresence>
                  {strength && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="pt-1"
                    >
                      <div
                        className={`h-1 w-full rounded-full overflow-hidden ${isDark ? "bg-gray-700" : "bg-gray-200"}`}
                      >
                        <motion.div
                          className={`h-full rounded-full ${strength.color} ${strength.width}`}
                          initial={{ width: 0 }}
                          animate={{ width: undefined }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                        />
                      </div>
                      <p
                        className={`text-xs mt-1 ${
                          strength.label === "Weak"
                            ? "text-red-500"
                            : strength.label === "Fair"
                              ? "text-orange-400"
                              : strength.label === "Good"
                                ? "text-blue-500"
                                : "text-green-500"
                        }`}
                      >
                        {strength.label} password
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Confirm Password */}
              <motion.div variants={formItem} className="space-y-1.5">
                <label
                  htmlFor="confirmPassword"
                  className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
                      focusedField === "confirmPassword"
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
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("confirmPassword")}
                    onBlur={() => setFocusedField(null)}
                    className={inputClass("confirmPassword", "pl-10 pr-10")}
                    required
                  />
                  {/* Match indicator */}
                  <AnimatePresence>
                    {formData.confirmPassword && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                      >
                        {formData.password === formData.confirmPassword ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-400" />
                        )}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Submit */}
              <motion.div variants={formItem}>
                <motion.button
                  whileHover={{ scale: 1.018 }}
                  whileTap={{ scale: 0.975 }}
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 text-base font-semibold rounded-xl shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer mt-1 ${
                    isDark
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
                      Create Account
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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.6 }}
              className={`text-center text-sm mt-7 ${isDark ? "text-gray-400" : "text-gray-500"}`}
            >
              Already have an account?{" "}
              <Link
                to="/login"
                className={`font-semibold underline underline-offset-2 decoration-dotted transition-colors ${isDark ? "text-red-500 hover:text-red-400" : "text-blue-600 hover:text-blue-700"}`}
              >
                Sign In
              </Link>
            </motion.p>
          </motion.div>
        </div>
      </div>

      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        @keyframes pulse-delayed {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.08); }
        }
        .animate-pulse-slow { animation: pulse-slow 8s ease-in-out infinite; }
        .animate-pulse-delayed { animation: pulse-delayed 10s ease-in-out infinite 2s; }
      `}</style>
    </div>
  );
}
