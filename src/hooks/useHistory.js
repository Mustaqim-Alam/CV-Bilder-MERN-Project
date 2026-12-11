import { useCallback, useRef, useState } from "react";

const LIMIT = 100;
const GROUP_MS = 1000;

/**
 * Undo/redo for a single value.
 * Changes made less than a second apart are grouped, so undo removes a burst
 * of typing instead of one letter at a time.
 */
export function useHistory(initial = null) {
  // `initial` may be a function, called once (like useState's lazy initialiser).
  const [state, setState] = useState(() => ({
    past: [],
    present: typeof initial === "function" ? initial() : initial,
    future: [],
  }));
  const lastChangeRef = useRef(0);

  const reset = useCallback((value) => {
    lastChangeRef.current = 0;
    setState({ past: [], present: value, future: [] });
  }, []);

  const set = useCallback((value) => {
    const now = Date.now();
    const group = now - lastChangeRef.current < GROUP_MS;
    lastChangeRef.current = now;
    setState((s) => ({
      past: group && s.past.length ? s.past : [...s.past, s.present].slice(-LIMIT),
      present: value,
      future: [],
    }));
  }, []);

  /** Returns the restored value (or undefined if there was nothing to undo). */
  const undo = () => {
    if (!state.past.length) return undefined;
    const previous = state.past[state.past.length - 1];
    lastChangeRef.current = 0;
    setState({ past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future] });
    return previous;
  };

  const redo = () => {
    if (!state.future.length) return undefined;
    const [next, ...rest] = state.future;
    lastChangeRef.current = 0;
    setState({ past: [...state.past, state.present], present: next, future: rest });
    return next;
  };

  return {
    value: state.present,
    set,
    reset,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
