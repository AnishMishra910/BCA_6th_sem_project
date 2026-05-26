import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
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
import { ChevronRight, PlusCircle, AlertCircle, Clock } from "lucide-react";

/* ─── tiny keyframe injection ─────────────────────────────────────────── */
const STYLES = `
@keyframes fadeSlideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes shimmer {
  0%   { background-position: -600px 0; }
  100% { background-position:  600px 0; }
}
@keyframes noticeIn {
  from { opacity: 0; transform: translateY(-8px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0)   scale(1);    }
}
@keyframes shake {
  0%,100% { transform: translateX(0); }
  20%     { transform: translateX(-6px); }
  40%     { transform: translateX(6px); }
  60%     { transform: translateX(-4px); }
  80%     { transform: translateX(4px); }
}
.anim-notice   { animation: noticeIn .35s cubic-bezier(.22,1,.36,1) both; }
.anim-shake    { animation: shake   .45s ease both; }
.anim-header   { animation: fadeSlideDown .45s cubic-bezier(.22,1,.36,1) both; }
.anim-card-in  { animation: fadeSlideUp .4s cubic-bezier(.22,1,.36,1) both; }

/* stagger helpers */
.stagger-1 { animation-delay: .04s; }
.stagger-2 { animation-delay: .08s; }
.stagger-3 { animation-delay: .12s; }
.stagger-4 { animation-delay: .16s; }
.stagger-5 { animation-delay: .20s; }
.stagger-6 { animation-delay: .24s; }
.stagger-7 { animation-delay: .28s; }
.stagger-8 { animation-delay: .32s; }
.stagger-9 { animation-delay: .36s; }
.stagger-10{ animation-delay: .40s; }

/* shimmer skeleton */
.skeleton-shimmer {
  background: linear-gradient(
    90deg,
    rgba(128,128,128,.12) 25%,
    rgba(128,128,128,.24) 50%,
    rgba(128,128,128,.12) 75%
  );
  background-size: 600px 100%;
  animation: shimmer 1.4s infinite linear;
}

/* row hover lift */
.complaint-row {
  transition: background .2s ease, transform .2s cubic-bezier(.22,1,.36,1),
              box-shadow .2s ease, opacity .15s ease;
}
.complaint-row:hover {
  transform: translateX(-3px) scale(1.002);
}

/* chevron arrow slide */
.row-arrow {
  transition: transform .25s cubic-bezier(.22,1,.36,1), opacity .2s ease;
  opacity: .5;
}
.complaint-row:hover .row-arrow {
  transform: translateX(5px);
  opacity: 1;
}

/* new-complaint button pulse ring on hover */
.btn-new {
  position: relative;
  transition: background .2s ease, transform .15s ease, box-shadow .2s ease;
}
.btn-new:hover  { transform: translateY(-1px) scale(1.02); }
.btn-new:active { transform: scale(.97); }

/* icon spin on btn hover */
.btn-new:hover .btn-icon {
  transform: rotate(12deg) scale(1.1);
  transition: transform .25s cubic-bezier(.22,1,.36,1);
}
.btn-icon { transition: transform .2s ease; }
`;

function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("ucpage-styles")) return;
  const el = document.createElement("style");
  el.id = "ucpage-styles";
  el.textContent = STYLES;
  document.head.appendChild(el);
}

/* ─── skeleton row ─────────────────────────────────────────────────────── */
function SkeletonRow({ index }) {
  return (
    <div
      className={`p-6 flex items-center gap-6 anim-card-in stagger-${Math.min(index + 1, 10)}`}
    >
      <div className="w-20 h-6 rounded-xl skeleton-shimmer" />
      <div className="flex-1 space-y-3">
        <div className="h-4 rounded skeleton-shimmer w-3/4" />
        <div className="h-4 rounded skeleton-shimmer w-1/2" />
      </div>
      <div className="flex gap-3">
        <div className="w-20 h-7 rounded-full skeleton-shimmer" />
        <div className="w-20 h-7 rounded-full skeleton-shimmer" />
      </div>
      <div className="w-24 h-6 rounded skeleton-shimmer" />
    </div>
  );
}

/* ─── main component ───────────────────────────────────────────────────── */
export default function UserComplaintsPage() {
  injectStyles();

  const location = useLocation();
  const notice = location.state?.notice;
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");

  /* key that changes whenever we get a fresh data set → re-mounts list for stagger */
  const [listKey, setListKey] = useState(0);

  const debouncedSearch = useDebouncedTrimmedSearch(searchInput, setPage);
  const limit = 10;
  const pageRef = useRef(page);
  pageRef.current = page;
  const debouncedSearchRef = useRef(debouncedSearch);
  debouncedSearchRef.current = debouncedSearch;

  const load = async (p = page, silent = false, search = debouncedSearch) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      const res = await apiRequest(buildComplaintsListUrl(p, limit, search));
      setItems(res.data || []);
      setMeta(res.meta || null);
      if (!silent) setListKey((k) => k + 1);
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

  /* stagger class for each row */
  const staggerClass = (i) => `stagger-${Math.min(i + 1, 10)}`;

  return (
    <div className="space-y-8 pb-12">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 anim-header">
        <div>
          <h1
            className={`text-4xl font-bold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}
          >
            My Complaints
          </h1>
          <p
            className={`mt-2 text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Track and manage all your submitted complaints
          </p>
        </div>

        <Link
          to="/user/dashboard/complaints/new"
          className="btn-new inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-500/30"
        >
          <PlusCircle className="btn-icon w-5 h-5" />
          New Complaint
        </Link>
      </div>

      {/* ── Notice ─────────────────────────────────────────────────────── */}
      {notice && (
        <div
          className={`anim-notice flex items-center gap-3 rounded-2xl border px-5 py-4 text-sm ${
            isDark
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            ✓
          </div>
          {notice}
        </div>
      )}

      {/* ── Error ──────────────────────────────────────────────────────── */}
      {error && (
        <div className="anim-shake flex items-center gap-3 rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4 text-red-500">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* ── Search ─────────────────────────────────────────────────────── */}
      <div className="anim-card-in stagger-1">
        <ComplaintSearchField
          value={searchInput}
          onChange={setSearchInput}
          disabled={loading}
        />
      </div>

      {/* ── Main Card ──────────────────────────────────────────────────── */}
      <div
        className={`rounded-3xl border overflow-hidden shadow-xl transition-shadow duration-500 ${
          isDark
            ? "border-gray-800 bg-gray-900/60 backdrop-blur-xl"
            : "border-gray-100 bg-white"
        }`}
      >
        {loading ? (
          /* ── Skeleton ── */
          <div
            className={`divide-y ${isDark ? "divide-gray-800" : "divide-gray-100"}`}
          >
            {[...Array(5)].map((_, i) => (
              <SkeletonRow key={i} index={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          /* ── Empty State ── */
          <div className="py-24 flex flex-col items-center justify-center text-center px-6 anim-card-in">
            <div
              className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-300 hover:scale-110 ${
                isDark ? "bg-gray-800" : "bg-gray-100"
              }`}
            >
              <Clock className="w-10 h-10 text-gray-400" />
            </div>
            <h3
              className={`text-2xl font-semibold mb-2 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              {debouncedSearch ? "No matching complaints" : "No complaints yet"}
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
                  You haven&apos;t filed any complaints yet. Start by creating
                  your first one.
                </>
              )}
            </p>

            {debouncedSearch ? (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className={`mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-medium border transition-all duration-200 hover:scale-105 active:scale-95 ${
                  isDark
                    ? "border-gray-600 text-gray-200 hover:bg-gray-800"
                    : "border-gray-300 text-gray-800 hover:bg-gray-50"
                }`}
              >
                Clear search
              </button>
            ) : (
              <Link
                to="/user/dashboard/complaints/new"
                className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-medium transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-red-500/20"
              >
                <PlusCircle className="w-5 h-5" />
                Create New Complaint
              </Link>
            )}
          </div>
        ) : (
          /* ── List ── */
          <div
            key={listKey}
            className={`divide-y ${isDark ? "divide-gray-800" : "divide-gray-100"}`}
          >
            {items.map((c, index) => (
              <Link
                key={c.id}
                to={`/user/dashboard/complaints/${c.id}`}
                className={`complaint-row group block p-6 anim-card-in ${staggerClass(index)} ${
                  isDark ? "hover:bg-gray-800/50" : "hover:bg-gray-50/80"
                } ${index === 0 ? "rounded-t-3xl" : ""} ${
                  index === items.length - 1 ? "rounded-b-3xl" : ""
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  {/* ID & Summary */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-lg font-semibold text-red-500">
                        #{c.id}
                      </span>
                      <span
                        className={`text-xs px-3 py-1 rounded-full transition-transform duration-200 group-hover:scale-105 ${priorityBadgeClass(c.priority, isDark)}`}
                      >
                        {c.priority}
                      </span>
                    </div>
                    <p
                      className={`line-clamp-2 text-base leading-relaxed transition-colors duration-200 ${
                        isDark ? "text-gray-200" : "text-gray-800"
                      }`}
                    >
                      {c.description}
                    </p>
                  </div>

                  {/* Status & Date */}
                  <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                    <div>
                      <span
                        className={`transition-transform duration-200 group-hover:scale-105 inline-block ${statusBadgeClass(c.status, isDark)}`}
                      >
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

                    <div className="flex items-center gap-2 text-red-500">
                      <span className="text-sm font-medium opacity-60 group-hover:opacity-100 transition-opacity duration-200">
                        View Details
                      </span>
                      <ChevronRight className="row-arrow w-5 h-5" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta && items.length > 0 && (
          <div
            className={`border-t px-6 py-5 transition-all duration-300 ${
              isDark ? "border-gray-800" : "border-gray-100"
            }`}
          >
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
