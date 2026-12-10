import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Debounced, ordered autosave.
 *
 * - `schedule(value)` remembers the latest value and saves it after `delay` ms of quiet.
 * - Saves run one at a time, in order, so an older request can never overwrite a newer one.
 * - A failed save keeps the value pending; `flush()` retries it.
 *
 * status: "idle" | "pending" | "saving" | "saved" | "error"
 */
export function useAutosave(save, { delay = 800 } = {}) {
  const [status, setStatus] = useState("idle");
  const saveRef = useRef(save);
  const timerRef = useRef(null);
  const pendingRef = useRef(null);
  const queueRef = useRef(Promise.resolve());

  useLayoutEffect(() => {
    saveRef.current = save;
  }, [save]);

  const flush = useCallback(() => {
    clearTimeout(timerRef.current);
    const value = pendingRef.current;
    if (value === null) return queueRef.current;
    pendingRef.current = null;
    setStatus("saving");

    queueRef.current = queueRef.current
      .catch(() => {})
      .then(() => saveRef.current(value))
      .then(
        () => {
          if (pendingRef.current === null) setStatus("saved");
        },
        (error) => {
          // Keep the unsaved value unless the user has typed something newer.
          if (pendingRef.current === null) pendingRef.current = value;
          setStatus("error");
          throw error;
        }
      );
    return queueRef.current;
  }, []);

  const schedule = useCallback(
    (value) => {
      pendingRef.current = value;
      setStatus("pending");
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        flush().catch(() => {});
      }, delay);
    },
    [delay, flush]
  );

  // Save whatever is left when the editor unmounts (e.g. user navigates away).
  useEffect(
    () => () => {
      flush().catch(() => {});
    },
    [flush]
  );

  const isDirty = status === "pending" || status === "saving" || status === "error";
  return { status, schedule, flush, isDirty };
}
