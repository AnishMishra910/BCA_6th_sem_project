import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";

/**
 * @param {object} props
 * @param {string} props.label
 * @param {{ value: string|number, primary: string, secondary?: string, keywords: string }[]} props.options
 * @param {string} props.value - selected value as string (empty if none)
 * @param {(v: string) => void} props.onChange
 * @param {boolean} props.isDark
 * @param {string} props.inputClass
 * @param {string} [props.placeholder]
 * @param {string} [props.hint]
 * @param {boolean} [props.disabled]
 * @param {string} [props.emptyListMessage]
 */
export default function SearchableCombobox({
  label,
  options,
  value,
  onChange,
  isDark,
  inputClass,
  placeholder = "Type to search…",
  hint,
  disabled,
  emptyListMessage = "No matches.",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);

  const selected = useMemo(
    () => options.find((o) => String(o.value) === String(value)),
    [options, value]
  );

  useEffect(() => {
    const onDoc = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 80);
    return options
      .filter((o) => o.keywords.toLowerCase().includes(q))
      .slice(0, 80);
  }, [options, query]);

  const displayValue = open ? query : selected ? selected.primary : "";

  const pick = (opt) => {
    onChange(String(opt.value));
    setQuery("");
    setOpen(false);
  };

  const clear = () => {
    onChange("");
    setQuery("");
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative w-full">
      {label && (
        <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          {label}
        </label>
      )}
      {hint && (
        <p className={`text-[11px] mt-0.5 mb-1 ${isDark ? "text-gray-500" : "text-gray-500"}`}>
          {hint}
        </p>
      )}
      <div className="mt-1 flex gap-1">
        <div className="relative flex-1">
          <input
            type="text"
            className={`w-full pr-9 ${inputClass}`}
            disabled={disabled}
            placeholder={placeholder}
            value={displayValue}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!open) setOpen(true);
            }}
            onFocus={() => {
              setOpen(true);
              if (selected && !open) setQuery("");
            }}
            autoComplete="off"
          />
          <button
            type="button"
            tabIndex={-1}
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded ${isDark ? "text-gray-400" : "text-gray-500"}`}
            onClick={() => (open ? setOpen(false) : setOpen(true))}
            aria-label="Toggle list"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && !disabled && (
            <ul
              className={`absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl border shadow-lg ${
                isDark
                  ? "bg-gray-900 border-gray-700"
                  : "bg-white border-gray-200"
              }`}
            >
              {filtered.length === 0 ? (
                <li className={`px-3 py-3 text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  {emptyListMessage}
                </li>
              ) : (
                filtered.map((opt) => (
                  <li key={String(opt.value)}>
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                        String(opt.value) === String(value)
                          ? isDark
                            ? "bg-red-600/25 text-red-200"
                            : "bg-red-50 text-red-900"
                          : isDark
                            ? "hover:bg-gray-800 text-gray-200"
                            : "hover:bg-gray-50 text-gray-800"
                      }`}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick(opt)}
                    >
                      <div className="font-medium leading-snug">{opt.primary}</div>
                      {opt.secondary ? (
                        <div
                          className={`text-xs mt-0.5 ${isDark ? "text-gray-500" : "text-gray-500"}`}
                        >
                          {opt.secondary}
                        </div>
                      ) : null}
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
        {value ? (
          <button
            type="button"
            onClick={clear}
            className={`shrink-0 px-2 rounded-xl border flex items-center justify-center cursor-pointer ${
              isDark
                ? "border-gray-700 text-gray-400 hover:bg-gray-800"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
            title="Clear"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
