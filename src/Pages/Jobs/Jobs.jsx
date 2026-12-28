import { ArrowRight, BellRing, Briefcase, Download, HardDrive, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "../../Components/Navbar";
import { buttonClass, inputClass } from "../../Components/ui/styles";
import { getErrorMessage } from "../../lib/api";
import { cvService } from "../../lib/cvService";
import { downloadFile } from "../../lib/download";
import { STAGES, jobStats, jobsToCsv, listJobs, moveJob, removeJob, restoreJob, saveJob, tailoredCopy, today } from "../../lib/jobs";
import { localCvService } from "../../lib/localResumes";
import { selectIsAuthenticated } from "../../store/userSlice";
import JobBoard from "./JobBoard";
import JobDrawer from "./JobDrawer";

/** The job application tracker. Open to everyone; the jobs are kept in this browser (lib/jobs). */
export default function Jobs() {
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const service = isAuthenticated ? cvService : localCvService;
  const resumesPath = isAuthenticated ? "/dashboard" : "/build";
  const editPath = (id) => (isAuthenticated ? `/editor/${id}` : `/build/${id}`);
  const navLinks = [
    { to: resumesPath, label: "My resumes" },
    { to: "/jobs", label: "Job tracker" },
  ];

  const [jobs, setJobs] = useState(listJobs);
  const [resumes, setResumes] = useState([]);
  const [editing, setEditing] = useState(null); // the job in the drawer; { status } for a new one
  const [query, setQuery] = useState("");
  const [tailoring, setTailoring] = useState(false);

  // For the "Resume sent" menu. The tracker still works if they can't be loaded.
  useEffect(() => {
    let cancelled = false;
    service
      .list()
      .then((list) => !cancelled && setResumes(list))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [service]);

  const q = query.trim().toLowerCase();
  const visibleJobs = q
    ? jobs.filter((job) => [job.company, job.role, job.location, job.notes, job.rejectionReason].some((text) => text?.toLowerCase().includes(q)))
    : jobs;

  /** Runs a change to the saved jobs and shows the result. Storage can refuse (full, or blocked). */
  const persist = (change) => {
    try {
      change();
    } catch {
      toast.error("Your browser won't let us save here. Free up some space or try another browser.");
      return false;
    }
    setJobs(listJobs());
    return true;
  };

  const add = (status = "wishlist") => setEditing({ status });

  const save = (fields) => {
    if (!persist(() => saveJob(fields))) return;
    toast.success(fields.id ? "Job updated" : "Job added");
    setEditing(null);
  };

  const move = (id, status) => {
    const job = jobs.find((item) => item.id === id);
    if (!job || job.status === status) return;
    if (!persist(() => moveJob(id, status))) return;
    if (status === "offer") toast.success(`An offer from ${job.company}. Congratulations!`);
    if (status === "rejected" && !job.rejectionReason) {
      toast(`${job.company} moved to Rejected`, {
        description: "Noting why helps you spot what to work on.",
        action: { label: "Add reason", onClick: () => setEditing(listJobs().find((item) => item.id === id) ?? null) },
      });
    }
  };

  const remove = (id) => {
    let removed = null;
    if (!persist(() => (removed = removeJob(id))) || !removed) return;
    setEditing(null);
    toast("Job deleted", { action: { label: "Undo", onClick: () => persist(() => restoreJob(removed)) } });
  };

  // Copy the chosen resume for this job and open it with the posting in Job match.
  const tailor = async (fields) => {
    setTailoring(true);
    try {
      const base = await service.get(fields.resumeId);
      if (!base) throw new Error("That resume isn't available any more. Pick another one.");
      const copy = tailoredCopy(base, fields);
      const cv = await service.create(copy);
      saveJob({ ...fields, resumeId: cv._id, resumeTitle: copy.title });
      navigate(`${editPath(cv._id)}?panel=job`);
    } catch (error) {
      toast.error(error.isAxiosError ? getErrorMessage(error, "Couldn't copy that resume.") : error.message);
      setTailoring(false);
    }
  };

  const exportCsv = () =>
    // The byte-order mark makes Excel read the file as UTF-8 (₹, accents).
    downloadFile(`\uFEFF${jobsToCsv(jobs)}`, `job-applications-${today()}.csv`, "text/csv;charset=utf-8");

  return (
    <div className="relative isolate min-h-dvh bg-slate-50">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 overflow-hidden">
        <div className="absolute inset-0 bg-grid mask-[linear-gradient(to_bottom,black,transparent)]" />
        <div className="absolute -top-40 left-1/2 h-80 w-4xl -translate-x-1/2 rounded-full bg-linear-to-r from-sky-100/60 via-brand-200/60 to-emerald-100/50 blur-3xl" />
      </div>

      <Navbar links={navLinks} />

      <main className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Job tracker</h1>
            <p className="mt-2 max-w-xl text-slate-500">
              Every application in one place: the stage it's at, the resume you sent and when to follow up.
            </p>
          </div>
          <div className="flex gap-2.5">
            {jobs.length > 0 && (
              <button type="button" onClick={exportCsv} className={buttonClass({ variant: "secondary" })} title="Download as a spreadsheet">
                <Download className="size-4" /> Export CSV
              </button>
            )}
            <button type="button" onClick={() => add()} className={buttonClass({ variant: "brand" })}>
              <Plus className="size-4" /> Add job
            </button>
          </div>
        </div>

        {jobs.length === 0 ? (
          <EmptyState onAdd={add} />
        ) : (
          <>
            <Stats stats={jobStats(jobs)} />

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative sm:w-72">
                <span className="sr-only">Search jobs</span>
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search company, role or notes"
                  className={`${inputClass} rounded-full pl-10`}
                />
              </label>
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <HardDrive className="size-3.5 shrink-0" /> Saved in this browser. Drag a card to another column to move it.
              </p>
            </div>

            <div className="mt-4">
              <JobBoard jobs={visibleJobs} filtered={Boolean(q)} onOpen={setEditing} onAdd={add} onMove={move} />
            </div>
          </>
        )}
      </main>

      <JobDrawer
        job={editing}
        resumes={resumes}
        resumesPath={resumesPath}
        tailoring={tailoring}
        onSave={save}
        onDelete={() => remove(editing.id)}
        onTailor={tailor}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}

function Stats({ stats }) {
  const share = (n) => (stats.applications ? `${Math.round((n / stats.applications) * 100)}% of applications` : "No applications yet");
  const tiles = [
    { label: "Applications", value: stats.applications, note: `${stats.wishlist} more on your wishlist` },
    { label: "Interviews", value: stats.interviews, note: share(stats.interviews) },
    { label: "Offers", value: stats.offers, note: share(stats.offers) },
    {
      label: "Follow-ups due",
      value: stats.followUpsDue,
      note: stats.followUpsDue ? "Today or overdue" : "You're all caught up",
      alert: stats.followUpsDue > 0,
    },
  ];

  return (
    <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-3xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
          <dt className="flex items-center gap-1.5 text-sm text-slate-500">
            {tile.alert && <BellRing aria-hidden className="size-4 text-amber-600" />}
            {tile.label}
          </dt>
          <dd className="mt-1 text-3xl font-semibold tracking-tight text-slate-950 tabular-nums">{tile.value}</dd>
          <dd className="mt-0.5 text-xs text-slate-500">{tile.note}</dd>
        </div>
      ))}
    </dl>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-brand-500 to-sky-500 text-white shadow-lg shadow-brand-600/25">
        <Briefcase className="size-7" />
      </span>
      <h2 className="mt-5 text-lg font-semibold text-slate-950">Track your first application</h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">
        Add the jobs you want, then move each one along as you apply, interview and hear back. Your tracker is saved in this
        browser.
      </p>
      <ol className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-xs font-medium text-slate-600">
        {STAGES.slice(0, 4).map((stage, i) => (
          <li key={stage.key} className="flex items-center gap-1.5">
            {i > 0 && <ArrowRight aria-hidden className="size-3.5 text-slate-300" />}
            <span className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">{stage.label}</span>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onAdd()} className={buttonClass({ className: "mt-8" })}>
        <Plus className="size-4" /> Add your first job
      </button>
    </div>
  );
}
