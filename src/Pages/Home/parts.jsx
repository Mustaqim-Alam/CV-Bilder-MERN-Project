// Small pieces shared by the home page sections.

export function SectionHeading({ eyebrow, title, text, dark = false, align = "center" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
      <h2
        className={`mt-5 text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl sm:leading-[1.05] ${
          dark ? "text-white" : "text-slate-950"
        }`}
      >
        {title}
      </h2>
      {text && <p className={`mt-5 text-lg text-pretty ${dark ? "text-slate-300" : "text-slate-600"}`}>{text}</p>}
    </div>
  );
}

/** The small label above a heading, with a dot. */
export function Eyebrow({ dark = false, children }) {
  return (
    <p
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ring-1 ${
        dark ? "bg-white/5 text-brand-200 ring-white/15" : "bg-white text-brand-700 shadow-xs ring-slate-200/80"
      }`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${dark ? "bg-brand-300" : "bg-brand-500"}`} />
      {children}
    </p>
  );
}

/** A few words in the italic display serif. */
export function Serif({ className = "", children }) {
  return <span className={`font-display text-[1.08em] font-normal tracking-normal italic ${className}`}>{children}</span>;
}

/** Looks like a filled-in form field, for the product pictures. */
export function FakeField({ label, value, caret = false, className = "" }) {
  return (
    <div className={className}>
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="mt-1 truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 shadow-xs">
        {value}
        {caret && <span className="ml-px inline-block h-3.5 w-px translate-y-0.5 bg-brand-600 motion-safe:animate-pulse" />}
      </p>
    </div>
  );
}

/** "[X]%" style gaps in example text, highlighted the way the editor shows them. */
export function WithGaps({ text }) {
  return text.split(/(\[[^\]]+\])/).map((part, i) =>
    part.startsWith("[") ? (
      <mark key={i} className="rounded bg-amber-100 px-0.5 text-amber-900">
        {part}
      </mark>
    ) : (
      part
    )
  );
}
