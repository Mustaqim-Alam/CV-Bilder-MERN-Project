import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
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
  { key: "skills", label: "Skills", icon: Code, title: "Skills", description: "The tools and abilities this role asks for.", component: SkillsStep },
  { key: "certificates", label: "Certifications", icon: Award, title: "Certifications", description: "Licences, certifications and courses.", component: CertificatesStep },
  { key: "settings", label: "Design", icon: Palette, title: "Design", description: "Pick a template, colour, font and section order.", component: DesignStep },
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
  const previewRef = useRef(null);
  const formScrollRef = useRef(null);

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
    const existing = new Set(content.skills.map((s) => s.name?.trim().toLowerCase()));
    const added = names.filter((name) => !existing.has(name.toLowerCase()));
    if (!added.length) return;
    update("skills", [...content.skills, ...added.map((name) => ({ id: uid(), name, level: "" }))]);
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

  return (
    <div className="flex h-dvh flex-col bg-brand-50">
      {/* Header */}
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
        <Link to={guest ? "/" : "/dashboard"} className={buttonClass({ variant: "ghost", size: "sm", className: "-ml-2" })}>
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">{guest ? "Home" : "Dashboard"}</span>
        </Link>
        <div className="h-6 w-px bg-slate-200" />
        <div className="min-w-0 flex-1">
          <h1 className="sr-only">{documentTitle(content, cv.title)}</h1>
          <input
            aria-label="Resume name"
            title="Rename this resume (e.g. “Frontend roles”). Leave empty to use your name."
            value={content.settings.customTitle ?? ""}
            placeholder={resumeTitle(content, cv.title)}
            onChange={(e) => update("settings", { ...content.settings, customTitle: e.target.value })}
            className="-ml-1 w-full max-w-xs truncate rounded px-1 text-sm font-semibold text-slate-900 placeholder:text-slate-900 hover:bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-500/30 focus:outline-none"
          />
          <SaveStatus status={status} onRetry={retrySave} guest={guest} />
        </div>

        <div className="hidden items-center sm:flex">
          <HeaderIconButton label="Undo (Ctrl+Z)" onClick={undo} disabled={!history.canUndo}>
            <Undo2 className="h-4 w-4" />
          </HeaderIconButton>
          <HeaderIconButton label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!history.canRedo}>
            <Redo2 className="h-4 w-4" />
          </HeaderIconButton>
        </div>

        <button
          type="button"
          onClick={() => setPanel("review")}
          className={buttonClass({ variant: "secondary", size: "sm" })}
          title="Resume review"
        >
          <Gauge className="h-4 w-4" />
          <span className="hidden md:inline">Review</span>
          <span className="rounded-full px-1.5 text-xs font-bold text-white" style={{ backgroundColor: scoreTone(review.score).color }}>
            {review.score}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setPanel("job")}
          className={buttonClass({ variant: "secondary", size: "sm" })}
          title="Match against a job description"
        >
          <Target className="h-4 w-4" />
          <span className="hidden md:inline">Job match</span>
        </button>
        <button type="button" onClick={print} className={buttonClass({ size: "sm" })} title="Download PDF (Ctrl+P)">
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Download PDF</span>
          <span className="sm:hidden">PDF</span>
        </button>
      </header>

      {/* Mobile edit/preview switch */}
      <div className="flex shrink-0 border-b border-slate-200 bg-white p-1.5 lg:hidden" role="tablist">
        {["edit", "preview"].map((view) => (
          <button
            key={view}
            type="button"
            role="tab"
            aria-selected={mobileView === view}
            onClick={() => setMobileView(view)}
            className={`flex-1 rounded-md py-1.5 text-sm font-medium capitalize transition ${
              mobileView === view ? "bg-slate-900 text-white" : "text-slate-600"
            }`}
          >
            {view}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Form column */}
        <section
          className={`${mobileView === "edit" ? "flex" : "hidden"} w-full flex-col border-r border-slate-200 bg-white lg:flex lg:w-[min(48%,680px)]`}
        >
          {showUploadPanel ? (
            <UploadedPanel fileUrl={cv.fileUrl} onStartEditing={() => setEditingUpload(true)} />
          ) : (
            <>
              <nav className="hide-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 px-3 py-2" aria-label="Resume sections">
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
                      className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                        active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {complete && !active ? <Check className="h-4 w-4 text-emerald-600" /> : <Icon className="h-4 w-4" />}
                      {s.label}
                    </button>
                  );
                })}
              </nav>

              <div ref={formScrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
                <div className="mb-6">
                  <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
                    Step {stepIndex + 1} of {STEPS.length}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-slate-900">{step.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">{step.description}</p>
                </div>
                <StepComponent
                  key={step.key}
                  value={content[step.key]}
                  content={content}
                  onChange={(value) => update(step.key, value)}
                />
              </div>

              <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:px-8">
                <button
                  type="button"
                  onClick={() => goToStep(stepIndex - 1)}
                  disabled={stepIndex === 0}
                  className={buttonClass({ variant: "secondary", size: "sm", className: "disabled:invisible" })}
                >
                  <ChevronLeft className="h-4 w-4" /> Back
                </button>
                {stepIndex < STEPS.length - 1 ? (
                  <button type="button" onClick={() => goToStep(stepIndex + 1)} className={buttonClass({ size: "sm" })}>
                    Next: {STEPS[stepIndex + 1].label} <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button type="button" onClick={print} className={buttonClass({ size: "sm" })}>
                    <Download className="h-4 w-4" /> Download PDF
                  </button>
                )}
              </footer>
            </>
          )}
        </section>

        {/* Preview column */}
        <section
          className={`${mobileView === "preview" ? "block" : "hidden"} min-w-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8 lg:block`}
          aria-label="Resume preview"
        >
          {showUploadPanel && cv.fileUrl ? (
            <iframe src={`${API_URL}${cv.fileUrl}`} className="h-full min-h-[80vh] w-full rounded-lg border bg-white" title="Uploaded resume" />
          ) : (
            <ScaledPreview showPageBreaks className="mx-auto max-w-[820px]">
              <ResumeDocument ref={previewRef} content={content} />
            </ScaledPreview>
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

function HeaderIconButton({ label, children, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30"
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
        <Spinner className="h-3 w-3" label="Saving" /> Saving…
      </p>
    );
  }
  if (status === "error") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-accent-600" aria-live="assertive">
        <AlertCircle className="h-3.5 w-3.5" /> Not saved.
        <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">
          Retry
        </button>
      </p>
    );
  }
  return (
    <p className="flex items-center gap-1.5 text-xs text-slate-500" aria-live="polite">
      <Cloud className="h-3.5 w-3.5" />{" "}
      {guest ? "Saved in this browser" :status === "saved" ? "All changes saved" : "Autosave on"}
    </p>
  );
}

function UploadedPanel({ fileUrl, onStartEditing }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
      <span className="rounded-2xl bg-brand-50 p-4 text-brand-600">
        <Upload className="h-8 w-8" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">This resume was uploaded as a file</h2>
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
