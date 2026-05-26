import { useEffect, useState } from "react";
import { useTheme } from "../../../context/ThemeProvider";
import { apiRequest } from "../../../lib/apiClient";
import PaginationBar from "../../../components/dashboard/PaginationBar";
import { UserCheck, UserX, Trash2, Shield, User } from "lucide-react";

function formatDate(dateStr) {
  if (!dateStr) return "Unknown";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminUsersPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const limit = 12;

  const loadUsers = async (p = page) => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(`/auth/users?page=${p}&limit=${limit}`);
      setUsers(res.data || []);
      setMeta(res.meta || null);
    } catch (e) {
      setError(e.message || "Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const toggleRole = async (userId, currentRole) => {
    const newRole = currentRole === "USER" ? "STAFF" : "USER";
    if (!window.confirm(`Change role to ${newRole}?`)) return;

    try {
      await apiRequest(`/auth/users/${userId}/role`, {
        method: "PATCH",
        json: { role: newRole },
      });
      loadUsers(page);
    } catch (err) {
      alert(err.message || "Failed to update role");
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Delete this user? This action cannot be undone."))
      return;
    try {
      await apiRequest(`/auth/users/${userId}`, { method: "DELETE" });
      loadUsers(page);
    } catch (err) {
      alert(err.message || "Failed to delete user");
    }
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
        <div>
          <h1
            className={`text-4xl font-bold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}
          >
            Users Management
          </h1>
          <p
            className={`mt-3 text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Manage all users • Promote to Staff or delete accounts
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4 text-red-500 flex items-center gap-3">
          <span>{error}</span>
        </div>
      )}

      {/* Main Content */}
      <div
        className={`rounded-3xl border overflow-hidden shadow-xl ${
          isDark
            ? "border-gray-800 bg-gray-900/60 backdrop-blur-xl"
            : "border-gray-100 bg-white"
        }`}
      >
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
              <User className="w-10 h-10 text-gray-400" />
            </div>
            <h3
              className={`text-2xl font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
            >
              No users found
            </h3>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {users.map((user, index) => (
              <div
                key={user.id}
                className={`group p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                  index === 0 ? "rounded-t-3xl" : ""
                } ${index === users.length - 1 ? "rounded-b-3xl" : ""}`}
              >
                <div className="flex items-center gap-5 flex-1 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${isDark ? "bg-gray-800" : "bg-gray-100"}`}
                  >
                    {user.role === "ADMIN" ? (
                      <Shield className="w-6 h-6 text-amber-500" />
                    ) : user.role === "STAFF" ? (
                      <UserCheck className="w-6 h-6 text-emerald-500" />
                    ) : (
                      <User className="w-6 h-6 text-blue-500" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <p
                        className={`font-semibold text-lg truncate ${isDark ? "text-white" : "text-gray-900"}`}
                      >
                        {user.name || "Unnamed User"}
                      </p>
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${
                          user.role === "ADMIN"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                            : user.role === "STAFF"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                              : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                        }`}
                      >
                        {user.role}
                      </span>
                    </div>
                    <p
                      className={`text-sm truncate ${isDark ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {user.email}
                    </p>
                    <p
                      className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-500"}`}
                    >
                      Joined {formatDate(user.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {user.role !== "ADMIN" && (
                    <button
                      onClick={() => toggleRole(user.id, user.role)}
                      className={`px-5 py-2.5 rounded-2xl text-sm font-medium transition-all flex items-center gap-2 ${
                        user.role === "STAFF"
                          ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {user.role === "STAFF"
                        ? "Demote to User"
                        : "Promote to Staff"}
                    </button>
                  )}

                  <button
                    onClick={() => deleteUser(user.id)}
                    className="p-3 rounded-2xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                    title="Delete user"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta && users.length > 0 && (
          <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-5">
            <PaginationBar
              meta={meta}
              onPageChange={setPage}
              disabled={loading}
            />
          </div>
        )}
      </div>
    </div>
  );
}
