import { useEffect, useState } from "react";
import { useTheme } from "../../../context/ThemeProvider";
import { apiRequest } from "../../../lib/apiClient";
import { Plus, Pencil, Trash2, FolderTree } from "lucide-react";

export default function AdminCategoriesPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/category");
      setList(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setError(e.message || "Failed to load categories");
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await apiRequest("/category", {
        method: "POST",
        json: { name: name.trim() },
      });
      setName("");
      load();
    } catch (err) {
      alert(err.message || "Failed to create category");
    }
  };

  const startEdit = (row) => {
    setEditing(row.id);
    setEditName(row.name);
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return;
    try {
      await apiRequest(`/category/${id}`, {
        method: "PATCH",
        json: { name: editName.trim() },
      });
      setEditing(null);
      setEditName("");
      load();
    } catch (err) {
      alert(err.message || "Failed to update category");
    }
  };

  const remove = async (id) => {
    if (
      !window.confirm(
        "Delete this category? All complaints in this category may be affected.",
      )
    )
      return;
    try {
      await apiRequest(`/category/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert(err.message || "Failed to delete category");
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
          Categories Management
        </h1>
        <p
          className={`mt-3 text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
        >
          Create, edit, and manage complaint categories
        </p>
      </div>

      {/* Add New Category */}
      <div
        className={`rounded-3xl border p-8 ${isDark ? "border-gray-800 bg-gray-900/60 backdrop-blur-xl" : "border-gray-100 bg-white shadow-sm"}`}
      >
        <form onSubmit={create} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label
              className={`text-sm font-medium mb-2 block ${isDark ? "text-gray-300" : "text-gray-700"}`}
            >
              New Category Name
            </label>
            <input
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Road Maintenance, Water Supply, Electricity"
              required
            />
          </div>
          <button
            type="submit"
            className="mt-auto px-8 py-3.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-semibold rounded-2xl flex items-center gap-3 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Category
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4 text-red-500 flex items-center gap-3">
          <span>{error}</span>
        </div>
      )}

      {/* Categories List */}
      <div
        className={`rounded-3xl border overflow-hidden ${isDark ? "border-gray-800 bg-gray-900/60" : "border-gray-100 bg-white shadow-sm"}`}
      >
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : list.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
              <FolderTree className="w-8 h-8 text-gray-400" />
            </div>
            <h3
              className={`text-xl font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
            >
              No categories yet
            </h3>
            <p className={`mt-2 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              Add your first category above
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {list.map((row) => (
              <div
                key={row.id}
                className="group px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                {editing === row.id ? (
                  <div className="flex-1 flex gap-3 items-center flex-wrap">
                    <input
                      className={inputClass}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                    />
                    <button
                      onClick={() => saveEdit(row.id)}
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-2xl text-sm font-medium transition-all"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditing(null);
                        setEditName("");
                      }}
                      className={`px-6 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                        isDark
                          ? "bg-gray-800 hover:bg-gray-700"
                          : "bg-gray-100 hover:bg-gray-200"
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1">
                      <p
                        className={`font-semibold text-lg ${isDark ? "text-white" : "text-gray-900"}`}
                      >
                        {row.name}
                      </p>
                      <p
                        className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-500"}`}
                      >
                        ID: {row.id}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => startEdit(row)}
                        className={`p-3 rounded-2xl transition-all hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300`}
                      >
                        <Pencil className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => remove(row.id)}
                        className={`p-3 rounded-2xl transition-all hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
