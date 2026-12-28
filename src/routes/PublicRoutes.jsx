import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { afterSignInPath } from "../lib/localResumes";
import { selectIsAuthenticated } from "../store/userSlice";

/** Login / signup: signed-in users go back to where they came from, or to their dashboard. */
export default function PublicRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const from = useLocation().state?.from;
  return isAuthenticated ? <Navigate to={from || afterSignInPath()} replace /> : <Outlet />;
}
