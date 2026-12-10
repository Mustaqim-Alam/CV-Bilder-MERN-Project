import { uid } from "../../../lib/resume";

/** Immutable add / update / remove / move helpers for a list of items with `id`s. */
export function listOps(items, onChange) {
  return {
    add(item = {}) {
      const created = { ...item, id: uid() };
      onChange([...items, created]);
      return created.id;
    },
    update(id, patch) {
      onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    },
    remove(id) {
      onChange(items.filter((item) => item.id !== id));
    },
    move(id, direction) {
      const from = items.findIndex((item) => item.id === id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= items.length) return;
      const next = [...items];
      [next[from], next[to]] = [next[to], next[from]];
      onChange(next);
    },
  };
}
