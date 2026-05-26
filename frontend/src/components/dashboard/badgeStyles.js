export function statusBadgeClass(status, isDark) {
  const map = {
    PENDING: isDark
      ? "bg-amber-500/15 text-amber-300 ring-amber-500/30"
      : "bg-amber-50 text-amber-800 ring-amber-200",
    IN_PROGRESS: isDark
      ? "bg-blue-500/15 text-blue-300 ring-blue-500/30"
      : "bg-blue-50 text-blue-800 ring-blue-200",
    RESOLVED: isDark
      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
      : "bg-emerald-50 text-emerald-800 ring-emerald-200",
    REJECTED: isDark
      ? "bg-rose-500/15 text-rose-300 ring-rose-500/30"
      : "bg-rose-50 text-rose-800 ring-rose-200",
    CLOSED: isDark
      ? "bg-gray-500/20 text-gray-300 ring-gray-600"
      : "bg-gray-100 text-gray-700 ring-gray-200",
  };
  return `inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold ring-1 ${map[status] || map.PENDING}`;
}

export function priorityBadgeClass(priority, isDark) {
  const map = {
    URGENT: isDark
      ? "bg-red-500/20 text-red-300 ring-red-500/40"
      : "bg-red-50 text-red-800 ring-red-200",
    HIGH: isDark
      ? "bg-orange-500/20 text-orange-300 ring-orange-500/35"
      : "bg-orange-50 text-orange-800 ring-orange-200",
    MEDIUM: isDark
      ? "bg-yellow-500/15 text-yellow-300 ring-yellow-500/30"
      : "bg-yellow-50 text-yellow-900 ring-yellow-200",
    LOW: isDark
      ? "bg-slate-500/20 text-slate-300 ring-slate-500/35"
      : "bg-slate-100 text-slate-700 ring-slate-200",
  };
  return `inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold ring-1 ${map[priority] || map.MEDIUM}`;
}

export function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
