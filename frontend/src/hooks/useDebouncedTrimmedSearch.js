import { useEffect, useState } from "react";

/**
 * Debounces trimmed search input and resets pagination to page 1 when the
 * debounced value actually changes.
 */
export function useDebouncedTrimmedSearch(searchInput, setPage, delay = 350) {
  const [debounced, setDebounced] = useState(() => searchInput.trim());

  useEffect(() => {
    const id = setTimeout(() => {
      const next = searchInput.trim();
      setDebounced((prev) => {
        if (prev !== next) {
          setPage(1);
        }
        return next;
      });
    }, delay);
    return () => clearTimeout(id);
  }, [searchInput, delay, setPage]);

  return debounced;
}
