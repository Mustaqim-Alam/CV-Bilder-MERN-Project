import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { FullPageSpinner } from "../Components/ui/Spinner";
import { getErrorMessage } from "../lib/api";
import { cvService } from "../lib/cvService";
import { guestDraft } from "../lib/guestDraft";
import { documentTitle, isContentEmpty, normalizeContent } from "../lib/resume";
import { selectIsAuthenticated } from "../store/userSlice";
import Editor from "./Editor/Editor";

/** Build a resume without an account. Signing in is only needed to download it. */
export default function Build() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  return isAuthenticated ? <ClaimDraft /> : <Editor guest />;
}

/** After sign-in: copy the browser draft into the account, then open it in the normal editor. */
function ClaimDraft() {
  const navigate = useNavigate();
  const { search } = useLocation(); // keeps ?download=1 so the editor opens the PDF dialog
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return; // StrictMode runs effects twice; create only one resume
    startedRef.current = true;

    const stored = guestDraft.load();
    if (!stored || isContentEmpty(normalizeContent(stored))) {
      guestDraft.clear();
      navigate("/dashboard", { replace: true });
      return;
    }
    cvService
      .create({ title: documentTitle(stored), content: stored })
      .then((cv) => {
        guestDraft.clear();
        navigate(`/editor/${cv._id}${search}`, { replace: true });
      })
      .catch((error) => {
        // The draft stays in the browser, so nothing is lost; /build will try again.
        toast.error(getErrorMessage(error, "Couldn't save your resume to your account."));
        navigate("/dashboard", { replace: true });
      });
  }, [navigate, search]);

  return <FullPageSpinner label="Saving your resume to your account…" />;
}
