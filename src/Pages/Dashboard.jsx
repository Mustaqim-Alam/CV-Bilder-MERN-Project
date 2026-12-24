import { AlertCircle, ArrowRight, ArrowUpRight, FileText, HardDrive, Plus, RotateCw, Search, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "../Components/Navbar";
import ResumeCard from "../Components/ResumeCard";
import ResumeDocument from "../Components/resume/ResumeDocument";
import ResumeThumbnail from "../Components/resume/ResumeThumbnail";
import { usePrintResume } from "../Components/resume/usePrintResume";
import ConfirmDialog from "../Components/ui/ConfirmDialog";
import { buttonClass, inputClass } from "../Components/ui/styles";
import { getErrorMessage } from "../lib/api";
import { cvService } from "../lib/cvService";
import { downloadJson, parseResumeFile, toJsonResume } from "../lib/jsonResume";
import { localCvService } from "../lib/localResumes";
import { DEFAULT_SETTINGS, SAMPLE_CONTENT, documentTitle, fileNameFor, normalizeContent } from "../lib/resume";
import { selectUser } from "../store/userSlice";
import { TEMPLATES } from "../templates";

/**
 * The list of resumes. `guest`: no account yet, so the resumes are the ones saved in
 * this browser (lib/localResumes) and downloading a PDF asks the user to sign up first.
 */
export default function Dashboard({ guest = false }) {
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const service = guest ? localCvService : cvService;
  const editPath = (id) => (guest ? `/build/${id}` : `/editor/${id}`);
  const navLinks = [
    { to: guest ? "/build" : "/dashboard", label: "My resumes" },
    { to: "/jobs", label: "Job tracker" },
    { href: "#templates", label: "Templates" },
  ];

  const [cvs, setCvs] = useState([]);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [reloadKey, setReloadKey] = useState(0);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent"); // recent | name
  const fileInputRef = useRef(null);

  const visibleCvs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q ? cvs.filter((cv) => (cv.title || "").toLowerCase().includes(q)) : cvs;
    return [...filtered].sort((a, b) =>
      sort === "name"
        ? (a.title || "").localeCompare(b.title || "")
        : new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
    );
  }, [cvs, query, sort]);

  // Off-screen render used for "Download PDF" straight from the dashboard.
  const [exportContent, setExportContent] = useState(null);
  const exportRef = useRef(null);
  const print = usePrintResume(exportRef, exportContent, { onAfterPrint: () => setExportContent(null) });

  useEffect(() => {
    let cancelled = false;
    service
      .list()
      .then((list) => {
        if (cancelled) return;
        setCvs(list);
        setState("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        setState("error");
        toast.error(getErrorMessage(error, "Couldn't load your resumes."));
      });
    return () => {
      cancelled = true;
    };
  }, [service, reloadKey]);

  // Print once the off-screen document has rendered. `print` changes identity on
  // every render, so remember what was already printed to avoid a second dialog.
  const printedRef = useRef(null);
  useEffect(() => {
    if (exportContent && printedRef.current !== exportContent) {
      printedRef.current = exportContent;
      print();
    }
  }, [exportContent, print]);

  const retry = () => {
    setState("loading");
    setReloadKey((k) => k + 1);
  };

  const createResume = async (template = DEFAULT_SETTINGS.template) => {
    if (creating) return;
    setCreating(true);
    try {
      const basic = { name: "", email: user?.email || "" };
      const cv = await service.create({ content: { basic, settings: { ...DEFAULT_SETTINGS, template } } });
      navigate(editPath(cv._id));
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't create a resume."));
      setCreating(false);
    }
  };

  const withBusy = (id, task) => async () => {
    setBusyId(id);
    try {
      await task();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const download = (cv) =>
    guest
      ? // Downloading needs an account; after signing up, Build.jsx moves this resume there and opens it.
        () => {
          toast.info("Create a free account to download your resume. Your work is saved.");
          navigate("/signup", { state: { from: `/build/${cv._id}?download=1` } });
        }
      : withBusy(cv._id, async () => {
      const full = cv.content && Object.keys(cv.content).length ? cv : await service.get(cv._id);
      setExportContent(normalizeContent(full.content));
    });

  const exportJson = (cv) =>
    withBusy(cv._id, async () => {
      const full = cv.content && Object.keys(cv.content).length ? cv : await service.get(cv._id);
      const content = normalizeContent(full.content);
      downloadJson(toJsonResume(content), `${fileNameFor(content)}.json`);
    });

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-importing the same file
    if (!file) return;
    if (file.size > 1024 * 1024) {
      toast.error("That file is too large to be a resume (max 1 MB).");
      return;
    }
    setCreating(true);
    try {
      const content = parseResumeFile(await file.text());
      const cv = await service.create({ title: documentTitle(content), content });
      toast.success("Resume imported");
      navigate(editPath(cv._id));
    } catch (error) {
      toast.error(error.response ? getErrorMessage(error) : error.message);
      setCreating(false);
    }
  };

  const duplicate = (cv) =>
    withBusy(cv._id, async () => {
      const copy = await service.duplicate(cv._id);
      setCvs((prev) => [copy, ...prev]);
      toast.success("Resume duplicated");
    });

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await service.remove(toDelete._id);
      setCvs((prev) => prev.filter((cv) => cv._id !== toDelete._id));
      toast.success("Resume deleted");
      setToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't delete the resume."));
    } finally {
      setDeleting(false);
    }
  };

  const name = user?.username || user?.name;

  return (
    <div className="relative isolate min-h-dvh bg-slate-50">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 overflow-hidden">
        <div className="absolute inset-0 bg-grid mask-[linear-gradient(to_bottom,black,transparent)]" />
        <div className="absolute -top-40 left-1/2 h-80 w-4xl -translate-x-1/2 rounded-full bg-linear-to-r from-brand-200/60 via-fuchsia-100/60 to-sky-100/60 blur-3xl" />
      </div>

      <Navbar links={navLinks} />

      <main className="mx-auto max-w-6xl px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            {!guest && (
              <p className="text-sm font-medium text-brand-600">{name ? `Welcome back, ${name}` : "Welcome back"}</p>
            )}
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">My resumes</h1>
            <p className="mt-2 text-slate-500">Create one resume per type of role you're applying for.</p>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={creating}
              className={buttonClass({ variant: "secondary" })}
              title="Import a JSON Resume or Inkfolio export"
            >
              <Upload className="size-4" /> Import
            </button>
            <button type="button" onClick={() => createResume()} disabled={creating} className={buttonClass({ variant: "brand" })}>
              <Plus className="size-4" /> {creating ? "Creating…" : "New resume"}
            </button>
          </div>
          <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={importFile} hidden />
        </div>

        {guest && (
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50/70 px-4 py-3.5 sm:flex-row sm:items-center">
            <HardDrive className="size-5 shrink-0 text-brand-600 max-sm:hidden" />
            <p className="flex-1 text-sm text-slate-700">
              <span className="font-semibold text-slate-950">Saved only in this browser.</span> Create a free account to
              keep your resumes safe, use them on any device and download PDFs.
            </p>
            <Link to="/signup" className={buttonClass({ size: "sm", className: "shrink-0" })}>
              Sign up free <ArrowRight className="size-3.5" />
            </Link>
          </div>
        )}

        {state === "ready" && cvs.length > 1 && (
          <div className="mt-8 flex gap-2.5">
            <label className="relative flex-1 sm:max-w-xs">
              <span className="sr-only">Search resumes</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search resumes"
                className={`${inputClass} rounded-full pl-10`}
              />
            </label>
            <label>
              <span className="sr-only">Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${inputClass} w-auto rounded-full pr-9`}>
                <option value="recent">Last edited</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
        )}

        <section className="mt-8" aria-busy={state === "loading"}>
          {state === "loading" && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-3xl border border-slate-200/80 bg-white p-2">
                  <div className="aspect-210/150 animate-pulse rounded-2xl bg-slate-100" />
                  <div className="space-y-2 px-2.5 pt-4 pb-3">
                    <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-slate-200" />
                    <div className="h-3 w-1/3 animate-pulse rounded-full bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {state === "error" && (
            <div className="flex flex-col items-center rounded-3xl border border-danger-100 bg-danger-50/60 px-6 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-danger-600 shadow-sm ring-1 ring-danger-100">
                <AlertCircle className="size-6" />
              </span>
              <p className="mt-4 font-semibold text-slate-950">We couldn't load your resumes.</p>
              <button type="button" onClick={retry} className={buttonClass({ variant: "secondary", className: "mt-5" })}>
                <RotateCw className="size-4" /> Try again
              </button>
            </div>
          )}

          {state === "ready" && cvs.length === 0 && (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-brand-500 to-fuchsia-500 text-white shadow-lg shadow-brand-600/25">
                <FileText className="size-7" />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-slate-950">No resumes yet</h2>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                Start from scratch or pick a template below. You can switch templates any time.
              </p>
              <button type="button" onClick={() => createResume()} disabled={creating} className={buttonClass({ className: "mt-7" })}>
                <Plus className="size-4" /> Create your first resume
              </button>
            </div>
          )}

          {state === "ready" && cvs.length > 0 && visibleCvs.length === 0 && (
            <p className="rounded-3xl border border-slate-200/80 bg-white px-6 py-12 text-center text-sm text-slate-500">
              No resumes match “{query.trim()}”.
            </p>
          )}

          {state === "ready" && visibleCvs.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleCvs.map((cv) => (
                <ResumeCard
                  key={cv._id}
                  cv={cv}
                  editUrl={editPath(cv._id)}
                  busy={busyId === cv._id}
                  onDownload={download(cv)}
                  onExportJson={exportJson(cv)}
                  onDuplicate={duplicate(cv)}
                  onDelete={() => setToDelete(cv)}
                />
              ))}
            </div>
          )}
        </section>

        <section id="templates" className="mt-20 scroll-mt-24">
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Start from a template</h2>
          <p className="mt-1.5 text-sm text-slate-500">All templates are ATS-friendly and export as text-based PDFs.</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {TEMPLATES.map((template) => (
              <button
                key={template.key}
                type="button"
                onClick={() => createResume(template.key)}
                disabled={creating}
                className="group rounded-3xl border border-slate-200/80 bg-white p-2 text-left shadow-xs transition duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/10 disabled:opacity-60"
              >
                <div className="overflow-hidden rounded-2xl bg-linear-to-b from-slate-100 to-slate-50 px-6 pt-6">
                  <ResumeThumbnail
                    content={{ ...SAMPLE_CONTENT, settings: { ...SAMPLE_CONTENT.settings, template: template.key } }}
                    className="aspect-210/220 rounded-t-md shadow-md ring-1 ring-slate-900/5 transition duration-500 group-hover:-translate-y-1"
                  />
                </div>
                <div className="flex items-start justify-between gap-3 px-2.5 pt-3.5 pb-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950">{template.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{template.description}</p>
                  </div>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white">
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {exportContent && (
        <div className="fixed top-0 -left-[10000px]" aria-hidden>
          <ResumeDocument ref={exportRef} content={exportContent} />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this resume?"
        description={`“${toDelete?.title || "Untitled Resume"}” will be permanently deleted. This can't be undone.`}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
