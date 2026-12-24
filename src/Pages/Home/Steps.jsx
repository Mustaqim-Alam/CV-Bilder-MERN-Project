import { Briefcase, Download, Palette, PenLine } from "lucide-react";
import { SectionHeading, Serif } from "./parts";

const STEPS = [
  { icon: PenLine, title: "Write", text: "Guided steps, example bullets for your role and a live score as you go." },
  { icon: Palette, title: "Design", text: "Pick a template, colour, font and section order. Fit it on one page." },
  { icon: Download, title: "Download", text: "Export a text-based PDF named after you, ready for any job portal." },
  { icon: Briefcase, title: "Track", text: "Tailor a copy for each job and follow every application to the offer." },
];

export default function Steps() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-y border-slate-200/70 bg-slate-50/70 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From blank page to <Serif>applied</Serif> in four steps
            </>
          }
        />
        <ol className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:shadow-lg hover:shadow-slate-900/5"
            >
              <span
                aria-hidden
                className="absolute top-2 right-5 font-display text-7xl leading-none text-slate-200/70 italic select-none"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="relative flex size-11 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-md">
                <Icon className="size-5" />
              </span>
              <h3 className="relative mt-6 font-semibold text-slate-950">
                <span className="sr-only">Step {i + 1}: </span>
                {title}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
