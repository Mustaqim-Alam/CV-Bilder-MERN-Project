// A resume built before signing in lives only in this browser until the user
// creates an account; then it is copied to their account (see Pages/Build.jsx).
const KEY = "cv_guest_draft";

export const guestDraft = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch {
      return null;
    }
  },
  save(content) {
    localStorage.setItem(KEY, JSON.stringify(content));
  },
  clear() {
    localStorage.removeItem(KEY);
  },
};
