/** Colour + label for a 0–100 score, using the brand palette: red < 50 ≤ steel < 80 ≤ navy. */
export function scoreTone(score) {
  if (score >= 80) return { color: "var(--color-brand-600)", label: "Strong" };
  if (score >= 50) return { color: "var(--color-brand-500)", label: "Good start" };
  return { color: "var(--color-accent-600)", label: "Needs work" };
}
