import { Link } from "react-router-dom";
import logo from "../../assets/CV.png";

export default function Logo({ to = "/", className = "" }) {
  return (
    <Link
      to={to}
      className={`flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500 ${className}`}
    >
      <img src={logo} alt="" className="size-8 rounded-[10px] shadow-sm ring-1 ring-slate-900/10" width="32" height="32" />
      <span className="text-[17px] font-semibold tracking-tight text-slate-950">
        Career<span className="font-display text-[1.2em] font-normal tracking-normal text-brand-600 italic">Maker</span>
      </span>
    </Link>
  );
}
