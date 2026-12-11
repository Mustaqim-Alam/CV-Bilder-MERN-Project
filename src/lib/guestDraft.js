// A resume built before signing in lives only in this browser until the user
// creates an account; then it is copied to their account (see Pages/Build.jsx).
import { isContentEmpty, normalizeContent } from "./resume";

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
  /** True when the user actually wrote something, not just opened the editor. */
  hasContent() {
    return !isContentEmpty(normalizeContent(guestDraft.load()));
  },
};

/** Where to go after signing in: /build saves a pre-sign-in draft to the account first. */
export function afterSignInPath() {
  return guestDraft.hasContent() ? "/build" : "/dashboard";
}
