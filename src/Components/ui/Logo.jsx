import { Link } from "react-router-dom";
import logo from "../../assets/CV.png";

export default function Logo({ to = "/", className = "" }) {
  return (
    <Link to={to} className={`flex items-center gap-2.5 ${className}`}>
      <img src={logo} alt="" className="h-9 w-9 rounded-lg" width="36" height="36" />
      <span className="text-lg font-bold tracking-tight text-slate-900">
        Career<span className="text-accent-500">Maker</span>
      </span>
    </Link>
  );
}
