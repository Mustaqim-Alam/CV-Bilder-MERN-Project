import { ArrowRight, BellRing, CalendarDays, Columns3, CopyPlus, FileText, PartyPopper } from "lucide-react";
import { Link } from "react-router-dom";
import { buttonClass } from "../../Components/ui/styles";
import { SectionHeading, Serif } from "./parts";

const POINTS = [
  {
    icon: CopyPlus,
    title: "One resume per job, in one click",
    text: "Make a tailored copy for a posting. It opens with the job description in Job match, so you can see which keywords to add.",
  },
  {
    icon: Columns3,
    title: "Every application on one board",
    text: "Drag jobs from Wishlist to Offer. Keep the resume you sent, the salary and who you spoke to.",
  },
  {
    icon: BellRing,
    title: "Follow up on time",
    text: "Set a date and the card reminds you. Export the whole list as a spreadsheet whenever you like.",
  },
];

/** The job tracker, shown as a dark band in the middle of the page. */
export default function Tracker() {
  return (
    <section id="tracker" className="relative isolate scroll-mt-16 overflow-hidden bg-slate-950 py-24 sm:py-32">
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid [--grid-line:rgb(255_255_255/0.05)] mask-[radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div aria-hidden className="absolute -top-48 right-0 -z-10 h-96 w-2xl rounded-full bg-brand-600/35 blur-3xl" />
      <div aria-hidden className="absolute -bottom-48 -left-24 -z-10 h-96 w-xl rounded-full bg-fuchsia-600/20 blur-3xl" />

      <div className="mx-auto grid max-w-6xl gap-16 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div>
          <SectionHeading
            dark
            align="left"
            eyebrow="New: job tracker"
            title={
              <>
                From first draft to <Serif className="text-brand-300">signed offer</Serif>
              </>
            }
            text="Inkfolio doesn't stop at the PDF. Keep every application in one place, next to the resume you sent."
          />
          <ul className="mt-10 space-y-6">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-brand-200 ring-1 ring-white/10">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/jobs" className={buttonClass({ variant: "secondary", size: "lg", className: "mt-10 border-0" })}>
            Open the job tracker <ArrowRight className="size-4" />
          </Link>
        </div>

        <MiniBoard />
      </div>
    </section>
  );
}

const COLUMNS = [
  { label: "Wishlist", dot: "bg-slate-400", cards: [{ company: "Orbit Health", role: "Product Designer" }] },
  {
    label: "Applied",
    dot: "bg-brand-400",
    cards: [
      { company: "Acme Corp", role: "Frontend Developer", applied: "18 Dec", followUp: true },
      { company: "Fieldstone", role: "UI Engineer", applied: "15 Dec" },
    ],
  },
  { label: "Interview", dot: "bg-sky-400", cards: [{ company: "Lumen Labs", role: "React Engineer", applied: "2 Dec", resume: true }] },
  { label: "Offer", dot: "bg-emerald-400", cards: [{ company: "Northwind", role: "Software Engineer", applied: "20 Nov", offer: true }] },
];

function MiniBoard() {
  return (
    <div aria-hidden className="relative">
      <div className="rounded-[1.75rem] bg-white/5 p-2.5 ring-1 ring-white/10 backdrop-blur">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COLUMNS.map((column, i) => (
            <div key={column.label} className={`rounded-2xl bg-white/[0.04] p-1.5 ring-1 ring-white/5 ${i > 1 ? "max-sm:hidden" : ""}`}>
              <p className="flex items-center gap-1.5 px-1.5 pt-1 pb-2 text-[11px] font-semibold text-slate-300">
                <span className={`size-1.5 rounded-full ${column.dot}`} />
                {column.label}
                <span className="ml-auto text-slate-500">{column.cards.length}</span>
              </p>
              <div className="space-y-1.5">
                {column.cards.map((card) => (
                  <MiniCard key={card.company} card={card} />
                ))}
              </div>
              <div className="mt-1.5 h-16 rounded-xl border border-dashed border-white/10" />
            </div>
          ))}
        </div>
      </div>

      {/* A card part-way through a drag, from Applied to Interview. */}
      <div className="absolute top-[43%] left-[51%] hidden w-[23%] rotate-3 shadow-2xl shadow-black/40 sm:block motion-safe:animate-float">
        <MiniCard card={{ company: "Kite Pay", role: "Web Developer", applied: "10 Dec" }} />
      </div>

      <div className="absolute -bottom-6 left-4 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-slate-900/90 py-2 pr-4 pl-2 shadow-xl backdrop-blur sm:left-auto sm:-right-4">
        <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
          <PartyPopper className="size-4" />
        </span>
        <p className="text-xs text-slate-300">
          <span className="font-semibold text-white">An offer from Northwind.</span> Congratulations!
        </p>
      </div>
    </div>
  );
}

function MiniCard({ card }) {
  return (
    <div className="rounded-xl bg-white p-2.5 text-left">
      <p className="truncate text-xs font-semibold text-slate-950">{card.company}</p>
      <p className="truncate text-[11px] text-slate-500">{card.role}</p>
      {card.applied && (
        <p className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-400">
          <CalendarDays className="size-3" /> {card.applied}
        </p>
      )}
      {card.followUp && (
        <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 ring-1 ring-amber-200">
          <BellRing className="size-2.5 text-amber-600" /> Follow up
        </p>
      )}
      {card.resume && (
        <p className="mt-1.5 flex items-center gap-1 truncate border-t border-slate-100 pt-1.5 text-[10px] text-slate-500">
          <FileText className="size-3 shrink-0 text-brand-500" /> Tailored resume
        </p>
      )}
      {card.offer && <p className="mt-1.5 inline-flex rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">Offer received</p>}
    </div>
  );
}
