// Tailwind class recipes shared across the app, so every button and input looks the same.

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:pointer-events-none disabled:opacity-50";

const BUTTON_VARIANTS = {
  primary: "bg-slate-950 text-white shadow-sm shadow-slate-950/10 hover:bg-slate-800",
  brand:
    "bg-brand-600 text-white shadow-lg shadow-brand-600/25 inset-shadow-xs inset-shadow-white/20 hover:bg-brand-700 hover:shadow-brand-600/35",
  secondary: "border border-slate-200 bg-white text-slate-800 shadow-xs hover:border-slate-300 hover:bg-slate-50",
  ghost: "text-slate-600 hover:bg-slate-900/5 hover:text-slate-950",
  danger: "bg-danger-600 text-white shadow-sm hover:bg-danger-700 focus-visible:outline-danger-600",
};

const BUTTON_SIZES = {
  sm: "h-8 px-3.5 text-sm",
  md: "h-10 px-4.5 text-sm",
  lg: "h-12 px-6 text-[15px]",
  icon: "size-9",
};

export function buttonClass({ variant = "primary", size = "md", className = "" } = {}) {
  return `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`;
}

export const inputClass =
  "block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.25 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition hover:border-slate-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 focus:outline-none aria-invalid:border-danger-500 aria-invalid:focus:ring-danger-500/15";

export const labelClass = "mb-1.5 block text-sm font-medium text-slate-800";
