import { useEffect } from "react";

/** Calls `onOutside` on a pointer press outside `ref` or on Escape, while `active` is true. */
export function useClickOutside(ref, onOutside, active = true) {
  useEffect(() => {
    if (!active) return;
    const onPointer = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onOutside();
    };
    const onKey = (event) => {
      if (event.key === "Escape") onOutside();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, onOutside, active]);
}
