import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../../context/ThemeProvider";
import { useOnComplaintsChanged } from "../../../context/ComplaintsRealtimeContext";
import { apiRequest } from "../../../lib/apiClient";
import { buildAssignmentsListUrl } from "../../../lib/assignmentsListQuery";
import { useDebouncedTrimmedSearch } from "../../../hooks/useDebouncedTrimmedSearch";
import PaginationBar from "../../../components/dashboard/PaginationBar";
import SearchableCombobox from "../../../components/dashboard/SearchableCombobox";
import ComplaintSearchField from "../../../components/dashboard/ComplaintSearchField";
import { formatDate } from "../../../components/dashboard/badgeStyles";
import {
  Trash2,
  ChevronRight,
  UserPlus,
  AlertCircle,
  UserCircle,
  X,
} from "lucide-react";

function truncate(s, n = 65) {
  if (!s) return "";
  const t = String(s).trim();
  return t.length <= n ? t : `${t.slice(0, n)}…`;
}

export default function AdminAssignmentsPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [complaintId, setComplaintId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [pickersLoading, setPickersLoading] = useState(true);
  const [detailOpenId, setDetailOpenId] = useState(null);
  const [detailState, setDetailState] = useState({
    loading: false,
    data: null,
    error: "",
  });
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedTrimmedSearch(searchInput, setPage);
  const limit = 10;
  const pageRef = useRef(page);
  pageRef.current = page;
  const debouncedSearchRef = useRef(debouncedSearch);
  debouncedSearchRef.current = debouncedSearch;

  const openStaffDetail = async (assignmentId) => {
    setDetailOpenId(assignmentId);
    setDetailState({ loading: true, data: null, error: "" });
    try {
      const res = await apiRequest(`/assignments/${assignmentId}`);
      setDetailState({ loading: false, data: res.data ?? null, error: "" });
    } catch (e) {
      setDetailState({
        loading: false,
        data: null,
        error: e.message || "Failed to load assignment details",
      });
    }
  };

  const closeStaffDetail = () => {
    setDetailOpenId(null);
    setDetailState({ loading: false, data: null, error: "" });
  };

  useEffect(() => {
    if (detailOpenId == null) return;
    const onKey = (ev) => {
      if (ev.key === "Escape") closeStaffDetail();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailOpenId]);

  const load = async (p = page, silent = false, search = debouncedSearch) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      const res = await apiRequest(
        buildAssignmentsListUrl(p, limit, search),
      );
      setItems(res.data || []);
      setMeta(res.meta || null);
    } catch (e) {
      if (!silent) setError(e.message || "Failed to load assignments");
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

  // Load complaints and staff for dropdowns
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setPickersLoading(true);
      try {
        const [cRes, sRes] = await Promise.all([
          apiRequest("/complaints?page=1&limit=100&order_by=desc"),
          apiRequest("/auth/staff"),
        ]);
        if (cancelled) return;
        setComplaints(Array.isArray(cRes.data) ? cRes.data : []);
        setStaffMembers(Array.isArray(sRes.data) ? sRes.data : []);
      } catch {
        if (!cancelled) {
          setComplaints([]);
          setStaffMembers([]);
        }
      } finally {
        if (!cancelled) setPickersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const complaintOptions = useMemo(
    () =>
      complaints.map((c) => ({
        value: c.id,
        primary: `#${c.id} · ${truncate(c.description)}`,
        secondary: `${c.status} · ${c.priority}${c.location ? ` · ${truncate(c.location)}` : ""}`,
        keywords: `#${c.id} ${c.description || ""} ${c.location || ""} ${c.status} ${c.priority}`,
      })),
    [complaints],
  );

  const staffOptions = useMemo(
    () =>
      staffMembers.map((s) => ({
        value: s.id,
        primary: s.name || "Unknown Staff",
        secondary: s.email || "",
        keywords: `${s.id} ${s.name || ""} ${s.email || ""}`,
      })),
    [staffMembers],
  );

  const assign = async (e) => {
    e.preventDefault();
    const c = Number(complaintId);
    const s = Number(staffId);
    if (!c || !s) return;

    try {
      await apiRequest("/assignments", {
        method: "POST",
        json: { complaint_id: c, staff_id: s },
      });
      setComplaintId("");
      setStaffId("");
      load(page, false, debouncedSearch);
    } catch (err) {
      alert(err.message || "Failed to assign complaint");
    }
  };

  const remove = async (assignmentId) => {
    if (!window.confirm(`Remove this assignment?`)) return;
    try {
      await apiRequest(`/assignments/${assignmentId}`, { method: "DELETE" });
      load(page, false, debouncedSearch);
    } catch (err) {
      alert(err.message || "Failed to remove assignment");
    }
  };

  const inputClass = `w-full rounded-2xl border px-4 py-3 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500 ${
    isDark
      ? "bg-gray-950 border-gray-700 text-white placeholder-gray-500"
      : "bg-white border-gray-200 text-gray-900 placeholder-gray-400"
  }`;

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <div>
        <h1
          className={`text-4xl font-bold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}
        >
          Assignments Management
        </h1>
        <p
          className={`mt-3 text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
        >
          Assign complaints to staff members and manage existing assignments
        </p>
      </div>

      {/* Assign New Form */}
      <div
        className={`rounded-3xl border p-8 ${isDark ? "border-gray-800 bg-gray-900/60 backdrop-blur-xl" : "border-gray-100 bg-white shadow-sm"}`}
      >
        <form onSubmit={assign}>
          {pickersLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
              <span className="ml-4 text-sm">
                Loading complaints and staff...
              </span>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">
              <SearchableCombobox
                label="Select Complaint"
                hint="Search by ID, description, location, or status"
                options={complaintOptions}
                value={complaintId}
                onChange={setComplaintId}
                isDark={isDark}
                inputClass={inputClass}
                placeholder="Search complaints..."
                emptyListMessage={
                  complaints.length === 0
                    ? "No complaints available"
                    : "No matching complaints"
                }
              />

              <SearchableCombobox
                label="Assign to Staff"
                hint="Search by name or email"
                options={staffOptions}
                value={staffId}
                onChange={setStaffId}
                isDark={isDark}
                inputClass={inputClass}
                placeholder="Search staff members..."
                emptyListMessage={
                  staffMembers.length === 0
                    ? "No staff members found"
                    : "No matching staff"
                }
              />
            </div>
          )}

          <button
            type="submit"
            disabled={!complaintId || !staffId || pickersLoading}
            className="mt-8 w-full sm:w-auto px-8 py-3.5 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 disabled:cursor-not-allowed text-white font-semibold rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95"
          >
            <UserPlus className="w-5 h-5" />
            Assign Complaint to Staff
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4 text-red-500">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      <ComplaintSearchField
        value={searchInput}
        onChange={setSearchInput}
        disabled={loading}
        placeholder="Staff, email, complaint text, category, assignment #, complaint # (#12 or 12)…"
        ariaLabel="Search assignments"
      />

      {/* Assignments List */}
      <div
        className={`rounded-3xl border overflow-hidden shadow-xl ${isDark ? "border-gray-800 bg-gray-900/60 backdrop-blur-xl" : "border-gray-100 bg-white"}`}
      >
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
              <UserPlus className="w-10 h-10 text-gray-400" />
            </div>
            <h3
              className={`text-2xl font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
            >
              {debouncedSearch ? "No matching assignments" : "No assignments yet"}
            </h3>
            <p
              className={`mt-3 max-w-md mx-auto ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              {debouncedSearch ? (
                <>
                  Nothing matches{" "}
                  <span className="font-medium text-red-500">
                    &ldquo;{debouncedSearch}&rdquo;
                  </span>
                  . Try different keywords or clear the search.
                </>
              ) : (
                <>Use the form above to assign complaints to staff members.</>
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
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {items.map((a, index) => (
              <div
                key={a.id}
                className={`group p-6 transition-all duration-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                  index === 0 ? "rounded-t-3xl" : ""
                } ${index === items.length - 1 ? "rounded-b-3xl" : ""}`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-xl font-semibold text-red-500">
                        #{a.id}
                      </span>
                      <span className="text-xs px-4 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                        Assigned
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                      <div>
                        <span className="text-gray-500">Staff: </span>
                        <span className="font-medium">
                          {a.staff?.name || "Unknown"}
                        </span>
                        {a.staff?.email ? (
                          <span
                            className={`ml-2 ${isDark ? "text-gray-500" : "text-gray-500"}`}
                          >
                            · {a.staff.email}
                          </span>
                        ) : null}
                      </div>
                      <div>
                        <span className="text-gray-500">Complaint: </span>
                        <Link
                          to={`/admin/dashboard/complaints/${a.complaint_id}`}
                          className="text-red-600 hover:underline inline-flex items-center gap-1"
                        >
                          #{a.complaint_id}
                          <ChevronRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="hidden sm:block shrink-0">
                      {formatDate(a.assigned_at)}
                    </div>
                    <button
                      type="button"
                      onClick={() => openStaffDetail(a.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                        isDark
                          ? "bg-gray-800 text-gray-100 hover:bg-gray-700"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                      }`}
                      title="View assigned staff and complaint summary"
                    >
                      <UserCircle className="w-4 h-4 shrink-0" />
                      Staff details
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(a.id)}
                      className="p-3 rounded-2xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                      title="Remove assignment"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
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

      {detailOpenId != null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="staff-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeStaffDetail();
          }}
        >
          <div
            className={`relative w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
              isDark
                ? "border-gray-700 bg-gray-900 text-gray-100"
                : "border-gray-200 bg-white text-gray-900"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${
                isDark ? "border-gray-800" : "border-gray-100"
              }`}
            >
              <h2
                id="staff-detail-title"
                className="text-lg font-semibold flex items-center gap-2"
              >
                <UserCircle className="w-5 h-5 text-red-500" />
                Assignment details
              </h2>
              <button
                type="button"
                onClick={closeStaffDetail}
                className={`p-2 rounded-xl transition-colors ${
                  isDark
                    ? "hover:bg-gray-800 text-gray-400"
                    : "hover:bg-gray-100 text-gray-500"
                }`}
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5 max-h-[min(70vh,520px)] overflow-y-auto">
              {detailState.loading ? (
                <div className="flex justify-center py-12">
                  <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : detailState.error ? (
                <div className="flex items-center gap-3 rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-red-500 text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  {detailState.error}
                </div>
              ) : detailState.data ? (
                <>
                  <div>
                    <p
                      className={`text-xs font-medium uppercase tracking-wide mb-2 ${
                        isDark ? "text-gray-500" : "text-gray-500"
                      }`}
                    >
                      Assigned staff
                    </p>
                    <div className="space-y-1">
                      <p className="text-lg font-semibold">
                        {detailState.data.staff?.name || "—"}
                      </p>
                      <p
                        className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
                      >
                        {detailState.data.staff?.email || "No email"}
                      </p>
                      <p
                        className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
                      >
                        Role:{" "}
                        <span className="font-medium">
                          {detailState.data.staff?.role || "—"}
                        </span>
                      </p>
                      <p
                        className={`text-sm ${isDark ? "text-gray-500" : "text-gray-500"}`}
                      >
                        Member since{" "}
                        {detailState.data.staff?.created_at
                          ? formatDate(detailState.data.staff.created_at)
                          : "—"}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`pt-4 border-t ${isDark ? "border-gray-800" : "border-gray-100"}`}
                  >
                    <p
                      className={`text-xs font-medium uppercase tracking-wide mb-2 ${
                        isDark ? "text-gray-500" : "text-gray-500"
                      }`}
                    >
                      Assignment
                    </p>
                    <p
                      className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Linked at{" "}
                      {detailState.data.assigned_at
                        ? formatDate(detailState.data.assigned_at)
                        : "—"}
                    </p>
                  </div>

                  <div
                    className={`pt-4 border-t ${isDark ? "border-gray-800" : "border-gray-100"}`}
                  >
                    <p
                      className={`text-xs font-medium uppercase tracking-wide mb-2 ${
                        isDark ? "text-gray-500" : "text-gray-500"
                      }`}
                    >
                      Complaint
                    </p>
                    <p className="font-mono text-red-500 font-semibold mb-1">
                      #{detailState.data.complaint_id}
                    </p>
                    {detailState.data.complaint ? (
                      <div
                        className={`text-sm space-y-1 ${isDark ? "text-gray-300" : "text-gray-700"}`}
                      >
                        <p>
                          <span className="text-gray-500">Status: </span>
                          {detailState.data.complaint.status}
                        </p>
                        <p>
                          <span className="text-gray-500">Priority: </span>
                          {detailState.data.complaint.priority}
                        </p>
                        <p className="line-clamp-3 mt-2">
                          {detailState.data.complaint.description || "—"}
                        </p>
                        {detailState.data.complaint.location ? (
                          <p
                            className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-500"}`}
                          >
                            {detailState.data.complaint.location}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    <Link
                      to={`/admin/dashboard/complaints/${detailState.data.complaint_id}`}
                      onClick={closeStaffDetail}
                      className="inline-flex items-center gap-1 mt-3 text-sm font-medium text-red-600 hover:text-red-700"
                    >
                      Open complaint
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
