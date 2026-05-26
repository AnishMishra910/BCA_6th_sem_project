import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../../../context/ThemeProvider";
import { apiRequest } from "../../../lib/apiClient";
import { ArrowLeft, Upload, X, Loader2, AlertCircle } from "lucide-react";

const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

/* ─── keyframes injection ──────────────────────────────────────────────── */
const STYLES = `
@keyframes ncFadeSlideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes ncFadeSlideUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes ncShake {
  0%,100% { transform: translateX(0); }
  20%     { transform: translateX(-6px); }
  40%     { transform: translateX(6px); }
  60%     { transform: translateX(-4px); }
  80%     { transform: translateX(4px); }
}
@keyframes ncPreviewPop {
  from { opacity: 0; transform: scale(.85); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes ncPulse {
  0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,.35); }
  50%     { box-shadow: 0 0 0 6px rgba(239,68,68,0); }
}
.nc-header    { animation: ncFadeSlideDown .4s cubic-bezier(.22,1,.36,1) both; }
.nc-back      { animation: ncFadeSlideDown .35s cubic-bezier(.22,1,.36,1) both; }
.nc-card      { animation: ncFadeSlideUp .45s cubic-bezier(.22,1,.36,1) both .05s; }
.nc-shake     { animation: ncShake .45s ease both; }
.nc-field-1   { animation: ncFadeSlideUp .38s cubic-bezier(.22,1,.36,1) both .06s; }
.nc-field-2   { animation: ncFadeSlideUp .38s cubic-bezier(.22,1,.36,1) both .12s; }
.nc-field-3   { animation: ncFadeSlideUp .38s cubic-bezier(.22,1,.36,1) both .18s; }
.nc-field-4   { animation: ncFadeSlideUp .38s cubic-bezier(.22,1,.36,1) both .24s; }
.nc-field-5   { animation: ncFadeSlideUp .38s cubic-bezier(.22,1,.36,1) both .30s; }
.nc-submit    { animation: ncFadeSlideUp .38s cubic-bezier(.22,1,.36,1) both .36s; }
.nc-preview   { animation: ncPreviewPop .28s cubic-bezier(.22,1,.36,1) both; }

/* back link hover */
.nc-back-link {
  transition: transform .2s cubic-bezier(.22,1,.36,1), color .15s ease;
}
.nc-back-link:hover { transform: translateX(-4px); }
.nc-back-icon {
  transition: background .2s ease, transform .2s cubic-bezier(.22,1,.36,1);
}
.nc-back-link:hover .nc-back-icon {
  transform: translateX(-2px);
}

/* input focus ring */
.nc-input {
  transition: border-color .2s ease, box-shadow .2s ease, background .2s ease;
}
.nc-input:focus {
  outline: none;
  border-color: rgb(239 68 68);
  box-shadow: 0 0 0 3px rgba(239,68,68,.15);
}

/* priority pill */
.nc-priority {
  transition: background .18s ease, color .18s ease,
              transform .18s cubic-bezier(.22,1,.36,1),
              box-shadow .18s ease;
}
.nc-priority:hover:not(.nc-priority-active) { transform: translateY(-1px); }
.nc-priority-active {
  transform: scale(1.07);
  animation: ncPulse .6s ease;
}

/* upload zone */
.nc-upload-zone {
  transition: border-color .2s ease, background .2s ease, transform .2s cubic-bezier(.22,1,.36,1);
}
.nc-upload-zone:hover {
  border-color: rgba(239,68,68,.55);
  transform: scale(1.01);
}

/* preview remove btn */
.nc-remove-btn {
  transition: opacity .15s ease, transform .15s ease;
  opacity: 0;
}
.nc-preview-item:hover .nc-remove-btn {
  opacity: 1;
  transform: scale(1.1);
}

/* submit button */
.nc-submit-btn {
  transition: background .2s ease, transform .15s cubic-bezier(.22,1,.36,1),
              box-shadow .2s ease, opacity .2s ease;
}
.nc-submit-btn:not(:disabled):hover {
  transform: translateY(-1px) scale(1.01);
  box-shadow: 0 12px 28px rgba(239,68,68,.35);
}
.nc-submit-btn:not(:disabled):active { transform: scale(.98); }
`;

function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("nc-styles")) return;
  const el = document.createElement("style");
  el.id = "nc-styles";
  el.textContent = STYLES;
  document.head.appendChild(el);
}

export default function UserNewComplaintPage() {
  injectStyles();

  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  /* shake key — increment to re-trigger shake on repeated errors */
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiRequest("/category");
        const list = Array.isArray(res.data) ? res.data : [];
        setCategories(list);
        if (list[0]?.id) setCategoryId(String(list[0].id));
      } catch (err) {
        console.error(err);
        setCategories([]);
      }
    })();
  }, []);

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []).slice(0, 5);
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
  };

  const removeFile = (index) => {
    setFiles((f) => f.filter((_, i) => i !== index));
    setPreviews((p) => p.filter((_, i) => i !== index));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("description", description);
      fd.append("location", location);
      fd.append("category_id", String(categoryId));
      fd.append("priority", priority);
      files.forEach((f) => fd.append("files", f));

      const res = await apiRequest("/complaints", { method: "POST", form: fd });
      const newId = res?.data?.id;

      if (newId != null && String(newId) !== "") {
        navigate(`/user/dashboard/complaints/${newId}`, { replace: true });
      } else {
        navigate("/user/dashboard/complaints", {
          replace: true,
          state: { notice: "Complaint submitted successfully!" },
        });
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `nc-input w-full rounded-2xl border px-4 py-3 text-sm ${
    isDark
      ? "bg-gray-900/70 border-gray-700 text-white placeholder-gray-500"
      : "bg-white border-gray-200 text-gray-900 placeholder-gray-400"
  }`;

  const labelClass = `text-sm font-semibold mb-1.5 block ${isDark ? "text-gray-300" : "text-gray-700"}`;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      {/* ── Back ─────────────────────────────────────────────────────────── */}
      <div className="nc-back">
        <Link
          to="/user/dashboard/complaints"
          className={`nc-back-link inline-flex items-center gap-2 text-sm font-medium ${
            isDark
              ? "text-gray-400 hover:text-white"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <div
            className={`nc-back-icon p-2 rounded-xl transition-colors ${
              isDark
                ? "bg-gray-800 group-hover:bg-red-900/30"
                : "bg-gray-100 group-hover:bg-red-100"
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
          </div>
          Back to Complaints
        </Link>
      </div>

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="nc-header space-y-2">
        <h1
          className={`text-4xl font-bold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}
        >
          File a New Complaint
        </h1>
        <p className={`text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Tell us what happened. We'll handle it as quickly as possible.
        </p>
      </div>

      {/* ── Form Card ────────────────────────────────────────────────────── */}
      <form
        onSubmit={submit}
        className={`nc-card rounded-3xl border p-8 shadow-xl ${
          isDark
            ? "border-gray-800 bg-gray-900/60 backdrop-blur-xl"
            : "border-gray-100 bg-white shadow-gray-200/60"
        }`}
      >
        {/* Error */}
        {error && (
          <div
            key={shakeKey}
            className="nc-shake mb-6 flex items-center gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="space-y-7">
          {/* Category */}
          <div className="nc-field-1">
            <label className={labelClass}>Category</label>
            <select
              className={`${inputClass} cursor-pointer`}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              {categories.length === 0 ? (
                <option value="">No categories available</option>
              ) : (
                categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Description */}
          <div className="nc-field-2">
            <label className={labelClass}>Description</label>
            <textarea
              className={`${inputClass} min-h-[140px] resize-y`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please describe your complaint in detail..."
              required
            />
          </div>

          {/* Location */}
          <div className="nc-field-3">
            <label className={labelClass}>Location</label>
            <input
              type="text"
              className={inputClass}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Ward 5, Biratnagar or near City Mall"
              required
            />
          </div>

          {/* Priority */}
          <div className="nc-field-4">
            <label className={labelClass}>Priority</label>
            <div className="flex gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`nc-priority flex-1 py-3 px-5 rounded-2xl text-sm font-medium ${
                    priority === p
                      ? "nc-priority-active bg-red-600 text-white shadow-lg shadow-red-500/30"
                      : isDark
                        ? "bg-gray-800 hover:bg-gray-700 text-gray-300"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* File Upload */}
          <div className="nc-field-5">
            <label className={labelClass}>Attach Images (Max 5)</label>

            <label
              className={`nc-upload-zone block border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer ${
                isDark
                  ? "border-gray-700 hover:bg-gray-900/50"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <Upload className="w-10 h-10 mx-auto mb-3 text-red-500" />
              <p
                className={`font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
              >
                Click to upload images
              </p>
              <p className="text-xs text-gray-500 mt-1">
                PNG, JPG, JPEG up to 5 files
              </p>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
              />
            </label>

            {/* Previews */}
            {previews.length > 0 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {previews.map((preview, index) => (
                  <div
                    key={preview}
                    className="nc-preview nc-preview-item relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <img
                      src={preview}
                      alt={`preview-${index}`}
                      className="w-full h-20 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="nc-remove-btn absolute top-1 right-1 p-1 bg-black/70 text-white rounded-full"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={
            loading || !categoryId || !description.trim() || !location.trim()
          }
          className="nc-submit nc-submit-btn mt-10 w-full py-4 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-lg flex items-center justify-center gap-3 shadow-lg shadow-red-500/30"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Submitting Complaint...
            </>
          ) : (
            "Submit Complaint"
          )}
        </button>
      </form>
    </div>
  );
}
