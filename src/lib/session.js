// Single place that knows how the session is persisted in the browser.
const TOKEN_KEY = "cv_token";
const USER_KEY = "cv_user";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) ?? null;
  } catch {
    return null;
  }
}

export function saveSession({ token, user }) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Google sign-in leaves the app, so the page to come back to is kept for that one round trip.
const RETURN_KEY = "cv_return_to";

export function rememberReturnTo(path) {
  if (path) sessionStorage.setItem(RETURN_KEY, path);
}

/** Reads and forgets the saved page. Only in-app paths, never another site. */
export function takeReturnTo() {
  const path = sessionStorage.getItem(RETURN_KEY);
  sessionStorage.removeItem(RETURN_KEY);
  return path?.startsWith("/") && !path.startsWith("//") ? path : null;
}
