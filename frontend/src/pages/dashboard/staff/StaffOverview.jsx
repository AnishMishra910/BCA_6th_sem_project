import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../../context/ThemeProvider";
import { useOnComplaintsChanged } from "../../../context/ComplaintsRealtimeContext";
import { apiRequest } from "../../../lib/apiClient";
import {
  statusBadgeClass,
  priorityBadgeClass,
  formatDate,
} from "../../../components/dashboard/badgeStyles";
import { ClipboardList, ChevronRight, Clock } from "lucide-react";

export default function StaffOverview() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [total, setTotal] = useState(0);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async (signal) => {
    try {
      const res = await apiRequest(
        "/complaints?page=1&limit=5&order_by=desc",
        { signal },
      );
      if (signal?.aborted) return;
      setRecent(res.data || []);
      setTotal(res.meta?.total ?? (res.data || []).length);
    } catch {
      if (!signal?.aborted) {
        setRecent([]);
        setTotal(0);
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useOnComplaintsChanged(() => {
    loadOverview();
  });

  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    loadOverview(ac.signal);
    return () => ac.abort();
  }, [loadOverview]);

  // Loading Skeleton
  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-10 w-72 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />

        {/* Stat Card Skeleton */}
        <div
          className={`rounded-3xl p-8 ${isDark ? "bg-gray-900/60 border border-gray-800" : "bg-white border border-gray-200"}`}
        >
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />
            <div className="space-y-3 flex-1">
              <div className="h-4 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
              <div className="h-12 w-28 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />
            </div>
          </div>
        </div>

        {/* Recent Section Skeleton */}
        <div className="space-y-4">
          <div className="h-8 w-52 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-28 rounded-3xl animate-pulse ${isDark ? "bg-gray-900/60" : "bg-gray-100"}`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <div>
        <h1
          className={`text-4xl md:text-5xl font-bold tracking-tighter ${isDark ? "text-white" : "text-gray-900"}`}
        >
          Staff Workspace
        </h1>
        <p
          className={`mt-3 text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
        >
          Manage complaints assigned to you
        </p>
      </div>

      {/* Total Assigned Card */}
      <div
        className={`group rounded-3xl border p-8 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${
          isDark
            ? "border-gray-800 bg-gradient-to-br from-gray-900 to-gray-950"
            : "border-gray-100 bg-white shadow-sm hover:shadow-xl"
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <div
              className={`inline-flex p-4 rounded-2xl mb-6 transition-transform group-hover:scale-110 ${isDark ? "bg-red-600/20 text-red-400" : "bg-red-100 text-red-600"}`}
            >
              <ClipboardList className="w-8 h-8" />
            </div>

            <p
              className={`text-sm font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Assigned Complaints
            </p>
            <p
              className={`text-6xl font-bold mt-2 tracking-tighter ${isDark ? "text-white" : "text-gray-900"}`}
            >
              {total}
            </p>
          </div>

          <Link
            to="/staff/dashboard/complaints"
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold transition-all hover:scale-105 ${
              isDark
                ? "bg-gray-800 hover:bg-gray-700 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-900"
            }`}
          >
            View All Assignments
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Recent Assignments */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2
            className={`text-2xl font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
          >
            Recent Assignments
          </h2>
          {recent.length > 0 && (
            <Link
              to="/staff/dashboard/complaints"
              className="text-sm font-medium text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors"
            >
              View all assignments
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {recent.length === 0 ? (
          <div
            className={`rounded-3xl border p-16 text-center ${isDark ? "border-gray-800 bg-gray-900/40" : "border-gray-200 bg-white"}`}
          >
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h3
              className={`text-xl font-medium mb-2 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              No assignments yet
            </h3>
            <p
              className={`max-w-md mx-auto ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              New complaints assigned to you will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {recent.map((row, index) => (
              <Link
                key={row.id}
                to={`/staff/dashboard/complaints/${row.id}`}
                className={`group block rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  isDark
                    ? "border-gray-800 bg-gray-900/60 hover:border-red-900/50"
                    : "border-gray-200 bg-white hover:border-red-200"
                }`}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-5">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="font-mono text-lg font-semibold text-red-500">
                        #{row.id}
                      </span>
                      <span
                        className={`px-4 py-1 text-xs font-medium rounded-full ${priorityBadgeClass(row.priority, isDark)}`}
                      >
                        {row.priority}
                      </span>
                    </div>

                    <p
                      className={`line-clamp-2 text-[17px] leading-relaxed font-medium ${isDark ? "text-gray-200" : "text-gray-900"}`}
                    >
                      {row.description}
                    </p>

                    <p
                      className={`text-sm mt-3 ${isDark ? "text-gray-500" : "text-gray-500"}`}
                    >
                      {formatDate(row.created_at)}
                    </p>
                  </div>

                  <div className="flex-shrink-0 flex items-center gap-4">
                    <span
                      className={`px-5 py-2 text-sm font-medium rounded-2xl ${statusBadgeClass(row.status, isDark)}`}
                    >
                      {row.status}
                    </span>

                    <div className="text-red-500 opacity-40 group-hover:opacity-100 transition-opacity">
                      <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
