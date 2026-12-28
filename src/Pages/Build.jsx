import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { FullPageSpinner } from "../Components/ui/Spinner";
import { getErrorMessage } from "../lib/api";
import { cvService } from "../lib/cvService";
import { relinkResume } from "../lib/jobs";
import { localCvService, localResumes } from "../lib/localResumes";
import { DEFAULT_SETTINGS } from "../lib/resume";
import { selectIsAuthenticated } from "../store/userSlice";
import { ACCENTS, TEMPLATES } from "../templates";
import Dashboard from "./Dashboard";
import Editor from "./Editor/Editor";

/**
 * Build resumes without an account. They are saved in this browser, and signing in
 * is only needed to download one.
 *   /build      the list of resumes in this browser
 *   /build/:id  one of them, in the editor
 */
export default function Build() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { id } = useParams();
  if (isAuthenticated) return <ClaimDrafts />;
  return id ? <Editor key={id} guest /> : <GuestLibrary />;
}

/**
 * The guest's resumes. A first visit, or a template picked on the home page
 * (?template=modern&accent=%234338ca), goes straight to a new resume instead.
 */
function GuestLibrary() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const template = searchParams.get("template");
  const accent = ACCENTS.find((a) => a.value === searchParams.get("accent"))?.value;
  const startNew = TEMPLATES.some((t) => t.key === template) || localResumes.all().length === 0;
  const [failed, setFailed] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!startNew || startedRef.current) return; // StrictMode runs effects twice; create only one resume
    startedRef.current = true;
    localCvService
      .create({
        content: {
          basic: {},
          settings: { ...DEFAULT_SETTINGS, template: template || DEFAULT_SETTINGS.template, ...(accent && { accent }) },
        },
      })
      .then((cv) => navigate(`/build/${cv._id}`, { replace: true }))
      .catch(() => {
        // e.g. storage is full or blocked (private mode in some browsers)
        toast.error("Your browser won't let us save here. Try another browser, or sign up to save online.");
        setFailed(true);
      });
  }, [startNew, template, accent, navigate]);

  if (startNew && !failed) return <FullPageSpinner label="Starting your resume…" />;
  return <Dashboard guest />;
}

/**
 * After sign-in: move the resumes made in this browser into the account, then open
 * the one the user was working on (or the dashboard when there were several).
 */
function ClaimDrafts() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { search } = useLocation(); // keeps ?download=1 so the editor opens the PDF dialog
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return; // StrictMode runs effects twice; copy each resume once
    startedRef.current = true;

    const drafts = localResumes.withContent();
    (async () => {
      let opened = null;
      for (const draft of drafts) {
        const cv = await cvService.create({ title: draft.title, content: draft.content });
        localResumes.remove(draft._id); // one at a time, so a failure halfway never copies twice
        relinkResume(draft._id, cv._id); // the job tracker points at the account copy now
        if (draft._id === id || drafts.length === 1) opened = cv._id;
      }
      localResumes.clear(); // what's left was never written in
      if (drafts.length > 1) toast.success(`Moved ${drafts.length} resumes to your account`);
      navigate(opened ? `/editor/${opened}${search}` : "/dashboard", { replace: true });
    })().catch((error) => {
      // Resumes not yet copied stay in the browser, so nothing is lost; /build will try again.
      toast.error(getErrorMessage(error, "Couldn't save your resumes to your account."));
      navigate("/dashboard", { replace: true });
    });
  }, [id, navigate, search]);

  return <FullPageSpinner label="Saving your resumes to your account…" />;
}
