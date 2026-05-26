import { useTheme } from "../../context/ThemeProvider";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PaginationBar({ meta, onPageChange, disabled }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  if (!meta) return null;

  const { page, totalPages, hasNextPage, hasPreviousPage, total } = meta;
  const btn =
    `inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 ` +
    (isDark
      ? "bg-gray-800 text-gray-200 hover:bg-gray-700 border border-gray-700"
      : "bg-white text-gray-800 hover:bg-gray-50 border border-gray-200");

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t ${isDark ? "border-gray-800" : "border-gray-200"}`}
    >
      <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
        Page {page} of {totalPages}
        {typeof total === "number" ? ` · ${total} total` : ""}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className={btn}
          disabled={disabled || !hasPreviousPage}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="w-4 h-4" />
          Prev
        </button>
        <button
          type="button"
          className={btn}
          disabled={disabled || !hasNextPage}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
