import { ArrowRight, Check, CircleAlert, CloudCheck, Eye, FileText, Gauge, Lightbulb, Palette, Plus, ScanSearch, Undo2 } from "lucide-react";
import ResumeThumbnail from "../../Components/resume/ResumeThumbnail";
import ScoreRing from "../../Components/ui/ScoreRing";
import { ROLES } from "../../lib/phrases";
import { ACCENTS, DENSITIES, FONTS } from "../../templates";
import { FakeField, SectionHeading, Serif, WithGaps } from "./parts";
import { SAMPLE_MATCH, withTemplate } from "./sample";

// Spans on the 6-column grid (lg): 4+2, 2+2+2, 3+3.
const FEATURES = [
  {
    icon: Eye,
    title: "Live A4 preview",
    text: "Every keystroke shows up on a real A4 page, with a page count and guides where the PDF will break.",
    visual: PreviewVisual,
    className: "sm:col-span-2 lg:col-span-4",
  },
  {
    icon: Gauge,
    title: "Resume score",
    text: "A 0–100 score with the fixes recruiters look for, each one linked to the step that solves it.",
    visual: ScoreVisual,
    className: "lg:col-span-2",
  },
  {
    icon: Lightbulb,
    title: "Never a blank page",
    text: `Example bullets and summaries for ${ROLES.length} roles. Insert one, then fill in your own numbers.`,
    visual: WritingVisual,
    className: "lg:col-span-2",
  },
  {
    icon: ScanSearch,
    title: "Job match",
    text: "Paste a job post to see which keywords you're missing, and add skills in one click.",
    visual: MatchVisual,
    className: "lg:col-span-2",
  },
  {
    icon: Palette,
    title: "Make it yours",
    text: "Templates, accent colours, fonts and spacing change instantly. Your content stays put.",
    visual: StyleVisual,
    className: "lg:col-span-2",
  },
  {
    icon: FileText,
    title: "PDFs that ATS can read",
    text: "Real, selectable text in a single reading order, named after you. No images, no watermark.",
    visual: PdfVisual,
    className: "lg:col-span-3",
  },
  {
    icon: CloudCheck,
    title: "Autosave and undo",
    text: "Changes save as you type. Undo and redo work across the whole resume.",
    visual: SaveVisual,
    className: "lg:col-span-3",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-24 py-24 sm:py-32">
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
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {FEATURES.map(({ icon: Icon, title, text, visual: Visual, className }) => (
            <article
              key={title}
              className={`group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/5 ${className}`}
            >
              <div aria-hidden className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-100 bg-linear-to-b from-slate-50 to-white p-6">
                <Visual />
              </div>
              <div className="flex gap-4 p-6">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Icon className="size-[18px]" />
                </span>
                <div>
                  <h3 className="font-semibold text-slate-950">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-pretty text-slate-600">{text}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const panel = "rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-slate-900/5";

function PreviewVisual() {
  return (
    <div className="flex w-full max-w-xl items-start gap-6 self-start pt-2">
      <div className={`${panel} mt-8 hidden w-52 shrink-0 space-y-3 p-4 sm:block`}>
        <FakeField label="Full name" value="Alex Morgan" />
        <FakeField label="Headline" value="Full-Stack Develo" caret />
      </div>
      <ArrowRight className="mt-20 hidden size-5 shrink-0 text-slate-300 sm:block" />
      <div className="relative w-full max-w-64 self-start">
        <ResumeThumbnail content={withTemplate("classic")} className="aspect-210/297 rounded-md shadow-xl ring-1 ring-slate-900/5" />
        <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/70">
          <span className="size-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" /> Live
        </span>
      </div>
    </div>
  );
}

function ScoreVisual() {
  const checks = [
    { ok: true, text: "Contact details complete" },
    { ok: true, text: "Bullets start with strong verbs" },
    { ok: false, text: "2 bullets have no numbers" },
  ];
  return (
    <div className={`${panel} w-full max-w-64 p-4`}>
      <div className="flex items-center gap-3">
        <ScoreRing score={74} size={48} label="Example score" />
        <div>
          <p className="text-xs text-slate-500">Resume score</p>
          <p className="text-sm font-semibold text-amber-700">Good start</p>
        </div>
      </div>
      <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
        {checks.map((check) => (
          <li key={check.text} className={`flex items-center gap-1.5 ${check.ok ? "text-slate-600" : "font-medium text-amber-800"}`}>
            {check.ok ? <Check className="size-3.5 text-emerald-600" /> : <CircleAlert className="size-3.5 text-amber-600" />}
            {check.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function WritingVisual() {
  const role = ROLES.find((r) => r.key === "data") ?? ROLES[0];
  return (
    <div className={`${panel} w-full max-w-72 p-4`}>
      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">{role.label}</span>
      <ul className="mt-3 space-y-2">
        {role.bullets.slice(0, 2).map((bullet) => (
          <li key={bullet} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
            <Plus className="mt-0.5 size-3.5 shrink-0 rounded-full bg-brand-600 p-0.5 text-white" />
            <span>
              <WithGaps text={bullet} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MatchVisual() {
  if (!SAMPLE_MATCH) return null;
  const chip = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium";
  return (
    <div className={`${panel} w-full max-w-72 p-4`}>
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-medium text-slate-500">Keyword match</p>
        <p className="text-sm font-semibold text-slate-950 tabular-nums">{SAMPLE_MATCH.score}%</p>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-brand-600" style={{ width: `${SAMPLE_MATCH.score}%` }} />
      </div>
      <ul className="mt-3.5 flex flex-wrap gap-1.5">
        {SAMPLE_MATCH.skills.map((skill) => (
          <li
            key={skill.name}
            className={`${chip} ${skill.found ? "bg-brand-600 text-white" : "border border-dashed border-danger-500 text-danger-600"}`}
          >
            {skill.found ? <Check className="size-3" /> : <Plus className="size-3" />} {skill.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StyleVisual() {
  return (
    <div className={`${panel} w-full max-w-72 space-y-3.5 p-4`}>
      <div className="flex -space-x-1.5">
        {ACCENTS.map((a) => (
          <span key={a.value} className="size-6 rounded-full ring-2 ring-white" style={{ backgroundColor: a.value }} />
        ))}
      </div>
      <div className="flex gap-1.5 text-sm text-slate-700">
        {Object.entries(FONTS).map(([key, font], i) => (
          <span
            key={key}
            style={{ fontFamily: font.stack }}
            className={`rounded-lg border px-2.5 py-0.5 ${i === 0 ? "border-brand-300 bg-brand-50" : "border-slate-200 bg-slate-50"}`}
          >
            Aa
          </span>
        ))}
      </div>
      <div className="flex rounded-full bg-slate-100 p-0.5 text-[11px] font-medium">
        {Object.entries(DENSITIES).map(([key, density]) => (
          <span key={key} className={`flex-1 rounded-full py-1 text-center ${key === "compact" ? "bg-white text-slate-950 shadow-xs" : "text-slate-500"}`}>
            {density.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function PdfVisual() {
  return (
    <div className="flex w-full max-w-md items-center gap-5">
      <div className={`${panel} w-full p-4`}>
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-danger-50 text-[10px] font-bold text-danger-600 ring-1 ring-danger-100">
            PDF
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-950">Alex_Morgan_Resume.pdf</p>
            <p className="text-xs text-slate-500">Text-based · 1 page</p>
          </div>
        </div>
        {/* Selected text, to show the PDF holds real text rather than a picture. */}
        <p className="mt-4 text-xs leading-relaxed text-slate-600">
          Software Engineer, Northwind Labs.{" "}
          <span className="rounded-sm bg-sky-200/80 text-slate-900">Led the rebuild of the customer dashboard in React,</span>{" "}
          <span className="rounded-sm bg-sky-200/80 text-slate-900">cutting load time by 45%.</span> Designed REST APIs in
          Node.js and MongoDB…
        </p>
      </div>
    </div>
  );
}

function SaveVisual() {
  const key = "rounded-md border border-b-2 border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 shadow-xs";
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
        <CloudCheck className="size-4 text-emerald-600" /> Saved just now
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
        <Undo2 className="size-4 text-slate-400" />
        <kbd className={key}>Ctrl</kbd>+<kbd className={key}>Z</kbd>
        <span className="mx-1 text-slate-300">/</span>
        <kbd className={key}>Ctrl</kbd>+<kbd className={key}>Shift</kbd>+<kbd className={key}>Z</kbd>
      </div>
    </div>
  );
}
