import { ArrowRight, Check, CloudUpload, Eye, FileDown, LayoutTemplate, ListOrdered, Palette, ScanSearch } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import ResumeThumbnail from "../Components/resume/ResumeThumbnail";
import Logo from "../Components/ui/Logo";
import { buttonClass } from "../Components/ui/styles";
import { SAMPLE_CONTENT } from "../lib/resume";
import { selectIsAuthenticated } from "../store/userSlice";
import { ACCENTS, TEMPLATES } from "../templates";

const FEATURES = [
  { icon: Eye, title: "Live A4 preview", text: "See exactly what recruiters will see, with page-break guides, as you type." },
  { icon: ScanSearch, title: "ATS-friendly by design", text: "Clean, single-flow layouts with real text — no images or tables that confuse parsers." },
  { icon: FileDown, title: "Free PDF export", text: "Download a crisp, text-based PDF named after you. No watermark, no paywall." },
  { icon: CloudUpload, title: "Autosave", text: "Every change is saved in the background, so you never lose work." },
  { icon: ListOrdered, title: "Reorder & hide sections", text: "Drag sections into the order that best fits each application." },
  { icon: Palette, title: "Make it yours", text: "Switch templates, accent colours and fonts instantly — your content stays put." },
];

const STEPS = [
  { title: "Fill in your details", text: "Guided steps with tips for every section." },
  { title: "Pick a design", text: "Choose a template, colour and section order." },
  { title: "Download & apply", text: "Export a polished PDF and start applying." },
];

const withTemplate = (template, accent) => ({
  ...SAMPLE_CONTENT,
  settings: { ...SAMPLE_CONTENT.settings, template, ...(accent && { accent }) },
});

export default function Home() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const primaryCta = isAuthenticated
    ? { to: "/dashboard", label: "Go to dashboard" }
    : { to: "/build", label: "Build my resume — free" };

  return (
    <div className="min-h-dvh bg-white text-slate-900">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo />
          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900">Features</a>
            <a href="#templates" className="hover:text-slate-900">Templates</a>
            <a href="#how-it-works" className="hover:text-slate-900">How it works</a>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link to="/dashboard" className={buttonClass({ size: "sm" })}>Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className={buttonClass({ variant: "ghost", size: "sm" })}>Sign in</Link>
                <Link to="/build" className={buttonClass({ variant: "accent", size: "sm" })}>Get started</Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_70%_-10%,var(--color-brand-100),transparent)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                <Check className="h-3.5 w-3.5" /> No sign-up to start · Free PDF export
              </p>
              <h1 className="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                A resume that gets you <span className="text-accent-500">past the filter</span> and into the interview.
              </h1>
              <p className="mt-6 max-w-xl text-lg text-pretty text-slate-600">
                Write with guided tips, watch a live A4 preview update as you type, and export an ATS-friendly PDF in minutes.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={primaryCta.to} className={buttonClass({ variant: "accent", size: "lg" })}>
                  {primaryCta.label} <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="#templates" className={buttonClass({ variant: "secondary", size: "lg" })}>
                  <LayoutTemplate className="h-4 w-4" /> See templates
                </a>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-6 -z-10 rounded-4xl bg-linear-to-br from-brand-500/20 to-brand-100/40 blur-2xl" />
              <div className="relative">
                <ResumeThumbnail content={withTemplate("classic")} className="aspect-210/297 w-[85%] rounded-lg shadow-2xl ring-1 ring-slate-900/5" />
                <div className="absolute top-[18%] right-0 w-[55%]">
                  <ResumeThumbnail
                    content={withTemplate("modern", ACCENTS[1].value)}
                    className="aspect-210/297 rounded-lg shadow-2xl ring-1 ring-slate-900/5"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 bg-brand-50 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight">Everything you need, nothing you don't</h2>
              <p className="mt-3 text-slate-600">Built around how recruiters and applicant tracking systems actually read resumes.</p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <span className="inline-flex rounded-xl bg-brand-50 p-2.5 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Templates */}
        <section id="templates" className="scroll-mt-20 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight">Templates recruiters can read in seconds</h2>
              <p className="mt-3 text-slate-600">Switch any time — your content moves with you.</p>
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {TEMPLATES.map((template, i) => (
                <Link
                  key={template.key}
                  // Signed-in users pick templates on their dashboard.
                  to={isAuthenticated ? "/dashboard" : `/build?template=${template.key}`}
                  className="group block"
                >
                  <div className="rounded-2xl bg-slate-100 p-5 transition group-hover:bg-brand-50">
                    <ResumeThumbnail
                      content={withTemplate(template.key, ACCENTS[i].value)}
                      className="aspect-210/297 rounded shadow-lg transition group-hover:-translate-y-1"
                    />
                  </div>
                  <div className="mt-4">
                    <p className="flex items-center gap-1.5 font-semibold group-hover:text-brand-700">
                      {template.name}
                      <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" />
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{template.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 bg-brand-50 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-3xl font-bold tracking-tight">Three steps to a finished resume</h2>
            <ol className="mt-12 grid gap-6 sm:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-600 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="rounded-3xl bg-linear-to-br from-brand-600 via-brand-600 to-brand-500 px-8 py-14 text-center text-white shadow-xl">
              <h2 className="text-3xl font-bold tracking-tight">Your next job starts with a better resume</h2>
              <p className="mx-auto mt-3 max-w-xl text-brand-50">Create, design and download it for free.</p>
              <Link to={primaryCta.to} className={buttonClass({ variant: "secondary", size: "lg", className: "mt-8 border-0" })}>
                {primaryCta.label} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6">
          <Logo />
          <p>© {new Date().getFullYear()} CareerMaker. Built with React, Node.js & MongoDB.</p>
        </div>
      </footer>
    </div>
  );
}
