import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeProvider";
import { FileText, LogIn, UserPlus, LayoutDashboard } from "lucide-react";

export default function Complaints() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const role =
    (typeof window !== "undefined" ? localStorage.getItem("role") : "") || "";
  const normalized = role.toUpperCase();
  const isCitizen = Boolean(token) && normalized === "USER";

  return (
    <div
      className={`min-h-[70vh] py-12 md:py-16 ${isDark ? "bg-gray-950" : "bg-gradient-to-b from-gray-50 to-white"}`}
    >
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center shadow-lg">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h1
            className={`text-3xl md:text-4xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}
          >
            Complaints
          </h1>
        </div>

        <p className={`text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          File a new complaint, then view or update it from your personal
          dashboard.
        </p>

        {isCitizen ? (
          <div
            className={`mt-10 rounded-2xl border p-6 md:p-8 space-y-4 ${
              isDark
                ? "border-gray-800 bg-gray-900/50"
                : "border-gray-200 bg-white shadow-sm"
            }`}
          >
            <p
              className={`font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}
            >
              You&apos;re signed in as a citizen.
            </p>
            <p
              className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Open{" "}
              <strong className={isDark ? "text-white" : "text-gray-900"}>
                My complaints
              </strong>{" "}
              to see everything you&apos;ve submitted and edit description or
              location. Use{" "}
              <strong className={isDark ? "text-white" : "text-gray-900"}>
                New complaint
              </strong>{" "}
              to add another.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/user/dashboard/complaints"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm"
              >
                <LayoutDashboard className="w-4 h-4" />
                My complaints — view &amp; edit
              </Link>
              <Link
                to="/user/dashboard/complaints/new"
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border ${
                  isDark
                    ? "border-gray-700 text-gray-200 hover:bg-gray-800"
                    : "border-gray-300 text-gray-800 hover:bg-gray-50"
                }`}
              >
                <FileText className="w-4 h-4" />
                New complaint
              </Link>
            </div>
          </div>
        ) : (
          <div
            className={`mt-10 rounded-2xl border p-6 md:p-8 space-y-4 ${
              isDark
                ? "border-gray-800 bg-gray-900/50"
                : "border-gray-200 bg-white shadow-sm"
            }`}
          >
            <p
              className={`font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}
            >
              Sign in to manage complaints
            </p>
            <p
              className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Create an account or log in, then use the citizen dashboard to
              submit complaints and edit them later.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm"
              >
                <LogIn className="w-4 h-4" />
                Sign in
              </Link>
              <Link
                to="/register"
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border ${
                  isDark
                    ? "border-gray-700 text-gray-200 hover:bg-gray-800"
                    : "border-gray-300 text-gray-800 hover:bg-gray-50"
                }`}
              >
                <UserPlus className="w-4 h-4" />
                Register
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
