import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Cloud,
  CloudCheck,
  Code,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  Gauge,
  GraduationCap,
  Palette,
  Redo2,
  Target,
  Undo2,
  Upload,
  User,
} from "lucide-react";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import ResumeDocument from "../../Components/resume/ResumeDocument";
import ScaledPreview from "../../Components/resume/ScaledPreview";
import { usePrintResume } from "../../Components/resume/usePrintResume";
import Drawer from "../../Components/ui/Drawer";
import { FullPageSpinner } from "../../Components/ui/Spinner";
import Spinner from "../../Components/ui/Spinner";
import { buttonClass } from "../../Components/ui/styles";
import { useAutosave } from "../../hooks/useAutosave";
import { useHistory } from "../../hooks/useHistory";
import { API_URL, getErrorMessage } from "../../lib/api";
import { cvService } from "../../lib/cvService";
import { guestDraft } from "../../lib/guestDraft";
import { documentTitle, isContentEmpty, normalizeContent, resumeTitle, sectionHasData, uid } from "../../lib/resume";
import { reviewResume } from "../../lib/review";
import { scoreTone } from "../../lib/score";
import { TEMPLATES } from "../../templates";
import JobMatchPanel from "./panels/JobMatchPanel";
import ReviewPanel from "./panels/ReviewPanel";
import CertificatesStep from "./steps/CertificatesStep";
import DesignStep from "./steps/DesignStep";
import EducationStep from "./steps/EducationStep";
import ExperienceStep from "./steps/ExperienceStep";
import PersonalStep from "./steps/PersonalStep";
import ProjectsStep from "./steps/ProjectsStep";
import SkillsStep from "./steps/SkillsStep";

const STEPS = [
  { key: "basic", label: "Personal", icon: User, title: "Personal details", description: "How recruiters will see and contact you.", component: PersonalStep },
  { key: "experience", label: "Experience", icon: Briefcase, title: "Work experience", description: "Most recent first. Show achievements, not just duties.", component: ExperienceStep },
  { key: "education", label: "Education", icon: GraduationCap, title: "Education", description: "Degrees, diplomas and relevant schooling.", component: EducationStep },
  { key: "projects", label: "Projects", icon: FolderKanban, title: "Projects", description: "Side projects, open source, or notable work projects.", component: ProjectsStep },
  { key: "skills", label: "Skills", icon: Code, title: "Skills & languages", description: "The tools and abilities this role asks for.", component: SkillsStep },
  { key: "certificates", label: "Certifications", icon: Award, title: "Certifications & awards", description: "Licences, courses, and awards that prove your results.", component: CertificatesStep },
  { key: "settings", label: "Design", icon: Palette, title: "Design", description: "Pick a template, colour, font, spacing and section order.", component: DesignStep },
];

function stepIsComplete(content, key) {
  if (key === "basic") return Boolean(content.basic.name?.trim() && content.basic.email?.trim());
  if (key === "settings") return false;
  return sectionHasData(content, key);
}

/** The browser draft, switched to `template` when one was picked on the home page (?template=modern). */
function loadGuestContent(template) {
  const content = normalizeContent(guestDraft.load());
  if (TEMPLATES.some((t) => t.key === template)) content.settings.template = template;
  return content;
}

/**
 * `guest`: no account yet. The resume is kept in this browser (see lib/guestDraft)
 * and downloading asks the user to sign up first.
 */
export default function Editor({ guest = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [cv, setCv] = useState(() => (guest ? {} : null));
  const history = useHistory(guest ? () => loadGuestContent(searchParams.get("template")) : null);
  const content = history.value;
  const resetHistory = history.reset;
  const [panel, setPanel] = useState(null); // null | "review" | "job"
  const [stepIndex, setStepIndex] = useState(0);
  const [mobileView, setMobileView] = useState(searchParams.get("preview") ? "preview" : "edit");
  const [editingUpload, setEditingUpload] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  const previewRef = useRef(null);
  const formScrollRef = useRef(null);
  const tabsRef = useRef(null);

  // ---- load ----
  useEffect(() => {
    if (guest) return; // already loaded from the browser
    let cancelled = false;
    cvService
      .get(id)
      .then((loaded) => {
        if (cancelled) return;
        if (!loaded) throw new Error("not found");
        setCv(loaded);
        resetHistory(normalizeContent(loaded.content));
      })
      .catch((error) => {
        if (cancelled) return;
        toast.error(getErrorMessage(error, "We couldn't open that resume."));
        navigate("/dashboard", { replace: true });
      });
    return () => {
      cancelled = true;
    };
  }, [guest, id, navigate, resetHistory]);

  // ---- autosave ----
  const save = useCallback(
    (next) =>
      guest
        ? guestDraft.save(next)
        : cvService.update(id, { content: next, title: documentTitle(next), status: "draft" }),
    [guest, id]
  );
  const { status, schedule, flush, isDirty } = useAutosave(save);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const update = (key, value) => {
    const next = { ...content, [key]: value };
    history.set(next);
    schedule(next);
  };

  // Undo/redo restore a snapshot; it still has to be saved.
  const undo = () => {
    const restored = history.undo();
    if (restored !== undefined) schedule(restored);
  };
  const redo = () => {
    const restored = history.redo();
    if (restored !== undefined) schedule(restored);
  };

  const retrySave = () => flush().catch((error) => toast.error(getErrorMessage(error, "Still couldn't save.")));

  const addSkills = (names) => {
    // `content?.`: the React Compiler memoizes this function on `content.skills` and checks
    // that value on every render, including while a saved resume is still loading (null).
    const skills = content?.skills ?? [];
    const existing = new Set(skills.map((s) => s.name?.trim().toLowerCase()));
    const added = names.filter((name) => !existing.has(name.toLowerCase()));
    if (!added.length) return;
    update("skills", [...skills, ...added.map((name) => ({ id: uid(), name, level: "" }))]);
    toast.success(added.length === 1 ? `Added “${added[0]}” to Skills` : `Added ${added.length} skills`);
  };

  // ---- review (recomputed on every edit; it's cheap) ----
  const review = useMemo(() => (content ? reviewResume(content) : null), [content]);

  // ---- export ----
  const printPreview = usePrintResume(previewRef, content);
  const print = () => {
    if (guest) {
      // Downloading needs an account. The draft is kept, and after signing up
      // Build.jsx moves it to the account and comes back here with ?download=1.
      flush().catch(() => {});
      toast.info("Create a free account to download your resume. Your work is saved.");
      navigate("/signup", { state: { from: "/build?download=1" } });
      return;
    }
    // The preview isn't rendered while an uploaded file is shown, so there is nothing to print.
    if (!previewRef.current) {
      toast.info("Start an editable version to download it as a PDF.");
      return;
    }
    printPreview();
  };

  // Back from sign-up with ?download=1: open the PDF dialog once the resume has loaded.
  const downloadRequested = !guest && searchParams.get("download") === "1";
  const downloadedRef = useRef(false); // StrictMode runs effects twice; open the dialog once
  const downloadAfterSignIn = useEffectEvent(() => {
    if (downloadedRef.current) return;
    downloadedRef.current = true;
    setSearchParams({}, { replace: true }); // so a refresh doesn't open it again
    print();
  });
  useEffect(() => {
    if (content && downloadRequested) downloadAfterSignIn();
  }, [content, downloadRequested]);

  // A template picked on the home page (?template=…) was applied on load: save it
  // and drop it from the URL, so a refresh can't undo a later template change.
  const keepPickedTemplate = useEffectEvent(() => {
    schedule(content);
    setSearchParams({}, { replace: true });
  });
  useEffect(() => {
    if (guest && searchParams.has("template")) keepPickedTemplate();
  }, [guest, searchParams]);

  const goToStep = (index) => {
    setStepIndex(index);
    formScrollRef.current?.scrollTo({ top: 0 });
    // The tab bar scrolls sideways on narrow screens: keep the active tab in view.
    tabsRef.current?.children[index]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  const goToStepKey = (key) => {
    setPanel(null);
    setMobileView("edit");
    goToStep(Math.max(0, STEPS.findIndex((s) => s.key === key)));
  };

  // ---- keyboard shortcuts: Ctrl/⌘ + Z, Shift+Z / Y, S, P ----
  const onShortcut = useEffectEvent((event) => {
    if (!(event.ctrlKey || event.metaKey) || !content) return;
    const key = event.key.toLowerCase();
    if (key === "z" && !event.shiftKey) undo();
    else if ((key === "z" && event.shiftKey) || key === "y") redo();
    else if (key === "s") isDirty ? retrySave() : toast.success("All changes saved", { id: "saved" });
    else if (key === "p") print();
    else return;
    event.preventDefault();
  });
  useEffect(() => {
    const handler = (event) => onShortcut(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!content) return <FullPageSpinner label="Opening your resume…" />;

  const step = STEPS[stepIndex];
  const StepComponent = step.component;
  const showUploadPanel = cv.source === "upload" && !editingUpload && isContentEmpty(content);
  const tone = scoreTone(review.score);

  return (
    <div className="flex h-dvh flex-col bg-slate-50">
      {/* Header */}
      <header className="relative z-10 flex shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white/90 px-3 py-2 backdrop-blur-xl sm:gap-3 sm:px-4">
        <Link to={guest ? "/" : "/dashboard"} className={buttonClass({ variant: "ghost", size: "sm", className: "px-2.5" })}>
          <ArrowLeft className="size-4" />
          <span className="max-sm:sr-only">{guest ? "Home" : "Dashboard"}</span>
        </Link>
        <div className="h-6 w-px bg-slate-200 max-sm:hidden" />
        <div className="min-w-0 flex-1">
          <h1 className="sr-only">{documentTitle(content, cv.title)}</h1>
          <input
            aria-label="Resume name"
            title="Rename this resume (e.g. “Frontend roles”). Leave empty to use your name."
            value={content.settings.customTitle ?? ""}
            placeholder={resumeTitle(content, cv.title)}
            onChange={(e) => update("settings", { ...content.settings, customTitle: e.target.value })}
            className="-ml-1.5 w-full max-w-xs truncate rounded-lg px-1.5 py-0.5 text-sm font-semibold text-slate-950 transition placeholder:text-slate-950 hover:bg-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
          />
          <SaveStatus status={status} onRetry={retrySave} guest={guest} />
        </div>

        <div className="hidden items-center rounded-full border border-slate-200 bg-white p-0.5 shadow-xs sm:flex">
          <HeaderIconButton label="Undo (Ctrl+Z)" onClick={undo} disabled={!history.canUndo}>
            <Undo2 className="size-4" />
          </HeaderIconButton>
          <HeaderIconButton label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!history.canRedo}>
            <Redo2 className="size-4" />
          </HeaderIconButton>
        </div>

        <button
          type="button"
          onClick={() => setPanel("review")}
          className={buttonClass({ variant: "secondary", size: "sm", className: "pr-1.5 max-sm:pl-2.5" })}
          title="Resume review"
        >
          <Gauge className="size-4" />
          <span className="max-md:sr-only">Review</span>
          <span
            className="rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
            style={{ color: tone.text, backgroundColor: `color-mix(in oklab, ${tone.color} 18%, white)` }}
          >
            {review.score}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setPanel("job")}
          className={buttonClass({ variant: "secondary", size: "sm", className: "max-sm:px-2.5" })}
          title="Match against a job description"
        >
          <Target className="size-4" />
          <span className="max-md:sr-only">Job match</span>
        </button>
        <button
          type="button"
          onClick={print}
          className={buttonClass({ variant: "brand", size: "sm", className: "max-sm:px-3" })}
          title="Download PDF (Ctrl+P)"
        >
          <Download className="size-4" />
          <span className="hidden sm:inline">Download PDF</span>
          <span className="sm:hidden">PDF</span>
        </button>
      </header>

      {/* Mobile edit/preview switch */}
      <div className="shrink-0 border-b border-slate-200/80 bg-white px-3 py-2 lg:hidden">
        <div className="flex rounded-full bg-slate-100 p-1" role="tablist">
          {["edit", "preview"].map((view) => (
            <button
              key={view}
              type="button"
              role="tab"
              aria-selected={mobileView === view}
              onClick={() => setMobileView(view)}
              className={`flex-1 rounded-full py-1.5 text-sm font-medium capitalize transition ${
                mobileView === view ? "bg-white text-slate-950 shadow-sm ring-1 ring-slate-900/5" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {view}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Form column */}
        <section
          className={`${mobileView === "edit" ? "flex" : "hidden"} w-full flex-col border-r border-slate-200/80 bg-white lg:flex lg:w-[min(48%,680px)]`}
        >
          {showUploadPanel ? (
            <UploadedPanel fileUrl={cv.fileUrl} onStartEditing={() => setEditingUpload(true)} />
          ) : (
            <>
              <nav
                className="hide-scrollbar shrink-0 overflow-x-auto border-b border-slate-200/80 px-6 py-2.5 mask-[linear-gradient(to_right,transparent,black_1.5rem,black_calc(100%-1.5rem),transparent)]"
                aria-label="Resume sections"
              >
                <div ref={tabsRef} className="flex w-max gap-1 rounded-full bg-slate-100 p-1">
                  {STEPS.map((s, i) => {
                    const Icon = s.icon;
                    const active = i === stepIndex;
                    const complete = stepIsComplete(content, s.key);
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => goToStep(i)}
                        aria-current={active ? "step" : undefined}
                        className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                          active ? "bg-white text-slate-950 shadow-sm ring-1 ring-slate-900/5" : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        {complete && !active ? (
                          <Check className="size-4 text-emerald-600" />
                        ) : (
                          <Icon className={`size-4 ${active ? "text-brand-600" : ""}`} />
                        )}
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </nav>

              <div ref={formScrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-7 sm:px-8">
                <div className="mb-7">
                  <div className="flex items-center gap-3">
                    <p className="shrink-0 text-xs font-semibold text-brand-600">
                      Step {stepIndex + 1} of {STEPS.length}
                    </p>
                    <div aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-brand-500 to-fuchsia-500 transition-[width] duration-500"
                        style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
                      />
                    </div>
                  </div>
                  <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">{step.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">{step.description}</p>
                </div>
                <StepComponent
                  key={step.key}
                  value={content[step.key]}
                  content={content}
                  onChange={(value) => update(step.key, value)}
                  onUpdate={update}
                />
              </div>

              <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200/80 px-4 py-3 sm:px-8">
                <button
                  type="button"
                  onClick={() => goToStep(stepIndex - 1)}
                  disabled={stepIndex === 0}
                  className={buttonClass({ variant: "secondary", size: "sm", className: "disabled:invisible" })}
                >
                  <ChevronLeft className="size-4" /> Back
                </button>
                {stepIndex < STEPS.length - 1 ? (
                  <button type="button" onClick={() => goToStep(stepIndex + 1)} className={buttonClass({ size: "sm" })}>
                    Next: {STEPS[stepIndex + 1].label} <ChevronRight className="size-4" />
                  </button>
                ) : (
                  <button type="button" onClick={print} className={buttonClass({ variant: "brand", size: "sm" })}>
                    <Download className="size-4" /> Download PDF
                  </button>
                )}
              </footer>
            </>
          )}
        </section>

        {/* Preview column */}
        <section
          className={`${mobileView === "preview" ? "block" : "hidden"} min-w-0 flex-1 overflow-y-auto bg-slate-100 bg-dots px-4 py-8 sm:px-10 lg:block`}
          aria-label="Resume preview"
        >
          {showUploadPanel && cv.fileUrl ? (
            <iframe
              src={`${API_URL}${cv.fileUrl}`}
              className="h-full min-h-[80vh] w-full rounded-2xl border border-slate-200 bg-white shadow-sm"
              title="Uploaded resume"
            />
          ) : (
            <>
              <PageCount
                count={pageCount}
                compact={content.settings.density === "compact"}
                onCompact={() => update("settings", { ...content.settings, density: "compact" })}
              />
              <ScaledPreview showPageBreaks onPageCountChange={setPageCount} className="mx-auto max-w-[820px]">
                <ResumeDocument ref={previewRef} content={content} />
              </ScaledPreview>
            </>
          )}
        </section>
      </div>

      <Drawer
        open={panel === "review"}
        title="Resume review"
        description="Checks recruiters and ATS filters commonly flag."
        onClose={() => setPanel(null)}
      >
        <ReviewPanel review={review} steps={STEPS} onGoToStep={goToStepKey} />
      </Drawer>
      <Drawer
        open={panel === "job"}
        title="Job match"
        description="Tailor this resume to a specific posting."
        onClose={() => setPanel(null)}
      >
        <JobMatchPanel
          content={content}
          onJobDescriptionChange={(jobDescription) => update("target", { ...content.target, jobDescription })}
          onAddSkills={addSkills}
        />
      </Drawer>
    </div>
  );
}

/** "Fits on 1 page", or the page count with a one-click way to fit more on a page. */
function PageCount({ count, compact, onCompact }) {
  return (
    <div className="mx-auto mb-3 flex max-w-[820px] justify-center" aria-live="polite">
      {count <= 1 ? (
        <p className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100">
          <CircleCheck className="size-3.5" /> Fits on 1 page
        </p>
      ) : (
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full bg-amber-50 py-1 pr-1.5 pl-3 text-xs font-medium text-amber-800 ring-1 ring-amber-100">
          <span className="flex items-center gap-1.5">
            <FileText className="size-3.5" /> {count} pages
          </span>
          {compact ? (
            <span className="pr-1.5 font-normal text-amber-700">Trim older or less relevant points to fit on one.</span>
          ) : (
            <button
              type="button"
              onClick={onCompact}
              className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-amber-900 shadow-xs ring-1 ring-amber-200 transition hover:bg-amber-100"
            >
              Use compact spacing
            </button>
          )}
        </p>
      )}
    </div>
  );
}

function HeaderIconButton({ label, children, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 disabled:pointer-events-none disabled:opacity-30"
      {...props}
    >
      {children}
    </button>
  );
}

function SaveStatus({ status, onRetry, guest }) {
  if (status === "pending" || status === "saving") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-slate-500" aria-live="polite">
        <Spinner className="size-3" label="Saving" /> Saving…
      </p>
    );
  }
  if (status === "error") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-danger-600" aria-live="assertive">
        <AlertCircle className="size-3.5" /> Not saved.
        <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">
          Retry
        </button>
      </p>
    );
  }
  const saved = guest || status === "saved";
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500" aria-live="polite">
      {saved ? <CloudCheck className="size-3.5 shrink-0 text-emerald-600" /> : <Cloud className="size-3.5 shrink-0" />}
      <span className="truncate">{guest ? "Saved in this browser" : saved ? "All changes saved" : "Autosave on"}</span>
    </p>
  );
}

function UploadedPanel({ fileUrl, onStartEditing }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
        <Upload className="size-7" />
      </span>
      <h2 className="mt-5 text-lg font-semibold text-slate-950">This resume was uploaded as a file</h2>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        View the original, or start an editable version to use our templates and live preview.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {fileUrl && (
          <a href={`${API_URL}${fileUrl}`} target="_blank" rel="noreferrer" className={buttonClass({ variant: "secondary" })}>
            <ExternalLink className="h-4 w-4" /> View original
          </a>
        )}
        <button type="button" onClick={onStartEditing} className={buttonClass()}>
          <FileText className="h-4 w-4" /> Start editable version
        </button>
      </div>
    </div>
  );
}
