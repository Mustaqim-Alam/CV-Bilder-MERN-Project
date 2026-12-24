import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { SectionHeading, Serif } from "./parts";

const QUESTIONS = [
  {
    q: "Is Inkfolio free?",
    a: "Yes. Writing, every template, the resume score, job match, the job tracker and PDF downloads are free, and the PDF has no watermark.",
  },
  {
    q: "Do I need an account?",
    a: "Not to start. Resumes you build without one are saved in your browser. You create a free account when you download your first PDF, and your resumes move into it automatically.",
  },
  {
    q: "Will applicant tracking systems read my resume?",
    a: "The templates use real, selectable text in a single reading order with standard section headings, which is what ATS parsers handle best. No tool can promise how every ATS behaves, but nothing in the PDF is an image or a table.",
  },
  {
    q: "Where is my data kept?",
    a: "When you're signed in, resumes are saved to your account. Without an account they stay in this browser. Job match runs entirely in your browser, and the job tracker is saved in your browser too.",
  },
  {
    q: "Can I bring my existing resume?",
    a: "You can import a JSON Resume file or an Inkfolio export, and export your resume as JSON at any time, so your data is never locked in.",
  },
  {
    q: "How do I fit my resume on one page?",
    a: "The preview shows a live page count. Switch to compact spacing, hide sections you don't need, or trim older roles until it reads 1 page.",
  },
];

export default function Faq({ startUrl }) {
  return (
    <section id="faq" className="scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <SectionHeading
            align="left"
            eyebrow="FAQ"
            title={
              <>
                Questions, <Serif>answered</Serif>
              </>
            }
            text="Still unsure? Start building. You don't need an account until you download."
          />
          <Link to={startUrl} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-500">
            Start a resume <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {QUESTIONS.map(({ q, a }) => (
            <details key={q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-left font-medium text-slate-950 transition hover:text-brand-700 [&::-webkit-details-marker]:hidden">
                {q}
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition group-open:rotate-45 group-open:border-brand-200 group-open:bg-brand-50 group-open:text-brand-600">
                  <Plus className="size-4" />
                </span>
              </summary>
              <p className="pr-12 pb-5 text-sm leading-relaxed text-pretty text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
