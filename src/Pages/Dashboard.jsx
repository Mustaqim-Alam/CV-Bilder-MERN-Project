import { AlertCircle, FileText, Plus, RotateCw, Search, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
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
import { DEFAULT_SETTINGS, SAMPLE_CONTENT, documentTitle, fileNameFor, normalizeContent } from "../lib/resume";
import { selectUser } from "../store/userSlice";
import { TEMPLATES } from "../templates";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useSelector(selectUser);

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
    cvService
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
  }, [reloadKey]);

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
      const cv = await cvService.create({ content: { basic, settings: { ...DEFAULT_SETTINGS, template } } });
      navigate(`/editor/${cv._id}`);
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
    withBusy(cv._id, async () => {
      const full = cv.content && Object.keys(cv.content).length ? cv : await cvService.get(cv._id);
      setExportContent(normalizeContent(full.content));
    });

  const exportJson = (cv) =>
    withBusy(cv._id, async () => {
      const full = cv.content && Object.keys(cv.content).length ? cv : await cvService.get(cv._id);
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
      const cv = await cvService.create({ title: documentTitle(content), content });
      toast.success("Resume imported");
      navigate(`/editor/${cv._id}`);
    } catch (error) {
      toast.error(error.response ? getErrorMessage(error) : error.message);
      setCreating(false);
    }
  };

  const duplicate = (cv) =>
    withBusy(cv._id, async () => {
      const copy = await cvService.duplicate(cv._id);
      setCvs((prev) => [copy, ...prev]);
      toast.success("Resume duplicated");
    });

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await cvService.remove(toDelete._id);
      setCvs((prev) => prev.filter((cv) => cv._id !== toDelete._id));
      toast.success("Resume deleted");
      setToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't delete the resume."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-50">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">My resumes</h1>
            <p className="mt-1 text-sm text-slate-500">Create one resume per type of role you're applying for.</p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={creating}
              className={buttonClass({ variant: "secondary" })}
              title="Import a JSON Resume or CareerMaker export"
            >
              <Upload className="h-4 w-4" /> Import
            </button>
            <button type="button" onClick={() => createResume()} disabled={creating} className={buttonClass()}>
              <Plus className="h-4 w-4" /> {creating ? "Creating…" : "New resume"}
            </button>
          </div>
          <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={importFile} hidden />
        </div>

        {state === "ready" && cvs.length > 1 && (
          <div className="mt-6 flex gap-3">
            <label className="relative flex-1 sm:max-w-xs">
              <span className="sr-only">Search resumes</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search resumes"
                className={`${inputClass} pl-9`}
              />
            </label>
            <label>
              <span className="sr-only">Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${inputClass} w-auto`}>
                <option value="recent">Last edited</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
        )}

        <section className="mt-8" aria-busy={state === "loading"}>
          {state === "loading" && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="aspect-210/170 animate-pulse bg-slate-100" />
                  <div className="space-y-2 p-4">
                    <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {state === "error" && (
            <div className="flex flex-col items-center rounded-xl border border-accent-100 bg-accent-50 px-6 py-10 text-center">
              <AlertCircle className="h-8 w-8 text-accent-500" />
              <p className="mt-3 font-medium text-brand-600">We couldn't load your resumes.</p>
              <button type="button" onClick={retry} className={buttonClass({ variant: "secondary", className: "mt-4" })}>
                <RotateCw className="h-4 w-4" /> Try again
              </button>
            </div>
          )}

          {state === "ready" && cvs.length === 0 && (
            <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <span className="rounded-2xl bg-brand-50 p-4 text-brand-600">
                <FileText className="h-8 w-8" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">No resumes yet</h2>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Start from scratch or pick a template below. You can switch templates any time.
              </p>
              <button type="button" onClick={() => createResume()} disabled={creating} className={buttonClass({ className: "mt-6" })}>
                <Plus className="h-4 w-4" /> Create your first resume
              </button>
            </div>
          )}

          {state === "ready" && cvs.length > 0 && visibleCvs.length === 0 && (
            <p className="rounded-xl bg-white px-6 py-10 text-center text-sm text-slate-500">
              No resumes match “{query.trim()}”.
            </p>
          )}

          {state === "ready" && visibleCvs.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleCvs.map((cv) => (
                <ResumeCard
                  key={cv._id}
                  cv={cv}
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

        <section className="mt-14">
          <h2 className="text-lg font-semibold text-slate-900">Start from a template</h2>
          <p className="mt-1 text-sm text-slate-500">All templates are ATS-friendly and export as text-based PDFs.</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {TEMPLATES.map((template) => (
              <button
                key={template.key}
                type="button"
                onClick={() => createResume(template.key)}
                disabled={creating}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xs transition hover:border-brand-500 hover:shadow-md"
              >
                <div className="bg-slate-100 p-4">
                  <ResumeThumbnail
                    content={{ ...SAMPLE_CONTENT, settings: { ...SAMPLE_CONTENT.settings, template: template.key } }}
                    className="aspect-210/240 shadow-sm transition group-hover:-translate-y-0.5"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-brand-700">{template.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">{template.description}</p>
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
