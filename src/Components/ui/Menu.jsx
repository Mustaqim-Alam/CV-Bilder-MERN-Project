import { Link } from "react-router-dom";

// Dropdown menu pieces shared by the account menu and the resume cards.

const itemClass = (danger) =>
  `flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
    danger ? "text-danger-600 hover:bg-danger-50" : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
  }`;

/** The floating panel. Position it with `className`, e.g. "right-0 top-full mt-2 w-56". */
export function MenuPanel({ className = "", children }) {
  return (
    <div
      role="menu"
      className={`absolute z-30 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl shadow-slate-900/10 motion-safe:animate-pop ${className}`}
    >
      {children}
    </div>
  );
}

export function MenuItem({ icon: Icon, danger = false, children, ...props }) {
  return (
    <button type="button" role="menuitem" className={itemClass(danger)} {...props}>
      <Icon className="size-4" /> {children}
    </button>
  );
}

export function MenuLink({ icon: Icon, children, ...props }) {
  return (
    <Link role="menuitem" className={itemClass(false)} {...props}>
      <Icon className="size-4" /> {children}
    </Link>
  );
}

export function MenuDivider() {
  return <div role="separator" className="my-1.5 h-px bg-slate-100" />;
}
