import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import { buttonClass } from "../Components/ui/styles";

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-[radial-gradient(ellipse_60%_50%_at_50%_45%,black,transparent)]"
      />
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <p className="font-display text-8xl leading-none text-brand-600 italic sm:text-9xl">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">Page not found</h1>
        <p className="mt-3 text-slate-500">The page you're looking for doesn't exist or has moved.</p>
        <Link to="/" className={buttonClass({ className: "mt-8" })}>
          <ArrowLeft className="size-4" /> Back to home
        </Link>
      </main>
    </div>
  );
}
