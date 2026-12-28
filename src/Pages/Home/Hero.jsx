import { ArrowRight, Briefcase, Check, CircleCheck, FileDown, LayoutTemplate, Lock, Plus, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import ResumeThumbnail from "../../Components/resume/ResumeThumbnail";
import ScoreRing from "../../Components/ui/ScoreRing";
import { buttonClass } from "../../Components/ui/styles";
import { ROLES } from "../../lib/phrases";
import { scoreTone } from "../../lib/score";
import { ACCENTS, TEMPLATES } from "../../templates";
import { FakeField, Serif, WithGaps } from "./parts";
import { SAMPLE_MATCH, SAMPLE_SCORE, accent, withTemplate } from "./sample";

export default function Hero({ primaryCta }) {
  return (
    <section className="px-4 pt-14 sm:px-6 lg:pt-20">
      <div className="mx-auto max-w-4xl text-center motion-safe:animate-fade-up">
        <Link
          to="/jobs"
          className="group inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 py-1 pr-3 pl-1 text-xs font-medium text-slate-600 shadow-xs backdrop-blur transition hover:border-brand-200 hover:text-slate-950"
        >
          <span className="rounded-full bg-linear-to-r from-brand-600 to-fuchsia-500 px-2 py-0.5 text-[11px] font-semibold text-white">New</span>
          Job tracker with follow-up reminders
          <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
        </Link>

        <h1 className="mt-8 text-[2.7rem] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-slate-950 sm:text-6xl lg:text-[5.2rem]">
          A resume that gets you{" "}
          <Serif className="bg-linear-to-r from-brand-600 via-fuchsia-600 to-brand-500 bg-clip-text pr-1 text-transparent">
            past the filter
          </Serif>{" "}
          and into the interview.
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-pretty text-slate-600 sm:text-xl">
          Write with example bullets for your role, watch a live A4 preview, check your resume against the job post, then
          track every application until the offer.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to={primaryCta.to} className={buttonClass({ variant: "brand", size: "lg" })}>
            {primaryCta.label} <ArrowRight className="size-4" />
          </Link>
          <a href="#templates" className={buttonClass({ variant: "secondary", size: "lg" })}>
            <LayoutTemplate className="size-4" /> See templates
          </a>
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
          {["No sign-up to start", "ATS-friendly PDFs", "No watermark"].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CircleCheck className="size-4 text-brand-600" /> {item}
            </li>
          ))}
        </ul>
      </div>

      <ProductFrame />
    </section>
  );
}

/** A picture of the editor: the form on the left, the live page on the right. Decorative only. */
function ProductFrame() {
  const tone = scoreTone(SAMPLE_SCORE);
  const chip =
    "absolute z-10 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/90 py-2.5 pr-4 pl-2.5 shadow-xl shadow-slate-900/10 backdrop-blur-xl sm:flex";

  return (
    <div aria-hidden className="relative mx-auto mt-16 max-w-6xl motion-safe:animate-fade-up motion-safe:[animation-delay:150ms] sm:mt-20">
      <div className="absolute -inset-x-6 -top-12 bottom-10 -z-10 rounded-[3rem] bg-linear-to-b from-brand-400/30 via-fuchsia-300/20 to-transparent blur-3xl" />

      <div className="rounded-[1.75rem] border border-slate-200/70 bg-white/50 p-2 shadow-2xl shadow-brand-950/15 backdrop-blur-xl sm:p-2.5">
        <div className="overflow-hidden rounded-[1.3rem] border border-slate-200/80 bg-white">
          <div className="flex items-center gap-3 border-b border-slate-200/80 bg-slate-50/90 px-4 py-2.5">
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-slate-300" />
              <span className="size-2.5 rounded-full bg-slate-300" />
              <span className="size-2.5 rounded-full bg-slate-300" />
            </div>
            <p className="mx-auto flex items-center gap-1.5 rounded-full bg-white px-4 py-1 text-[11px] text-slate-500 ring-1 ring-slate-200">
              <Lock className="size-3" /> inkfolio-psi.vercel.app/build
            </p>
            <span className="w-10" />
          </div>

          <div className="grid lg:h-[36rem] lg:grid-cols-[1fr_1.1fr]">
            <EditorPane />
            <div className="relative h-80 overflow-hidden bg-slate-100 bg-dots px-8 pt-8 sm:h-[30rem] sm:px-16 sm:pt-10 lg:h-full">
              <ResumeThumbnail
                content={withTemplate("modern", accent("Indigo"))}
                className="mx-auto aspect-210/297 max-w-md rounded-t-md shadow-xl ring-1 ring-slate-900/5"
              />
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
                <span className="size-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" /> Live preview
              </span>
              <span className="absolute top-4 right-4 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-sm">
                1 page
              </span>
              <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-slate-100 to-transparent" />
            </div>
          </div>
        </div>
      </div>

      <div className={`${chip} top-[58%] left-6 lg:left-[44%] motion-safe:animate-float`}>
        <ScoreRing score={SAMPLE_SCORE} size={46} label="Resume score" />
        <div>
          <p className="text-xs text-slate-500">Resume score</p>
          <p className="text-sm font-semibold" style={{ color: tone.text }}>
            {tone.label}
          </p>
        </div>
      </div>

      {SAMPLE_MATCH && (
        <div className={`${chip} top-32 -right-4 xl:-right-12 motion-safe:animate-float motion-safe:[animation-delay:-2s]`}>
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <Sparkles className="size-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500">Job match</p>
            <p className="text-sm font-semibold text-slate-950">
              {SAMPLE_MATCH.score}%{" "}
              <span className="font-normal text-slate-500">
                · {SAMPLE_MATCH.skills.filter((s) => !s.found).length} skills to add
              </span>
            </p>
          </div>
        </div>
      )}

      <div className={`${chip} -right-3 bottom-12 xl:-right-10 motion-safe:animate-float motion-safe:[animation-delay:-4s]`}>
        <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
          <FileDown className="size-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-950">Alex_Morgan_Resume.pdf</p>
          <p className="text-xs text-slate-500">Text-based, ATS-safe</p>
        </div>
      </div>
    </div>
  );
}

const STEP_TABS = ["Personal", "Experience", "Projects", "Skills", "Design"];

function EditorPane() {
  const example = ROLES.find((role) => role.key === "frontend")?.bullets[1] ?? "";

  return (
    <div className="hidden overflow-hidden border-r border-slate-200/80 p-6 text-left lg:block">
      <div className="flex gap-1.5">
        {STEP_TABS.map((tab) => (
          <span
            key={tab}
            className={`rounded-full px-3 py-1 text-[11px] font-medium ${
              tab === "Experience" ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-500"
            }`}
          >
            {tab}
          </span>
        ))}
      </div>

      <div className="mt-6 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-medium text-brand-600">Step 2 of 7</p>
          <p className="mt-0.5 text-lg font-semibold tracking-tight text-slate-950">Experience</p>
        </div>
        <p className="flex items-center gap-1 text-[11px] text-emerald-700">
          <Check className="size-3" /> Saved
        </p>
      </div>
      <div className="mt-2 h-1 rounded-full bg-slate-100">
        <div className="h-full w-2/7 rounded-full bg-linear-to-r from-brand-500 to-fuchsia-500" />
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        <div className="grid grid-cols-2 gap-3">
          <FakeField label="Role" value="Software Engineer" />
          <FakeField label="Company" value="Northwind Labs" />
        </div>
        <p className="mt-3 text-[11px] font-medium text-slate-500">Bullet points</p>
        <div className="mt-1 space-y-1.5 rounded-lg border border-brand-300 bg-white px-2.5 py-2 text-xs text-slate-800 shadow-xs ring-4 ring-brand-500/10">
          <p>• Led the rebuild of the customer dashboard in React, cutting load time by 45%</p>
          <p>
            • Mentored 3 junior developers
            <span className="ml-px inline-block h-3.5 w-px translate-y-0.5 bg-brand-600 motion-safe:animate-pulse" />
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-lg shadow-slate-900/5">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <Sparkles className="size-3.5 text-brand-600" /> Example bullets
          </p>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">Frontend developer</span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
          <WithGaps text={example} />
        </p>
        <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-white">
          <Plus className="size-3" /> Insert
        </span>
      </div>
    </div>
  );
}

/** Plain facts about the product, then the roles the writing help covers. */
export function Proof() {
  const facts = [
    { value: TEMPLATES.length, label: "ATS-friendly templates" },
    { value: ACCENTS.length, label: "print-safe accent colours" },
    { value: ROLES.length, label: "roles with example bullets" },
    { value: 0, label: "watermarks or paywalls on PDFs" },
  ];

  return (
    <section aria-label="Inkfolio in numbers" className="pt-20 pb-6 sm:pt-28">
      <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-y-10 px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-slate-200">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col-reverse items-center gap-1 text-center">
            <dt className="text-sm text-slate-500">{fact.label}</dt>
            <dd className="text-4xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-5xl">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-16">
        <p className="text-center text-sm font-medium text-slate-500">
          <Briefcase className="mr-1.5 inline size-4 -translate-y-px text-brand-600" />
          Writing help for every kind of job
        </p>
        {/* Scrolls sideways; with reduced motion it becomes a wrapped list instead. */}
        <div className="relative mt-6 overflow-hidden mask-[linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] motion-reduce:[mask-image:none]">
          <ul className="flex w-max motion-safe:animate-marquee motion-reduce:mx-auto motion-reduce:w-auto motion-reduce:max-w-4xl motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:px-4">
            {[...ROLES, ...ROLES].map((role, i) => (
              <li
                key={`${role.key}-${i}`}
                aria-hidden={i >= ROLES.length || undefined}
                className={`mr-3 shrink-0 rounded-full border border-slate-200/80 bg-white px-4 py-2 motion-reduce:m-1.5 text-sm text-slate-700 shadow-xs ${
                  i >= ROLES.length ? "motion-reduce:hidden" : ""
                }`}
              >
                {role.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
