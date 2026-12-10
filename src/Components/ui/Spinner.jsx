export default function Spinner({ className = "h-5 w-5", label = "Loading" }) {
  return (
    <span role="status" className="inline-flex">
      <span className={`animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function FullPageSpinner({ label = "Loading…" }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-slate-500">
      <Spinner className="h-8 w-8 text-brand-600" label={label} />
      <p className="text-sm">{label}</p>
    </div>
  );
}
