import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { FullPageSpinner } from "../Components/ui/Spinner";
import api, { getErrorMessage } from "../lib/api";
import { afterSignInPath } from "../lib/localResumes";
import { clearSession, saveSession, takeReturnTo } from "../lib/session";
import { signIn } from "../store/userSlice";

export default function GoogleCallback() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const token = new URLSearchParams(window.location.search).get("token");

    if (!token) {
      toast.error("Google sign-in was cancelled or failed.");
      navigate("/login", { replace: true });
      return;
    }

    // The interceptor reads the token from storage, so store it before the request.
    saveSession({ token });
    api
      .get("/auth/dashboard")
      .then(({ data }) => {
        if (cancelled) return;
        dispatch(signIn({ token, user: data.user }));
        // e.g. back to /build/<id>?download=1 when sign-in started from "Download PDF".
        // replace also drops ?token= from history.
        navigate(takeReturnTo() || afterSignInPath(), { replace: true });
      })
      .catch((error) => {
        if (cancelled) return;
        clearSession();
        toast.error(getErrorMessage(error, "Google sign-in failed."));
        navigate("/login", { replace: true });
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, navigate]);

  return <FullPageSpinner label="Signing you in…" />;
}
