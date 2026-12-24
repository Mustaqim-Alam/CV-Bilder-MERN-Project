import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import ResumeThumbnail from "../../Components/resume/ResumeThumbnail";
import { buttonClass } from "../../Components/ui/styles";
import { ACCENTS, TEMPLATES } from "../../templates";
import { SectionHeading, Serif } from "./parts";
import { TEMPLATE_ACCENTS, withTemplate } from "./sample";

const DETAILS = {
  classic: ["Standard section headings that parsers expect", "Works for any industry and level", "Looks sharp with the serif font"],
  modern: ["Contact, skills and education at a glance", "Fits more on one page", "A good fit for tech and design roles"],
  minimal: ["Calm and quick to scan", "Lets strong experience speak for itself", "A good fit for senior and creative roles"],
};

/** Try templates and colours on the sample resume, then start a resume with the same choice. */
export default function Templates({ isAuthenticated }) {
  const [key, setKey] = useState("modern");
  const [accentValue, setAccentValue] = useState(TEMPLATE_ACCENTS.modern);
  const template = TEMPLATES.find((t) => t.key === key);

  const pickTemplate = (next) => {
    setKey(next);
    setAccentValue(TEMPLATE_ACCENTS[next]);
  };

  // Signed-in users start new resumes from their dashboard.
  const startUrl = isAuthenticated
    ? "/dashboard"
    : `/build?${new URLSearchParams({ template: key, accent: accentValue })}`;

  return (
    <section id="templates" className="scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Templates"
          title={
            <>
              Templates recruiters can read <Serif>in seconds</Serif>
            </>
          }
          text="Try them on a sample resume. You can switch any time and your content moves with you."
        />

        <div className="mt-16 grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="relative h-[26rem] overflow-hidden rounded-[2rem] bg-linear-to-br from-slate-100 via-slate-50 to-brand-50/60 px-6 pt-8 ring-1 ring-slate-200/70 sm:h-[34rem] sm:px-14 sm:pt-12">
            <ResumeThumbnail
              content={withTemplate(key, accentValue)}
              className="mx-auto aspect-210/297 max-w-lg rounded-t-lg shadow-2xl shadow-slate-900/15 ring-1 ring-slate-900/5"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-slate-50 to-transparent" />
          </div>

          <div>
            <div role="group" aria-label="Template" className="inline-flex rounded-full bg-slate-100 p-1 ring-1 ring-slate-200/70">
              {TEMPLATES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={t.key === key}
                  onClick={() => pickTemplate(t.key)}
                  className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-950 aria-pressed:bg-white aria-pressed:text-slate-950 aria-pressed:shadow-sm"
                >
                  {t.name}
                </button>
              ))}
            </div>

            <h3 className="mt-8 text-2xl font-semibold tracking-tight text-slate-950">{template.name}</h3>
            <p className="mt-2 text-slate-600">{template.description}</p>
            <ul className="mt-6 space-y-3">
              {DETAILS[key].map((detail) => (
                <li key={detail} className="flex items-center gap-3 text-sm text-slate-700">
                  <span className="flex size-5 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <Check className="size-3" />
                  </span>
                  {detail}
                </li>
              ))}
            </ul>

            <p className="mt-8 text-sm font-medium text-slate-900">Accent colour</p>
            <div role="group" aria-label="Accent colour" className="mt-3 flex flex-wrap gap-2.5">
              {ACCENTS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  aria-pressed={a.value === accentValue}
                  aria-label={a.name}
                  title={a.name}
                  onClick={() => setAccentValue(a.value)}
                  style={{ backgroundColor: a.value }}
                  className="size-8 rounded-full ring-2 ring-white transition hover:scale-110 aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-slate-950"
                />
              ))}
            </div>

            <Link to={startUrl} className={buttonClass({ size: "lg", className: "mt-10" })}>
              Use {template.name} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
