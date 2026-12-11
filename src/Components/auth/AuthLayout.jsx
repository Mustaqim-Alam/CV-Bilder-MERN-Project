import { CircleCheck } from "lucide-react";
import { SAMPLE_CONTENT } from "../../lib/resume";
import ResumeThumbnail from "../resume/ResumeThumbnail";
import Logo from "../ui/Logo";

const PREVIEW = { ...SAMPLE_CONTENT, settings: { ...SAMPLE_CONTENT.settings, template: "modern" } };

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12 motion-safe:animate-fade-up">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-center text-sm text-slate-500">{footer}</p>}
        </div>
      </div>

      <aside className="relative isolate m-3 hidden overflow-hidden rounded-4xl bg-slate-950 lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-12">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-grid mask-[radial-gradient(ellipse_at_center,black,transparent_75%)] [--grid-line:rgb(255_255_255/0.06)]"
        />
        <div aria-hidden className="absolute -top-28 left-1/2 -z-10 h-80 w-xl -translate-x-1/2 rounded-full bg-brand-500/40 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 -left-20 -z-10 size-80 rounded-full bg-fuchsia-500/20 blur-3xl" />

        <div className="relative w-full max-w-xs">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-2 shadow-2xl shadow-black/40 backdrop-blur">
            <ResumeThumbnail content={PREVIEW} className="aspect-210/297 rounded-2xl" />
          </div>
          <p className="absolute bottom-16 -left-12 flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-white shadow-xl backdrop-blur-xl motion-safe:animate-float">
            <CircleCheck className="size-4 text-emerald-400" /> ATS-friendly
          </p>
        </div>

        <p className="mt-12 max-w-sm text-center text-2xl font-semibold tracking-tight text-balance text-white">
          Live preview, ATS-friendly templates and{" "}
          <span className="font-display text-[1.1em] font-normal tracking-normal text-brand-300 italic">free PDF export</span>.
        </p>
      </aside>
    </div>
  );
}
