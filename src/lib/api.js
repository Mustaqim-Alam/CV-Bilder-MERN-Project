import axios from "axios";
import { getToken } from "./session";

export const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 20000,
});

// Attach the auth token to every request, so callers never handle headers.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let unauthorizedHandler = null;

/** Registers what happens when the server rejects an existing session (expired / revoked token). */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only treat 401 as "session expired" when we actually had a session;
    // a 401 from the login form is just a wrong password.
    if (error.response?.status === 401 && getToken()) {
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  }
);

/**
 * Free hosts put the API to sleep when nobody uses it, and waking takes a while.
 * Knocking when the app opens means it is usually awake by the time someone signs in.
 */
export function wakeApi() {
  if (API_URL) fetch(`${API_URL}/health`).catch(() => {});
}

export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error?.code === "ERR_NETWORK") return "Can't reach the server. Check your connection and try again.";
  if (error?.code === "ECONNABORTED") return "The server took too long to respond. Please try again.";
  return error?.response?.data?.message || fallback;
}

export default api;
