import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "../../../context/ThemeProvider";
import { useOnComplaintsChanged } from "../../../context/ComplaintsRealtimeContext";
import { apiRequest } from "../../../lib/apiClient";
import { BarChart3, Clock, Layers, Users, TrendingUp } from "lucide-react";

// eslint-disable-next-line no-unused-vars
function Panel({ title, icon: Icon, children, isDark }) {
  return (
    <div
      className={`rounded-3xl border p-7 transition-all duration-500 hover:shadow-xl ${
        isDark
          ? "bg-gray-900/60 border-gray-800"
          : "bg-white border-gray-100 shadow-sm"
      }`}
    >
      <div className="flex items-center gap-4 mb-6">
        <div
          className={`p-3 rounded-2xl ${isDark ? "bg-red-600/20 text-red-400" : "bg-red-100 text-red-600"}`}
        >
          <Icon className="w-6 h-6" />
        </div>
        <h2
          className={`text-2xl font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
        >
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

function StatTile({ label, value, isDark }) {
  return (
    <div
      className={`rounded-2xl p-6 border transition-all hover:-translate-y-0.5 ${
        isDark ? "border-gray-800 bg-gray-950/50" : "border-gray-100 bg-gray-50"
      }`}
    >
      <p
        className={`text-xs uppercase tracking-widest ${isDark ? "text-gray-500" : "text-gray-500"}`}
      >
        {label}
      </p>
      <p
        className={`text-5xl font-bold mt-3 tracking-tighter ${isDark ? "text-white" : "text-gray-900"}`}
      >
        {value ?? "—"}
      </p>
    </div>
  );
}

export default function AdminOverview() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [overview, setOverview] = useState(null);
  const [status, setStatus] = useState(null);
  const [priority, setPriority] = useState(null);
  const [staff, setStaff] = useState(null);
  const [byCategory, setByCategory] = useState(null);
  const [trends, setTrends] = useState(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadDashboard = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setErr("");
    }

    const requests = [
      ["overview", () => apiRequest("/analytics/dashboard/overview")],
      ["status", () => apiRequest("/analytics/dashboard/status-metrics")],
      ["priority", () => apiRequest("/analytics/dashboard/priority-metrics")],
      ["staff", () => apiRequest("/analytics/dashboard/staff-performance")],
      [
        "cat",
        () => apiRequest("/analytics/dashboard/complaints-by-category"),
      ],
      ["trends", () => apiRequest("/analytics/dashboard/trends?range=7d")],
    ];

    try {
      const results = await Promise.allSettled(
        requests.map(([, fn]) => fn()),
      );

      if (!mountedRef.current) return;

      results.forEach((result, index) => {
        const key = requests[index][0];
        if (
          result.status === "fulfilled" &&
          result.value?.data !== undefined
        ) {
          const data = result.value.data;
          if (key === "overview") setOverview(data);
          if (key === "status") setStatus(data);
          if (key === "priority") setPriority(data);
          if (key === "staff") setStaff(Array.isArray(data) ? data : []);
          if (key === "cat") setByCategory(Array.isArray(data) ? data : []);
          if (key === "trends") setTrends(data);
        }
      });
    } catch (e) {
      if (mountedRef.current && !silent) {
        setErr(e.message || "Failed to load analytics data");
      }
    } finally {
      if (mountedRef.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  useOnComplaintsChanged(() => {
    loadDashboard(true);
  });

  const statusCounts = status?.status_counts || {};
  const maxStatus = Math.max(...Object.values(statusCounts), 1);

  const maxCategory = byCategory?.length
    ? Math.max(...byCategory.map((c) => c.count), 1)
    : 1;

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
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
          Admin Dashboard
        </h1>
        <p
          className={`mt-3 text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
        >
          Real-time overview of the entire complaint system
        </p>
        {err && <p className="mt-4 text-red-500">{err}</p>}
      </div>

      {/* Volume Stats */}
      <Panel title="Complaint Volume" icon={Layers} isDark={isDark}>
        {overview ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatTile
              label="Total Complaints"
              value={overview.totalComplaints}
              isDark={isDark}
            />
            <StatTile
              label="Open"
              value={overview.openComplaints}
              isDark={isDark}
            />
            <StatTile
              label="Closed"
              value={overview.closedComplaints}
              isDark={isDark}
            />
            <StatTile
              label="Needs Attention"
              value={overview.urgentPendingComplaints}
              isDark={isDark}
            />
          </div>
        ) : (
          <p className={isDark ? "text-gray-500" : "text-gray-600"}>
            No data available
          </p>
        )}

        {overview?.averageResolutionTime && (
          <div className="mt-6 flex items-center gap-3 text-sm">
            <Clock className="w-5 h-5 text-red-500" />
            <span className={isDark ? "text-gray-400" : "text-gray-600"}>
              Average resolution time:{" "}
              <span
                className={`font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
              >
                {overview.averageResolutionTime}
              </span>
            </span>
          </div>
        )}
      </Panel>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Status Mix */}
        <Panel title="Status Distribution" icon={BarChart3} isDark={isDark}>
          {Object.keys(statusCounts).length > 0 ? (
            <div className="space-y-5">
              {Object.entries(statusCounts).map(([statusName, count]) => (
                <div key={statusName}>
                  <div className="flex justify-between text-sm mb-2">
                    <span
                      className={isDark ? "text-gray-300" : "text-gray-700"}
                    >
                      {statusName}
                    </span>
                    <span className="font-medium">{count}</span>
                  </div>
                  <div
                    className={`h-2.5 rounded-full overflow-hidden ${isDark ? "bg-gray-800" : "bg-gray-200"}`}
                  >
                    <div
                      className="h-full bg-red-600 rounded-full transition-all duration-500"
                      style={{ width: `${(count / maxStatus) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={isDark ? "text-gray-500" : "text-gray-600"}>
              No status data
            </p>
          )}
        </Panel>

        {/* Priority Mix */}
        <Panel title="Priority Distribution" icon={Layers} isDark={isDark}>
          {priority?.priority_counts ? (
            <div className="space-y-3">
              {Object.entries(priority.priority_counts).map(([prio, count]) => (
                <div
                  key={prio}
                  className={`flex justify-between items-center px-5 py-4 rounded-2xl ${
                    isDark ? "bg-gray-950/60" : "bg-gray-50"
                  }`}
                >
                  <span
                    className={`font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                  >
                    {prio}
                  </span>
                  <span className="text-xl font-semibold text-red-600">
                    {count}
                  </span>
                </div>
              ))}
              <div
                className={`text-xs mt-4 ${isDark ? "text-gray-500" : "text-gray-600"}`}
              >
                Escalations:{" "}
                <span className="font-medium">{priority.escalations ?? 0}</span>{" "}
                • Downgrades:{" "}
                <span className="font-medium">{priority.downgrades ?? 0}</span>
              </div>
            </div>
          ) : (
            <p className={isDark ? "text-gray-500" : "text-gray-600"}>
              No priority data
            </p>
          )}
        </Panel>
      </div>

      {/* Staff Performance */}
      <Panel title="Staff Performance" icon={Users} isDark={isDark}>
        {staff && staff.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  className={`border-b ${isDark ? "border-gray-800 text-gray-400" : "border-gray-200 text-gray-600"}`}
                >
                  <th className="pb-4 text-left font-medium">Staff Name</th>
                  <th className="pb-4 text-left font-medium">Assigned</th>
                  <th className="pb-4 text-left font-medium">Active</th>
                  <th className="pb-4 text-left font-medium">Resolved</th>
                  <th className="pb-4 text-left font-medium">Avg Time (hrs)</th>
                  <th className="pb-4 text-left font-medium">Avg Rating</th>
                </tr>
              </thead>
              <tbody className={isDark ? "text-gray-200" : "text-gray-800"}>
                {staff.map((row) => (
                  <tr
                    key={row.staff_id}
                    className={`border-t ${isDark ? "border-gray-800" : "border-gray-100"}`}
                  >
                    <td className="py-4 font-medium">{row.name}</td>
                    <td className="py-4">{row.assigned}</td>
                    <td className="py-4">{row.active}</td>
                    <td className="py-4">{row.resolved}</td>
                    <td className="py-4">{row.avg_resolution_hours ?? "—"}</td>
                    <td className="py-4">
                      {row.avg_rating ? `${row.avg_rating} ★` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={isDark ? "text-gray-500" : "text-gray-600"}>
            No staff performance data yet.
          </p>
        )}
      </Panel>

      {/* Complaints by Category */}
      <Panel title="Complaints by Category" icon={Layers} isDark={isDark}>
        {byCategory && byCategory.length > 0 ? (
          <div className="space-y-6">
            {byCategory.map((row) => (
              <div key={row.category}>
                <div className="flex justify-between text-sm mb-2">
                  <span className={isDark ? "text-gray-300" : "text-gray-700"}>
                    {row.category}
                  </span>
                  <span className={isDark ? "text-gray-500" : "text-gray-600"}>
                    {row.count} complaints • avg{" "}
                    {row.avg_resolution_hours
                      ? `${row.avg_resolution_hours}h`
                      : "—"}
                  </span>
                </div>
                <div
                  className={`h-3 rounded-full overflow-hidden ${isDark ? "bg-gray-800" : "bg-gray-200"}`}
                >
                  <div
                    className="h-full bg-red-600 rounded-full transition-all"
                    style={{ width: `${(row.count / maxCategory) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className={isDark ? "text-gray-500" : "text-gray-600"}>
            No category data available.
          </p>
        )}
      </Panel>

      {/* 7-Day Trends */}
      <Panel title="7-Day Trends" icon={TrendingUp} isDark={isDark}>
        {trends?.created?.length || trends?.resolved?.length ? (
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <p
                className={`font-semibold mb-4 ${isDark ? "text-gray-300" : "text-gray-700"}`}
              >
                Complaints Created
              </p>
              <div
                className={`space-y-2 max-h-64 overflow-y-auto pr-2 ${isDark ? "text-gray-400" : "text-gray-600"}`}
              >
                {(trends.created || []).map((item) => (
                  <div key={item.date} className="flex justify-between text-sm">
                    <span>{item.date}</span>
                    <span className="font-medium text-red-500">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p
                className={`font-semibold mb-4 ${isDark ? "text-gray-300" : "text-gray-700"}`}
              >
                Complaints Resolved
              </p>
              <div
                className={`space-y-2 max-h-64 overflow-y-auto pr-2 ${isDark ? "text-gray-400" : "text-gray-600"}`}
              >
                {(trends.resolved || []).map((item) => (
                  <div key={item.date} className="flex justify-between text-sm">
                    <span>{item.date}</span>
                    <span className="font-medium text-emerald-500">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className={isDark ? "text-gray-500" : "text-gray-600"}>
            No trend data available for the last 7 days.
          </p>
        )}
      </Panel>
    </div>
  );
}
