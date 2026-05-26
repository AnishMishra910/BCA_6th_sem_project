import { useTheme } from "../../context/ThemeProvider";
import { Search, X } from "lucide-react";

export default function ComplaintSearchField({
  value,
  onChange,
  disabled = false,
  placeholder = "Search by description, location, category, or ID…",
  ariaLabel = "Search complaints",
  className = "",
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className={`relative ${className}`}>
      <Search
        className={`pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 ${
          isDark ? "text-gray-500" : "text-gray-400"
        }`}
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete="off"
        className={`w-full rounded-2xl border py-3.5 pl-12 pr-12 text-sm outline-none transition focus:ring-2 focus:ring-red-500/30 disabled:opacity-50 ${
          isDark
            ? "border-gray-700 bg-gray-900/80 text-gray-100 placeholder:text-gray-500"
            : "border-gray-200 bg-white text-gray-900 placeholder:text-gray-400"
        }`}
        aria-label={ariaLabel}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          disabled={disabled}
          className={`absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl transition hover:bg-gray-100 dark:hover:bg-gray-800 ${
            isDark ? "text-gray-400" : "text-gray-500"
          }`}
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
