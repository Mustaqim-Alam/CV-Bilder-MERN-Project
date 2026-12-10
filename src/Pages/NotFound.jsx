import { Link } from "react-router-dom";
import Logo from "../Components/ui/Logo";
import { buttonClass } from "../Components/ui/styles";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <div>
        <p className="text-sm font-semibold text-brand-600">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Page not found</h1>
        <p className="mt-2 text-slate-500">The page you're looking for doesn't exist or has moved.</p>
      </div>
      <Link to="/" className={buttonClass()}>
        Back to home
      </Link>
    </div>
  );
}
