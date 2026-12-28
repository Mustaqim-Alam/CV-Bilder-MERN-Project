import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { BellRing, CalendarDays, CircleX, Clock, ExternalLink, FileText, MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { STAGES, followUpIn } from "../../lib/jobs";
import { safeHref } from "../../lib/resume";
import { formatDay } from "../../lib/time";

const STAGE_DOT = {
  wishlist: "bg-slate-400",
  applied: "bg-brand-500",
  interview: "bg-sky-500",
  offer: "bg-emerald-500",
  rejected: "bg-slate-300",
};

const EMPTY_TEXT = {
  wishlist: "Jobs you want to apply for",
  applied: "Drag a job here once you apply",
  interview: "Drag a job here when they call you",
  offer: "Here's hoping",
  rejected: "Jobs that didn't work out",
};

/**
 * One column per stage. Drag a card to another column to move it; click a card to
 * edit it (the edit drawer also has a Stage menu, so the keyboard can move jobs too).
 */
export default function JobBoard({ jobs, filtered, onOpen, onAdd, onMove }) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // On touch screens a short press starts the drag, so a swipe still scrolls the board.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } })
  );
  const [activeId, setActiveId] = useState(null);
  const active = jobs.find((job) => job.id === activeId);

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(event) => setActiveId(event.active.id)}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={({ active: dragged, over }) => {
        setActiveId(null);
        if (over) onMove(dragged.id, over.id);
      }}
    >
      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
        <div className="grid min-w-max auto-cols-[16.5rem] grid-flow-col gap-3 xl:min-w-0 xl:auto-cols-fr">
          {STAGES.map((stage) => (
            <Column
              key={stage.key}
              stage={stage}
              jobs={jobs.filter((job) => job.status === stage.key)}
              filtered={filtered}
              onOpen={onOpen}
              onAdd={onAdd}
            />
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={null}>{active && <CardBody job={active} dragging />}</DragOverlay>
    </DndContext>
  );
}

function Column({ stage, jobs, filtered, onOpen, onAdd }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.key });
  const headingId = `stage-${stage.key}`;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className={`flex min-h-80 flex-col rounded-3xl p-2 transition ${
        isOver ? "bg-brand-50 ring-2 ring-brand-300" : "bg-slate-100/80 ring-1 ring-slate-200/70"
      }`}
    >
      <header className="flex items-center gap-2 px-2.5 pt-1.5 pb-2.5">
        <span aria-hidden className={`size-2 rounded-full ${STAGE_DOT[stage.key]}`} />
        <h2 id={headingId} className="text-sm font-semibold text-slate-900">
          {stage.label}
        </h2>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-500 tabular-nums ring-1 ring-slate-200/80">
          {jobs.length}
        </span>
        <button
          type="button"
          onClick={() => onAdd(stage.key)}
          aria-label={`Add a job to ${stage.label}`}
          title={`Add a job to ${stage.label}`}
          className="ml-auto rounded-full p-1 text-slate-400 transition hover:bg-white hover:text-slate-700"
        >
          <Plus className="size-4" />
        </button>
      </header>
      <ul className="flex flex-1 flex-col gap-2">
        {jobs.map((job) => (
          <Card key={job.id} job={job} onOpen={() => onOpen(job)} />
        ))}
        {jobs.length === 0 && (
          <li className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-300/80 px-4 py-8 text-center text-xs text-slate-400">
            {filtered ? "No matches" : EMPTY_TEXT[stage.key]}
          </li>
        )}
      </ul>
    </section>
  );
}

function Card({ job, onOpen }) {
  // Pointer and touch dragging only; keyboard users move a job with the Stage menu in the drawer.
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: job.id });
  return (
    <li ref={setNodeRef} {...listeners} className={isDragging ? "opacity-40" : undefined}>
      <CardBody job={job} onOpen={onOpen} />
    </li>
  );
}

function CardBody({ job, onOpen, dragging = false }) {
  const href = safeHref(job.url);
  const followUp = followUpIn(job);

  return (
    <div
      className={`relative rounded-2xl border bg-white p-3.5 transition ${
        dragging ? "rotate-2 border-brand-200 shadow-xl shadow-brand-900/10" : "border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md"
      }`}
    >
      {/* The button's ::after covers the whole card, so a click anywhere opens it. */}
      <button
        type="button"
        onClick={onOpen}
        className="block w-full cursor-pointer text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand-500"
      >
        <span className="block truncate pr-6 text-sm font-semibold text-slate-950">{job.company}</span>
        <span className="mt-0.5 block truncate text-sm text-slate-600">{job.role || "Role not set"}</span>
      </button>

      {(job.appliedOn || job.location) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          {job.appliedOn && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5" /> Applied {formatDay(job.appliedOn)}
            </span>
          )}
          {job.location && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{job.location}</span>
            </span>
          )}
        </div>
      )}

      {followUp !== null && <FollowUp days={followUp} day={job.followUpOn} />}

      {job.status === "rejected" && job.rejectionReason && (
        <p className="mt-2.5 flex items-start gap-1.5 text-xs text-slate-600">
          <CircleX className="mt-px size-3.5 shrink-0 text-slate-400" />
          <span className="line-clamp-2">{job.rejectionReason}</span>
        </p>
      )}

      {job.resumeTitle && (
        <p className="mt-2.5 flex items-center gap-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          <FileText className="size-3.5 shrink-0 text-brand-500" />
          <span className="truncate">{job.resumeTitle}</span>
        </p>
      )}

      {href && (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open the job posting at ${job.company}`}
          title="Open the job posting"
          className="absolute top-2.5 right-2.5 z-10 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <ExternalLink className="size-3.5" />
        </a>
      )}
    </div>
  );
}

function FollowUp({ days, day }) {
  if (days > 0) {
    return (
      <p className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500">
        <Clock className="size-3.5" /> Follow up {days === 1 ? "tomorrow" : formatDay(day)}
      </p>
    );
  }
  const late = -days;
  return (
    <p className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
      <BellRing className="size-3.5 text-amber-600" />
      {late === 0 ? "Follow up today" : `Follow up, ${late} day${late === 1 ? "" : "s"} late`}
    </p>
  );
}
