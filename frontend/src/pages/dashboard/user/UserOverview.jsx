import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../../context/ThemeProvider";
import { apiRequest } from "../../../lib/apiClient";
import {
  statusBadgeClass,
  priorityBadgeClass,
  formatDate,
} from "../../../components/dashboard/badgeStyles";
import { FileText, PlusCircle, ChevronRight, Clock } from "lucide-react";
import { useOnComplaintsChanged } from "../../../context/ComplaintsRealtimeContext";

import { motion, AnimatePresence } from "framer-motion";

export default function UserOverview() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [total, setTotal] = useState(0);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadOverView(signal) {
    try {
      const res = await apiRequest("/complaints?page=1&limit=5&order_by=desc", {
        signal,
      });
      if (signal?.aborted) return;

      setRecent(res.data || []);
      setTotal(res.meta?.total ?? (res.data || []).length);
    } catch (err) {
      if (!signal?.aborted) {
        setRecent([]);
        setTotal(0);
      }
    }
  }

  // Realtime updates
  useOnComplaintsChanged(() => {
    loadOverView();
  });

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const res = await apiRequest(
          "/complaints?page=1&limit=5&order_by=desc",
          { signal: controller.signal },
        );

        setRecent(res.data || []);
        setTotal(res.meta?.total ?? (res.data || []).length);
      } catch (err) {
        if (!controller.signal.aborted) {
          setRecent([]);
          setTotal(0);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => {
      controller.abort();
    };
  }, []);

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
        delayChildren: 0.05,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 120, damping: 18 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 140, damping: 20 },
    },
    exit: {
      opacity: 0,
      y: 20,
      scale: 0.96,
      transition: { duration: 0.25, ease: "easeInOut" },
    },
  };

  // Loading Skeleton
  if (loading) {
    return (
      <div className="space-y-10">
        <div className="h-10 w-64 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />

        {/* Stat Card Skeleton */}
        <div
          className={`rounded-3xl border p-8 ${isDark ? "border-gray-800 bg-gray-900/60" : "border-gray-200 bg-white"}`}
        >
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />
            <div className="space-y-3 flex-1">
              <div className="h-4 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
              <div className="h-12 w-28 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />
            </div>
          </div>
        </div>

        {/* Recent Skeleton */}
        <div className="space-y-4">
          <div className="h-8 w-52 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`h-32 rounded-3xl animate-pulse ${isDark ? "bg-gray-900/60" : "bg-gray-100"}`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="space-y-10 pb-12"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1
            className={`text-4xl md:text-5xl font-bold tracking-tighter ${isDark ? "text-white" : "text-gray-900"}`}
          >
            Welcome back
          </h1>
          <p
            className={`mt-2 text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Here's what's happening with your complaints
          </p>
        </motion.div>

        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
          <Link
            to="/user/dashboard/complaints/new"
            className="group inline-flex items-center justify-center gap-3 px-7 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-xl shadow-red-500/40 transition-all"
          >
            <PlusCircle className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            New Complaint
          </Link>
        </motion.div>
      </div>

      {/* Total Complaints Card */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        whileHover={{ y: -6 }}
        className={`group rounded-3xl border p-8 ${
          isDark
            ? "border-gray-800 bg-gradient-to-br from-gray-900 to-gray-950"
            : "border-gray-100 bg-white shadow-sm hover:shadow-xl"
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <motion.div
              whileHover={{ scale: 1.15, rotate: 8 }}
              className={`inline-flex p-4 rounded-2xl mb-6 ${isDark ? "bg-red-600/20 text-red-400" : "bg-red-100 text-red-600"}`}
            >
              <FileText className="w-8 h-8" />
            </motion.div>

            <p
              className={`text-sm font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Total Complaints Filed
            </p>
            <motion.p
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              className={`text-6xl font-bold mt-2 tracking-tighter ${isDark ? "text-white" : "text-gray-900"}`}
            >
              {total}
            </motion.p>
          </div>

          <Link
            to="/user/dashboard/complaints"
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold transition-all hover:scale-105 ${
              isDark
                ? "bg-gray-800 hover:bg-gray-700 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-900"
            }`}
          >
            View All
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`text-2xl font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
          >
            Recent Complaints
          </motion.h2>

          {recent.length > 0 && (
            <Link
              to="/user/dashboard/complaints"
              className="text-sm font-medium flex items-center gap-1 text-red-600 hover:text-red-700 transition-colors"
            >
              View all complaints
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        <AnimatePresence>
          {recent.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`rounded-3xl border p-16 text-center ${isDark ? "border-gray-800 bg-gray-900/40" : "border-gray-200 bg-white"}`}
            >
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
                <Clock className="w-8 h-8 text-gray-400" />
              </div>
              <h3
                className={`text-xl font-medium mb-2 ${isDark ? "text-white" : "text-gray-900"}`}
              >
                No complaints yet
              </h3>
              <p
                className={`max-w-sm mx-auto ${isDark ? "text-gray-400" : "text-gray-600"}`}
              >
                Start by filing your first complaint. We'll keep track of
                everything here.
              </p>
              <Link
                to="/user/dashboard/complaints/new"
                className="mt-8 inline-block px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-medium transition-all hover:scale-105"
              >
                File Your First Complaint
              </Link>
            </motion.div>
          ) : (
            <motion.div
              key="complaints-list"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-4"
            >
              <AnimatePresence>
                {recent.map((row, index) => (
                  <motion.div
                    key={row.id} // Important: stable unique key
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    whileHover={{ y: -4, scale: 1.01 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Link
                      to={`/user/dashboard/complaints/${row.id}`}
                      className={`group block rounded-3xl border p-6 transition-all hover:shadow-lg ${
                        isDark
                          ? "border-gray-800 bg-gray-900/60 hover:border-red-900/50"
                          : "border-gray-200 bg-white hover:border-red-200"
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center gap-5">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="font-mono text-lg font-semibold text-red-500">
                              #{row.id}
                            </span>
                            <span
                              className={`px-4 py-1 text-xs font-medium rounded-full ${priorityBadgeClass(row.priority, isDark)}`}
                            >
                              {row.priority}
                            </span>
                          </div>

                          <p
                            className={`line-clamp-2 text-[17px] leading-relaxed font-medium ${isDark ? "text-gray-200" : "text-gray-900"}`}
                          >
                            {row.description}
                          </p>

                          <p
                            className={`text-sm mt-3 ${isDark ? "text-gray-500" : "text-gray-500"}`}
                          >
                            {formatDate(row.created_at)}
                          </p>
                        </div>

                        <div className="flex-shrink-0 flex items-center gap-4">
                          <span
                            className={`px-5 py-2 text-sm font-medium rounded-2xl ${statusBadgeClass(row.status, isDark)}`}
                          >
                            {row.status}
                          </span>

                          <div className="text-red-500 opacity-40 group-hover:opacity-100 transition-opacity">
                            <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
