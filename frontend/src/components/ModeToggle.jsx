import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeProvider";

export default function ModeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      className={`p-2 rounded-lg transition-colors ${
        isDark
          ? "hover:bg-gray-800 text-gray-300"
          : "hover:bg-gray-100 text-gray-700"
      }`}
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
