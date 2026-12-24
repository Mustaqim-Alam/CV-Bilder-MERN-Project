import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleCheck,
  CloudUpload,
  Download,
  Eye,
  FileDown,
  Gauge,
  LayoutTemplate,
  Lightbulb,
  Palette,
  PenLine,
  Plus,
  ScanSearch,
} from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import ResumeThumbnail from "../Components/resume/ResumeThumbnail";
import Logo from "../Components/ui/Logo";
import ScoreRing from "../Components/ui/ScoreRing";
import { buttonClass } from "../Components/ui/styles";
import { SAMPLE_CONTENT, normalizeContent } from "../lib/resume";
import { reviewResume } from "../lib/review";
import { scoreTone } from "../lib/score";
import { selectIsAuthenticated } from "../store/userSlice";
import { ACCENTS, FONTS, TEMPLATES } from "../templates";

const SECTION_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#templates", label: "Templates" },
  { href: "#how-it-works", label: "How it works" },
];

const accent = (name) => ACCENTS.find((a) => a.name === name).value;
const TEMPLATE_ACCENTS = { classic: accent("Navy"), modern: accent("Indigo"), minimal: accent("Teal") };

const withTemplate = (template, accentValue) => ({
  ...SAMPLE_CONTENT,
  settings: { ...SAMPLE_CONTENT.settings, template, ...(accentValue && { accent: accentValue }) },
});

// The score the real resume review gives the sample shown in the hero.
const SAMPLE_SCORE = reviewResume(normalizeContent(SAMPLE_CONTENT)).score;

export default function Home() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const primaryCta = isAuthenticated
    ? { to: "/dashboard", label: "Go to dashboard" }
    : { to: "/build", label: "Build my resume — free" };

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip bg-white text-slate-900">
      {/* Grid and glow behind the navbar and hero */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-240 overflow-hidden">
        <div className="absolute inset-0 bg-grid mask-[radial-gradient(ellipse_70%_60%_at_50%_0%,black_30%,transparent_100%)]" />
        <div className="absolute -top-48 left-1/2 h-136 w-5xl -translate-x-1/2 rounded-full bg-linear-to-r from-brand-300/40 via-fuchsia-200/40 to-sky-200/50 blur-3xl" />
      </div>

      <Navbar links={SECTION_LINKS} />

      <main>
        <Hero primaryCta={primaryCta} />
        <Features />
        <Templates isAuthenticated={isAuthenticated} />
        <HowItWorks />
        <FinalCta primaryCta={primaryCta} />
      </main>

      <Footer isAuthenticated={isAuthenticated} />
    </div>
  );
}

/* ---------- Hero ---------- */

function Hero({ primaryCta }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-16 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pt-24 lg:pb-24">
      <div className="motion-safe:animate-fade-up">
        <Link
          to={primaryCta.to}
          className="group inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 py-1 pr-3 pl-1 text-xs font-medium text-slate-600 shadow-xs backdrop-blur transition hover:border-brand-200 hover:text-slate-950"
        >
          <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-white">New</span>
          Resume score and job match
          <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
        </Link>

        <h1 className="mt-7 text-[2.6rem] leading-[1.04] font-semibold tracking-tight text-balance text-slate-950 sm:text-6xl lg:text-[4.1rem]">
          A resume that gets you <Serif className="text-brand-600">past the filter</Serif> and into the interview.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-slate-600">
          Write with guided tips, watch a live A4 preview update as you type, and export an ATS-friendly PDF in minutes.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link to={primaryCta.to} className={buttonClass({ variant: "brand", size: "lg" })}>
            {primaryCta.label} <ArrowRight className="size-4" />
          </Link>
          <a href="#templates" className={buttonClass({ variant: "secondary", size: "lg" })}>
            <LayoutTemplate className="size-4" /> See templates
          </a>
        </div>

        <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
          {["No sign-up to start", "ATS-friendly layouts", "Free PDF export"].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CircleCheck className="size-4 text-brand-600" /> {item}
            </li>
          ))}
        </ul>
      </div>

      <HeroVisual />
    </section>
  );
}

function HeroVisual() {
  const tone = scoreTone(SAMPLE_SCORE);
  const chip =
    "absolute flex items-center gap-3 rounded-2xl border border-white/80 bg-white/85 py-2.5 pr-4 pl-2.5 shadow-xl shadow-slate-900/10 backdrop-blur-xl";

  return (
    <div className="relative mx-auto w-full max-w-sm motion-safe:animate-fade-up motion-safe:[animation-delay:120ms] sm:max-w-md">
      <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-linear-to-tr from-brand-400/30 via-fuchsia-300/25 to-sky-300/30 blur-3xl" />
      <div className="rounded-[1.75rem] border border-white/80 bg-white/50 p-2.5 shadow-2xl shadow-brand-950/15 ring-1 ring-slate-900/5 backdrop-blur-xl">
        <ResumeThumbnail content={withTemplate("modern", accent("Indigo"))} className="aspect-210/297 rounded-[1.25rem]" />
      </div>

      {/* Pulled in on lg (1024-1279px), where the hero columns are tight. */}
      <div className={`${chip} top-[12%] -left-3 sm:-left-14 lg:-left-6 xl:-left-14 motion-safe:animate-float`}>
        <ScoreRing score={SAMPLE_SCORE} size={46} label="Resume score" />
        <div>
          <p className="text-xs text-slate-500">Resume score</p>
          <p className="text-sm font-semibold" style={{ color: tone.text }}>
            {tone.label}
          </p>
        </div>
      </div>

      <div className={`${chip} -right-3 bottom-[14%] sm:-right-12 lg:-right-3 xl:-right-12 motion-safe:animate-float motion-safe:[animation-delay:-3.5s]`}>
        <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
          <FileDown className="size-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-950">PDF ready</p>
          <p className="text-xs text-slate-500">Text-based, ATS-safe</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Features (bento grid) ---------- */

const FEATURES = [
  {
    icon: Eye,
    title: "Live A4 preview",
    text: "See exactly what recruiters will see, with page-break guides, as you type.",
    visual: PreviewVisual,
    wide: true,
  },
  { icon: ScanSearch, title: "ATS-friendly by design", text: "Clean, single-flow layouts with real text — no images or tables that confuse parsers." },
  { icon: FileDown, title: "Free PDF export", text: "Download a crisp, text-based PDF named after you. No watermark, no paywall." },
  {
    icon: Gauge,
    title: "Resume review and job match",
    text: "Get a score with clear fixes, then paste a job post to see which keywords your resume is missing.",
    visual: MatchVisual,
    wide: true,
  },
  { icon: CloudUpload, title: "Autosave", text: "Every change is saved in the background, so you never lose work." },
  { icon: Lightbulb, title: "Never stare at a blank page", text: "Example bullet points and summaries for 13 roles. Pick one, then fill in your own numbers." },
  {
    icon: Palette,
    title: "Make it yours",
    text: "Switch templates, colours, fonts and spacing instantly — your content stays put.",
    visual: StyleVisual,
    className: "sm:col-span-2 lg:col-span-1",
  },
];

function Features() {
  return (
    <section id="features" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Features"
          title={
            <>
              Everything you need, <Serif>nothing</Serif> you don't
            </>
          }
          text="Built around how recruiters and applicant tracking systems actually read resumes."
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** `wide` cards span two columns and put their picture beside the text on large screens. */
function FeatureCard({ icon: Icon, title, text, visual: Visual, wide = false, className = "" }) {
  return (
    <div
      className={`flex flex-col gap-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/5 ${
        wide ? "sm:col-span-2 lg:flex-row lg:items-center lg:gap-8" : ""
      } ${className}`}
    >
      <div className={wide ? "lg:flex-1" : ""}>
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <Icon className="size-5" />
        </span>
        <h3 className="mt-5 font-semibold text-slate-950">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-pretty text-slate-600">{text}</p>
      </div>
      {Visual && (
        <div className={wide ? "lg:flex-1" : "mt-auto"}>
          <Visual />
        </div>
      )}
    </div>
  );
}

function PreviewVisual() {
  return (
    <div className="relative h-48 overflow-hidden rounded-2xl bg-slate-100 bg-dots px-8 pt-6">
      <ResumeThumbnail content={withTemplate("classic")} className="aspect-210/297 rounded-t-md shadow-lg ring-1 ring-slate-900/5" />
      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
        <span className="size-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" /> Live
      </span>
    </div>
  );
}

function MatchVisual() {
  const chip = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium";
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
      <p className="text-xs font-medium text-slate-500">Skills in this job post</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {["React", "TypeScript", "Node.js"].map((skill) => (
          <li key={skill} className={`${chip} bg-brand-600 text-white`}>
            <Check className="size-3" /> {skill}
          </li>
        ))}
        {["GraphQL", "Kubernetes"].map((skill) => (
          <li key={skill} className={`${chip} border border-dashed border-danger-500 text-danger-600`}>
            <Plus className="size-3" /> {skill}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StyleVisual() {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex -space-x-1.5">
        {ACCENTS.map((a) => (
          <span key={a.value} title={a.name} className="size-7 rounded-full ring-2 ring-white" style={{ backgroundColor: a.value }} />
        ))}
      </div>
      <div className="flex gap-1.5 text-sm text-slate-700">
        {Object.entries(FONTS).map(([key, font]) => (
          <span key={key} title={font.label} style={{ fontFamily: font.stack }} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
            Aa
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Templates ---------- */

function Templates({ isAuthenticated }) {
  return (
    <section id="templates" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Templates"
          title={
            <>
              Templates recruiters can read <Serif>in seconds</Serif>
            </>
          }
          text="Switch any time — your content moves with you."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {TEMPLATES.map((template) => (
            // The resume picture contains links of its own, so the card can't be one big <a>:
            // the name link stretches over the whole card instead.
            <div
              key={template.key}
              className="group relative rounded-3xl border border-slate-200/80 bg-white p-2.5 shadow-xs transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-2xl hover:shadow-brand-900/10"
            >
              <div className="overflow-hidden rounded-2xl bg-linear-to-b from-slate-100 to-slate-50 px-7 pt-7">
                <ResumeThumbnail
                  content={withTemplate(template.key, TEMPLATE_ACCENTS[template.key])}
                  className="aspect-210/250 rounded-t-md shadow-lg ring-1 ring-slate-900/5 transition duration-500 group-hover:-translate-y-1.5"
                />
              </div>
              <div className="flex items-start justify-between gap-3 px-2.5 pt-4 pb-2.5">
                <div>
                  <h3 className="font-semibold text-slate-950">
                    <Link
                      // Signed-in users pick templates on their dashboard.
                      to={isAuthenticated ? "/dashboard" : `/build?template=${template.key}`}
                      className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-brand-500"
                    >
                      {template.name} <span className="sr-only">template</span>
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">{template.description}</p>
                </div>
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white"
                >
                  <ArrowUpRight className="size-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- How it works ---------- */

const STEPS = [
  { icon: PenLine, title: "Fill in your details", text: "Guided steps with tips for every section." },
  { icon: LayoutTemplate, title: "Pick a design", text: "Choose a template, colour and section order." },
  { icon: Download, title: "Download & apply", text: "Export a polished PDF and start applying." },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-y border-slate-200/70 bg-slate-50/70 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              Three steps to a <Serif>finished</Serif> resume
            </>
          }
        />
        <ol className="relative mt-16 grid gap-12 before:absolute before:top-7 before:right-[17%] before:left-[17%] before:hidden before:border-t before:border-dashed before:border-slate-300 sm:grid-cols-3 sm:gap-6 sm:before:block">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative flex flex-col items-center text-center">
              <span className="relative flex size-14 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-950 shadow-sm">
                <Icon className="size-6" />
                <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white ring-4 ring-slate-50">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-6 font-semibold text-slate-950">{title}</h3>
              <p className="mt-2 max-w-xs text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Closing call to action + footer ---------- */

function FinalCta({ primaryCta }) {
  return (
    <section className="px-4 py-24 sm:px-6">
      <div className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-slate-950 px-6 py-16 text-center shadow-2xl shadow-slate-950/20 sm:px-16 sm:py-20">
        <div aria-hidden className="absolute inset-0 -z-10 bg-grid [--grid-line:rgb(255_255_255/0.07)] mask-[radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-72 w-160 -translate-x-1/2 rounded-full bg-brand-500/45 blur-3xl" />
        <h2 className="text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
          Your next job starts with a <Serif className="text-brand-300">better resume</Serif>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">Create, design and download it for free.</p>
        <Link to={primaryCta.to} className={buttonClass({ variant: "secondary", size: "lg", className: "mt-9 border-0" })}>
          {primaryCta.label} <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}

function Footer({ isAuthenticated }) {
  const account = isAuthenticated
    ? [{ to: "/dashboard", label: "My resumes" }]
    : [
        { to: "/build", label: "Build a resume" },
        { to: "/login", label: "Sign in" },
        { to: "/signup", label: "Create account" },
      ];
  const linkClass = "text-slate-600 transition hover:text-slate-950";

  return (
    <footer className="border-t border-slate-200/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:flex-row sm:justify-between sm:px-6">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm text-slate-500">A free, ATS-friendly resume builder with a live preview.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 text-sm">
          <div>
            <p className="font-semibold text-slate-950">Product</p>
            <ul className="mt-3 space-y-3">
              {SECTION_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-950">Account</p>
            <ul className="mt-3 space-y-3">
              {account.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
      <div className="border-t border-slate-200/70">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-500 sm:px-6">
          © {new Date().getFullYear()} Inkfolio. Built with React, Node.js & MongoDB.
        </p>
      </div>
    </footer>
  );
}

/* ---------- Small pieces ---------- */

function SectionHeading({ eyebrow, title, text }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold text-brand-600">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-slate-950 sm:text-[2.75rem] sm:leading-[1.1]">
        {title}
      </h2>
      {text && <p className="mt-4 text-lg text-pretty text-slate-600">{text}</p>}
    </div>
  );
}

/** A few words in the italic display serif. */
function Serif({ className = "", children }) {
  return <span className={`font-display text-[1.08em] font-normal tracking-normal italic ${className}`}>{children}</span>;
}
