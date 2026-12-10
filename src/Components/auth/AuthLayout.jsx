import { SAMPLE_CONTENT } from "../../lib/resume";
import ResumeThumbnail from "../resume/ResumeThumbnail";
import Logo from "../ui/Logo";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-center text-sm text-slate-500">{footer}</p>}
        </div>
      </div>

      <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-600 to-brand-500 lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
        <div className="relative w-full max-w-sm rotate-2 rounded-lg shadow-2xl shadow-brand-700/40">
          <ResumeThumbnail
            content={{ ...SAMPLE_CONTENT, settings: { ...SAMPLE_CONTENT.settings, template: "modern" } }}
            className="aspect-210/297 rounded-lg"
          />
        </div>
        <p className="relative mt-10 max-w-sm text-center text-lg font-medium text-white">
          Live preview, ATS-friendly templates and free PDF export.
        </p>
      </aside>
    </div>
  );
}
