import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../../context/ThemeProvider";
import { useOnComplaintsChanged } from "../../../context/ComplaintsRealtimeContext";
import { apiRequest } from "../../../lib/apiClient";
import { buildComplaintsListUrl } from "../../../lib/complaintsListQuery";
import { useDebouncedTrimmedSearch } from "../../../hooks/useDebouncedTrimmedSearch";
import PaginationBar from "../../../components/dashboard/PaginationBar";
import ComplaintSearchField from "../../../components/dashboard/ComplaintSearchField";
import {
  statusBadgeClass,
  priorityBadgeClass,
  formatDate,
} from "../../../components/dashboard/badgeStyles";
import { ChevronRight, ClipboardList, AlertCircle } from "lucide-react";

export default function StaffComplaintsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedTrimmedSearch(searchInput, setPage);
  const limit = 10;
  const pageRef = useRef(page);
  pageRef.current = page;
  const debouncedSearchRef = useRef(debouncedSearch);
  debouncedSearchRef.current = debouncedSearch;

  const load = async (
    p = page,
    silent = false,
    search = debouncedSearch,
  ) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      const res = await apiRequest(buildComplaintsListUrl(p, limit, search));
      setItems(res.data || []);
      setMeta(res.meta || null);
    } catch (e) {
      if (!silent) setError(e.message || "Failed to load complaints");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useOnComplaintsChanged(() => {
    load(pageRef.current, true, debouncedSearchRef.current);
  });

  useEffect(() => {
    load(page, false, debouncedSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch]);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
        <div>
          <h1
            className={`text-4xl font-bold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}
          >
            My Assignments
          </h1>
          <p
            className={`mt-2 text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Manage complaints assigned to you • Update status, priority & add
            notes
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4 text-red-500">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      <ComplaintSearchField
        value={searchInput}
        onChange={setSearchInput}
        disabled={loading}
      />

      {/* Main Card */}
      <div
        className={`rounded-3xl border overflow-hidden shadow-xl transition-all ${
          isDark
            ? "border-gray-800 bg-gray-900/60 backdrop-blur-xl"
            : "border-gray-100 bg-white"
        }`}
      >
        {loading ? (
          // Modern Skeleton Loader
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="p-6 flex items-center gap-6 animate-pulse"
              >
                <div className="w-20 h-6 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
                <div className="flex gap-3">
                  <div className="w-24 h-7 bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div className="w-20 h-7 bg-gray-200 dark:bg-gray-700 rounded-full" />
                </div>
                <div className="w-28 h-9 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          // Empty State
          <div className="py-24 flex flex-col items-center justify-center text-center px-6">
            <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
              <ClipboardList className="w-10 h-10 text-gray-400" />
            </div>
            <h3
              className={`text-2xl font-semibold mb-2 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              {debouncedSearch ? "No matching assignments" : "No assignments yet"}
            </h3>
            <p
              className={`max-w-md ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              {debouncedSearch ? (
                <>
                  Nothing matches{" "}
                  <span className="font-medium text-red-500">
                    &ldquo;{debouncedSearch}&rdquo;
                  </span>
                  . Try different words or clear the search.
                </>
              ) : (
                <>
                  Complaints assigned to you will appear here. Check back later.
                </>
              )}
            </p>
            {debouncedSearch ? (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-medium border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
              >
                Clear search
              </button>
            ) : null}
          </div>
        ) : (
          // Complaints List - Card Style (Modern & Smooth)
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {items.map((c, index) => (
              <Link
                key={c.id}
                to={`/staff/dashboard/complaints/${c.id}`}
                className={`group block p-6 transition-all duration-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:-translate-x-1 ${
                  index === 0 ? "rounded-t-3xl" : ""
                } ${index === items.length - 1 ? "rounded-b-3xl" : ""}`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  {/* Left Side - ID & Description */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-xl font-semibold text-red-500">
                        #{c.id}
                      </span>
                      <span
                        className={`text-xs px-4 py-1 rounded-full ${priorityBadgeClass(c.priority, isDark)}`}
                      >
                        {c.priority}
                      </span>
                    </div>
                    <p
                      className={`line-clamp-2 text-base leading-relaxed ${isDark ? "text-gray-200" : "text-gray-800"}`}
                    >
                      {c.description}
                    </p>
                  </div>

                  {/* Right Side - Status, Date & Action */}
                  <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                    <div>
                      <span className={statusBadgeClass(c.status, isDark)}>
                        {c.status}
                      </span>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-xs ${isDark ? "text-gray-500" : "text-gray-500"}`}
                      >
                        {formatDate(c.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-red-500 opacity-60 group-hover:opacity-100 transition-all duration-300">
                      <span className="text-sm font-medium">
                        Open Complaint
                      </span>
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta && items.length > 0 && (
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
