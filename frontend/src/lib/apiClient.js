import { API_BASE } from "../config/api";

function normalizeErrorMessage(payload, fallback) {
  const msg = payload?.message;
  if (Array.isArray(msg)) return msg.join(", ");
  if (typeof msg === "string") return msg;
  return fallback;
}

/**
 * @param {string} path - path after API_BASE (e.g. '/complaints?page=1')
 * @param {RequestInit & { json?: unknown, form?: FormData, skipAuth?: boolean }} options
 */
export async function apiRequest(path, options = {}) {
  const { json, form, skipAuth, headers: optHeaders, ...rest } = options;
  const headers = { ...optHeaders };

  if (!skipAuth) {
    const token = localStorage.getItem("token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let body;
  if (form instanceof FormData) {
    body = form;
  } else if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  const url = `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
  const res = await fetch(url, { ...rest, headers, body });

  const payload = await res.json().catch(() => ({}));

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
    throw new Error("Session expired. Please sign in again.");
  }

  if (!res.ok) {
    throw new Error(
      normalizeErrorMessage(payload, res.statusText || "Request failed")
    );
  }

  return payload;
}
