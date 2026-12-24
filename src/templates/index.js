import ClassicTemplate from "./ClassicTemplate";
import MinimalTemplate from "./MinimalTemplate";
import ModernTemplate from "./ModernTemplate";

export const TEMPLATES = [
  {
    key: "classic",
    name: "Classic",
    description: "Single column, centred header. The safest choice for any ATS.",
    component: ClassicTemplate,
  },
  {
    key: "modern",
    name: "Modern",
    description: "Two columns with a tinted sidebar for skills and education.",
    component: ModernTemplate,
  },
  {
    key: "minimal",
    name: "Minimal",
    description: "Lots of whitespace, light typography, labels on the left.",
    component: MinimalTemplate,
  },
];

export function getTemplate(key) {
  return TEMPLATES.find((t) => t.key === key) ?? TEMPLATES[0];
}

// Print-safe accent colours for resumes. Resumes saved with an older accent keep it,
// since the hex value itself is stored.
export const ACCENTS = [
  { name: "Navy", value: "#1d3557" },
  { name: "Steel blue", value: "#457b9d" },
  { name: "Red", value: "#e63946" },
  { name: "Teal", value: "#0f766e" },
  { name: "Emerald", value: "#047857" },
  { name: "Slate", value: "#334155" },
  { name: "Indigo", value: "#4338ca" },
];

export const FONTS = {
  sans: {
    label: "Sans serif",
    stack: "'Inter', ui-sans-serif, system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  serif: {
    label: "Serif",
    stack: "'Source Serif 4', Georgia, Cambria, 'Times New Roman', serif",
  },
};

// Text size and line spacing. "compact" helps a resume fit on one page.
export const DENSITIES = {
  compact: { label: "Compact", fontSize: "9pt", lineHeight: 1.3 },
  standard: { label: "Standard", fontSize: "9.5pt", lineHeight: 1.42 },
  roomy: { label: "Roomy", fontSize: "10pt", lineHeight: 1.52 },
};
