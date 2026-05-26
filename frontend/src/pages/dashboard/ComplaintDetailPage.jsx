import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeProvider";
import { apiRequest } from "../../lib/apiClient";
import {
  statusBadgeClass,
  priorityBadgeClass,
  formatDate,
} from "../../components/dashboard/badgeStyles";
import {
  ArrowLeft,
  Trash2,
  MessageSquare,
  Send,
  Star,
  PencilLine,
  Clock,
  Image as ImageIcon,
} from "lucide-react";

// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";

const STATUSES = ["PENDING", "IN_PROGRESS", "RESOLVED", "REJECTED", "CLOSED"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function dashboardBase(pathname) {
  const m = pathname.match(/^(\/(?:admin|staff|user)\/dashboard)/);
  return m ? m[1] : "/user/dashboard";
}

function mergeActivities(data) {
  const s = (data?.status_activity || []).map((a) => ({
    ...a,
    kind: "status",
    label: `${a.from_status} → ${a.to_status}`,
  }));
  const p = (data?.priority_activity || []).map((a) => ({
    ...a,
    kind: "priority",
    label: `${a.from_priority} → ${a.to_priority}`,
  }));
  return [...s, ...p].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at),
  );
}

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const base = dashboardBase(location.pathname);
  const normalizedRole = (localStorage.getItem("role") || "").toUpperCase();
  const role = normalizedRole;

  const [complaint, setComplaint] = useState(null);
  const [activityData, setActivityData] = useState(null);
  const [comments, setComments] = useState([]);
  const [feedbackWrap, setFeedbackWrap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [desc, setDesc] = useState("");
  const [loc, setLoc] = useState("");

  const [commentText, setCommentText] = useState("");
  const [noteByActivity, setNoteByActivity] = useState({});

  const [fbComment, setFbComment] = useState("");
  const [fbRating, setFbRating] = useState(5);
  const [editingFb, setEditingFb] = useState(null);

  const activities = useMemo(
    () => mergeActivities(activityData),
    [activityData],
  );

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [c, act, com, fb] = await Promise.all([
        apiRequest(`/complaints/${id}`),
        apiRequest(`/complaints/${id}/complaint-activity`),
        apiRequest(`/complaints/${id}/comments?page=1&limit=50&order_by=asc`),
        apiRequest(`/feedback/${id}`),
      ]);

      const comp = c.data;
      setComplaint(comp);
      setStatus(comp?.status || "");
      setPriority(comp?.priority || "");
      setDesc(comp?.description || "");
      setLoc(comp?.location || "");
      setActivityData(act.data);
      setComments(com.data || []);
      setFeedbackWrap(fb.data);
    } catch (e) {
      setError(e.message || "Failed to load complaint");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const canStaffAdmin = role === "STAFF" || role === "ADMIN";
  const isAdmin = role === "ADMIN";
  const isUser = role === "USER";
  const canFeedback = isUser || isAdmin;

  const applyStaffUpdate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    if (status) fd.append("status", status);
    if (priority) fd.append("priority", priority);
    try {
      await apiRequest(`/complaints/${id}`, { method: "PUT", form: fd });
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const applyUserUpdate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("description", desc);
    fd.append("location", loc);
    try {
      await apiRequest(`/complaints/${id}`, { method: "PUT", form: fd });
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const postComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await apiRequest(`/complaints/${id}/comments`, {
        method: "POST",
        json: { comment: commentText.trim() },
      });
      setCommentText("");
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const saveActivityNote = async (activityId) => {
    const note = noteByActivity[activityId]?.trim();
    if (!note) return;
    try {
      await apiRequest(
        `/complaints/${id}/complaint-activity/add-note/${activityId}`,
        {
          method: "PUT",
          json: { note },
        },
      );
      setNoteByActivity((prev) => ({ ...prev, [activityId]: "" }));
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const onDeleteComplaint = async () => {
    if (
      !window.confirm(`Delete complaint #${id}? This action cannot be undone.`)
    )
      return;
    try {
      await apiRequest(`/complaints/${id}`, { method: "DELETE" });
      navigate(`${base}/complaints`);
    } catch (err) {
      alert(err.message);
    }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!fbComment.trim()) return;
    try {
      if (editingFb) {
        await apiRequest(`/feedback/${id}/${editingFb}`, {
          method: "PUT",
          json: { comment: fbComment.trim(), rating: fbRating },
        });
      } else {
        await apiRequest(`/feedback/${id}`, {
          method: "POST",
          json: { comment: fbComment.trim(), rating: fbRating },
        });
      }
      setFbComment("");
      setEditingFb(null);
      setFbRating(5);
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteFeedback = async (fid) => {
    if (!window.confirm("Delete this feedback?")) return;
    try {
      await apiRequest(`/feedback/${id}/${fid}`, { method: "DELETE" });
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const cardClass = `rounded-3xl border p-7 transition-all duration-500 ${
    isDark
      ? "border-gray-800 bg-gray-900/60 backdrop-blur-xl"
      : "border-gray-100 bg-white shadow-sm"
  }`;

  const inputClass = `w-full rounded-2xl border px-4 py-3 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500 ${
    isDark
      ? "bg-gray-950 border-gray-700 text-white placeholder-gray-500"
      : "bg-white border-gray-200 text-gray-900 placeholder-gray-400"
  }`;

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 130, damping: 20 },
    },
    exit: { opacity: 0, y: 20, scale: 0.97, transition: { duration: 0.25 } },
  };

  if (loading && !complaint) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error && !complaint) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 text-lg">{error}</p>
        <Link
          to={`${base}/complaints`}
          className="mt-6 inline-flex items-center gap-2 text-red-600 hover:underline"
        >
          ← Back to complaints
        </Link>
      </div>
    );
  }

  const feedbacks = feedbackWrap?.feedbacks || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto space-y-10 pb-12"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={`${base}/complaints`}
          className={`inline-flex items-center gap-3 text-sm font-medium transition-all hover:-translate-x-1 ${isDark ? "text-gray-400 hover:text-white" : "text-gray-600 hover:text-gray-900"}`}
        >
          <div className="p-2 rounded-2xl bg-gray-100 dark:bg-gray-800">
            <ArrowLeft className="w-5 h-5" />
          </div>
          Back to Complaints
        </Link>

        {isAdmin && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onDeleteComplaint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-medium bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Delete Complaint
          </motion.button>
        )}
      </div>

      {/* Complaint Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center gap-4"
      >
        <div className="font-mono text-3xl font-bold text-red-500">
          #{complaint?.id}
        </div>
        <div className="flex flex-wrap gap-3">
          <span className={statusBadgeClass(complaint?.status, isDark)}>
            {complaint?.status}
          </span>
          <span className={priorityBadgeClass(complaint?.priority, isDark)}>
            {complaint?.priority}
          </span>
        </div>
        <p
          className={`ml-auto text-sm ${isDark ? "text-gray-500" : "text-gray-500"}`}
        >
          Created {formatDate(complaint?.created_at)}
        </p>
      </motion.div>

      {/* Main Complaint Card */}
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        className={cardClass}
      >
        {isUser ? (
          <>
            <div className="flex items-center gap-4 mb-6">
              <div
                className={`p-4 rounded-2xl ${isDark ? "bg-red-600/20 text-red-400" : "bg-red-100 text-red-600"}`}
              >
                <PencilLine className="w-7 h-7" />
              </div>
              <div>
                <h2
                  className={`text-2xl font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  Your Complaint
                </h2>
                <p
                  className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
                >
                  You can edit description and location anytime
                </p>
              </div>
            </div>

            <form onSubmit={applyUserUpdate} className="space-y-6">
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}
                >
                  Description
                </label>
                <textarea
                  className={`${inputClass} min-h-[140px]`}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  required
                />
              </div>
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}
                >
                  Location
                </label>
                <input
                  className={inputClass}
                  value={loc}
                  onChange={(e) => setLoc(e.target.value)}
                  required
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-2xl transition-all active:scale-95"
              >
                Save Changes
              </motion.button>
            </form>

            {/* Images */}
            {complaint?.images?.length > 0 && (
              <div className="mt-10">
                <h3
                  className={`text-lg font-semibold mb-4 flex items-center gap-2 ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  <ImageIcon className="w-5 h-5" /> Attached Photos
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {complaint.images.map((url, idx) => (
                    <motion.a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      whileHover={{ scale: 1.04 }}
                      className="group rounded-2xl overflow-hidden border border-gray-700/30 hover:border-red-500/50 transition-all"
                    >
                      <img
                        src={url}
                        alt="attachment"
                        className="w-full aspect-video object-cover"
                      />
                    </motion.a>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* Staff/Admin View */
          <>
            <h2
              className={`text-2xl font-semibold mb-6 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Complaint Details
            </h2>
            <p
              className={`text-lg leading-relaxed ${isDark ? "text-gray-200" : "text-gray-800"}`}
            >
              {complaint?.description}
            </p>
            <p
              className={`mt-6 text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              <span className="font-medium">Location:</span>{" "}
              {complaint?.location}
            </p>

            {complaint?.images?.length > 0 && (
              <div className="mt-10">
                <h3
                  className={`text-lg font-semibold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  Attached Images
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {complaint.images.map((url, idx) => (
                    <motion.a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      whileHover={{ scale: 1.04 }}
                      className="rounded-2xl overflow-hidden border hover:border-red-500 transition-all"
                    >
                      <img
                        src={url}
                        alt=""
                        className="w-full aspect-video object-cover"
                      />
                    </motion.a>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>

      {/* Staff Update Section */}
      {canStaffAdmin && (
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className={cardClass}
        >
          <h2
            className={`text-xl font-semibold mb-6 ${isDark ? "text-white" : "text-gray-900"}`}
          >
            Update Status & Priority
          </h2>
          <form
            onSubmit={applyStaffUpdate}
            className="grid md:grid-cols-2 gap-6"
          >
            <div>
              <label
                className={`text-sm font-medium mb-2 block ${isDark ? "text-gray-300" : "text-gray-700"}`}
              >
                Status
              </label>
              <select
                className={inputClass}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className={`text-sm font-medium mb-2 block ${isDark ? "text-gray-300" : "text-gray-700"}`}
              >
                Priority
              </label>
              <select
                className={inputClass}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-2xl transition-all"
              >
                Update Status & Priority
              </motion.button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Activity Timeline */}
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        className={cardClass}
      >
        <h2
          className={`text-xl font-semibold mb-6 flex items-center gap-3 ${isDark ? "text-white" : "text-gray-900"}`}
        >
          <Clock className="w-6 h-6 text-red-500" />
          Activity Timeline
        </h2>

        <AnimatePresence>
          {activities.length === 0 ? (
            <p
              className={`text-center py-12 ${isDark ? "text-gray-500" : "text-gray-600"}`}
            >
              No activity recorded yet.
            </p>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-5"
            >
              {activities.map((a, index) => (
                <motion.div
                  key={`${a.kind}-${a.id}`}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  whileHover={{ y: -2 }}
                  className={`rounded-2xl border p-6 transition-all hover:shadow-md ${isDark ? "border-gray-800 bg-gray-950/50" : "border-gray-100 bg-gray-50"}`}
                >
                  <div className="flex justify-between text-sm">
                    <span className="uppercase tracking-widest font-medium text-red-500">
                      {a.kind}
                    </span>
                    <span
                      className={isDark ? "text-gray-500" : "text-gray-500"}
                    >
                      {formatDate(a.created_at)}
                    </span>
                  </div>
                  <p
                    className={`mt-3 text-lg font-medium ${isDark ? "text-gray-200" : "text-gray-900"}`}
                  >
                    {a.label}
                  </p>
                  <p
                    className={`text-sm mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}
                  >
                    By {a.changed_by?.name || "System"}
                  </p>

                  {a.note && (
                    <div
                      className={`mt-4 p-4 rounded-xl bg-black/5 dark:bg-white/5 text-sm italic ${isDark ? "text-gray-400" : "text-gray-700"}`}
                    >
                      Note: {a.note}
                    </div>
                  )}

                  {canStaffAdmin && (
                    <div className="mt-5 flex gap-3">
                      <input
                        className={inputClass}
                        placeholder="Add internal note..."
                        value={noteByActivity[a.id] ?? ""}
                        onChange={(e) =>
                          setNoteByActivity((prev) => ({
                            ...prev,
                            [a.id]: e.target.value,
                          }))
                        }
                      />
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => saveActivityNote(a.id)}
                        className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-2xl text-sm font-medium transition-all"
                      >
                        Save Note
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Comments Section */}
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        className={cardClass}
      >
        <h2
          className={`text-xl font-semibold mb-6 flex items-center gap-3 ${isDark ? "text-white" : "text-gray-900"}`}
        >
          <MessageSquare className="w-6 h-6 text-red-500" />
          Comments
        </h2>

        {(isUser || role === "STAFF") && (
          <form onSubmit={postComment} className="flex gap-3 mb-8">
            <input
              className={inputClass}
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl flex items-center gap-2 font-medium transition-all active:scale-95"
            >
              <Send className="w-4 h-4" /> Post
            </motion.button>
          </form>
        )}

        <AnimatePresence>
          {comments.length === 0 ? (
            <p
              className={`py-8 text-center ${isDark ? "text-gray-500" : "text-gray-600"}`}
            >
              No comments yet.
            </p>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              {comments.map((cmt) => (
                <motion.div
                  key={cmt.id}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className={`rounded-2xl border p-5 ${isDark ? "border-gray-800" : "border-gray-100"}`}
                >
                  <p
                    className={`text-[15px] leading-relaxed ${isDark ? "text-gray-200" : "text-gray-800"}`}
                  >
                    {cmt.comment}
                  </p>
                  <p
                    className={`mt-4 text-xs ${isDark ? "text-gray-500" : "text-gray-500"}`}
                  >
                    {cmt.user?.name && (
                      <span className="font-medium">{cmt.user.name}</span>
                    )}
                    <span className="mx-2">•</span>
                    {formatDate(cmt.created_at)}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Feedback Section */}
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        className={cardClass}
      >
        <h2
          className={`text-xl font-semibold mb-6 flex items-center gap-3 ${isDark ? "text-white" : "text-gray-900"}`}
        >
          <Star className="w-6 h-6 text-amber-500" />
          Feedback
        </h2>

        {canFeedback && (
          <form onSubmit={submitFeedback} className="mb-10 space-y-5">
            <textarea
              className={`${inputClass} min-h-[100px]`}
              placeholder="Share your feedback about how this complaint was handled..."
              value={fbComment}
              onChange={(e) => setFbComment(e.target.value)}
              required
            />
            <div className="flex items-center gap-4">
              <label
                className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
              >
                Rating
              </label>
              <input
                type="number"
                min="1"
                max="5"
                className={`w-20 ${inputClass}`}
                value={fbRating}
                onChange={(e) => setFbRating(Number(e.target.value))}
              />
              <span className="text-sm text-gray-500">/ 5 stars</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-2xl transition-all"
            >
              {editingFb ? "Update Feedback" : "Submit Feedback"}
            </motion.button>
          </form>
        )}

        <AnimatePresence>
          {feedbacks.length === 0 ? (
            <p
              className={`text-center py-12 ${isDark ? "text-gray-500" : "text-gray-600"}`}
            >
              No feedback submitted yet.
            </p>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-6"
            >
              {feedbacks.map((f) => (
                <motion.div
                  key={f.id}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className={`rounded-2xl border p-6 ${isDark ? "border-gray-800" : "border-gray-100"}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="text-3xl font-bold text-amber-500">
                      {f.rating} ★
                    </div>
                    {canFeedback && (
                      <div className="flex gap-4 text-xs">
                        <button
                          onClick={() => {
                            setEditingFb(f.id);
                            setFbComment(f.comment);
                            setFbRating(f.rating);
                          }}
                          className="text-red-500 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteFeedback(f.id)}
                          className="text-gray-500 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                  <p
                    className={`mt-4 text-sm ${isDark ? "text-gray-200" : "text-gray-800"}`}
                  >
                    {f.comment}
                  </p>
                  <p
                    className={`mt-4 text-xs ${isDark ? "text-gray-500" : "text-gray-500"}`}
                  >
                    {f.user?.name} • {formatDate(f.created_at)}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
