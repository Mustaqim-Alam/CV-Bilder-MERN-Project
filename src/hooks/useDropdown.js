import { useCallback, useState } from "react";
import { useClickOutside } from "./useClickOutside";

/**
 * Open/close state for a menu. `ref` goes on the element that holds both the button
 * and the menu; a press outside it, or Escape, closes the menu.
 */
export function useDropdown(ref) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);
  return { open, close, toggle: () => setOpen((value) => !value) };
}
