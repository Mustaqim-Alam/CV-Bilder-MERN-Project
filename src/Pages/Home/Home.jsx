import { useSelector } from "react-redux";
import Navbar from "../../Components/Navbar";
import { selectIsAuthenticated } from "../../store/userSlice";
import { FinalCta, Footer } from "./Closing";
import Faq from "./Faq";
import Features from "./Features";
import Hero, { Proof } from "./Hero";
import Steps from "./Steps";
import Templates from "./Templates";
import Tracker from "./Tracker";

const SECTION_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#templates", label: "Templates" },
  { href: "#tracker", label: "Job tracker" },
  { href: "#faq", label: "FAQ" },
];

export default function Home() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const primaryCta = isAuthenticated
    ? { to: "/dashboard", label: "Go to my resumes" }
    : { to: "/build", label: "Build my resume, free" };

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip bg-white text-slate-900">
      {/* Grid and glow behind the navbar and hero */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[64rem] overflow-hidden">
        <div className="absolute inset-0 bg-grid mask-[radial-gradient(ellipse_70%_55%_at_50%_0%,black_30%,transparent_100%)]" />
        <div className="absolute -top-56 left-1/2 h-[36rem] w-6xl -translate-x-1/2 rounded-full bg-linear-to-r from-brand-300/45 via-fuchsia-200/45 to-sky-200/55 blur-3xl" />
      </div>

      <Navbar links={SECTION_LINKS} />

      <main>
        <Hero primaryCta={primaryCta} />
        <Proof />
        <Features />
        <Tracker />
        <Templates isAuthenticated={isAuthenticated} />
        <Steps />
        <Faq startUrl={primaryCta.to} />
        <FinalCta primaryCta={primaryCta} />
      </main>

      <Footer isAuthenticated={isAuthenticated} sectionLinks={SECTION_LINKS} />
    </div>
  );
}
