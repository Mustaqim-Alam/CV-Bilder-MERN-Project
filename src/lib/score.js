/**
 * Colours + label for a 0–100 score: rose < 50 ≤ amber < 80 ≤ emerald.
 * `color` is for rings and tints; `text` is a darker shade that stays readable on white.
 */
export function scoreTone(score) {
  if (score >= 80) return { color: "var(--color-emerald-500)", text: "var(--color-emerald-700)", label: "Strong" };
  if (score >= 50) return { color: "var(--color-amber-500)", text: "var(--color-amber-700)", label: "Good start" };
  return { color: "var(--color-danger-500)", text: "var(--color-danger-700)", label: "Needs work" };
}
