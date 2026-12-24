import { ArrowRight, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../../Components/ui/Logo";
import { buttonClass } from "../../Components/ui/styles";
import { Serif } from "./parts";

export function FinalCta({ primaryCta }) {
  return (
    <section className="px-4 pb-24 sm:px-6 sm:pb-32">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-linear-to-br from-brand-600 via-brand-700 to-fuchsia-700 px-6 py-16 text-center shadow-2xl shadow-brand-900/25 sm:px-16 sm:py-24">
        <div aria-hidden className="absolute inset-0 -z-10 bg-grid [--grid-line:rgb(255_255_255/0.08)] mask-[radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div aria-hidden className="absolute -top-32 left-1/2 -z-10 h-64 w-2xl -translate-x-1/2 rounded-full bg-white/20 blur-3xl" />
        <h2 className="mx-auto max-w-3xl text-4xl font-semibold tracking-[-0.03em] text-balance text-white sm:text-6xl">
          Your next job starts with a <Serif className="text-brand-100">better resume</Serif>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-brand-100">
          Write it, design it, download it and track where you sent it. Free, and no sign-up to start.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to={primaryCta.to} className={buttonClass({ variant: "secondary", size: "lg", className: "border-0" })}>
            {primaryCta.label} <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/jobs"
            className={buttonClass({ variant: "ghost", size: "lg", className: "bg-white/10 text-white! ring-1 ring-white/25 hover:bg-white/20!" })}
          >
            <Briefcase className="size-4" /> Track applications
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Footer({ isAuthenticated, sectionLinks }) {
  const account = isAuthenticated
    ? [
        { to: "/dashboard", label: "My resumes" },
        { to: "/jobs", label: "Job tracker" },
      ]
    : [
        { to: "/build", label: "Build a resume" },
        { to: "/jobs", label: "Job tracker" },
        { to: "/login", label: "Sign in" },
        { to: "/signup", label: "Create account" },
      ];
  const linkClass = "text-slate-600 transition hover:text-slate-950";

  return (
    <footer className="border-t border-slate-200/70 bg-slate-50/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-14 sm:flex-row sm:justify-between sm:px-6">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-slate-500">
            A free resume builder with a live A4 preview, ATS-friendly PDFs and a tracker for every application.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-10 text-sm">
          <div>
            <p className="font-semibold text-slate-950">Product</p>
            <ul className="mt-4 space-y-3">
              {sectionLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-950">Get started</p>
            <ul className="mt-4 space-y-3">
              {account.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
      <div className="border-t border-slate-200/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Inkfolio</p>
          <p>Built with React, Node.js and MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
