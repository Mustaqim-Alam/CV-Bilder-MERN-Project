import { ArrowRight, Briefcase, ChevronDown, House, LayoutGrid, LogOut, Menu, X } from "lucide-react";
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useMatch, useNavigate } from "react-router-dom";
import { useDropdown } from "../hooks/useDropdown";
import { useScrolled } from "../hooks/useScrolled";
import { selectIsAuthenticated, selectUser, signOut } from "../store/userSlice";
import Logo from "./ui/Logo";
import { MenuDivider, MenuItem, MenuLink, MenuPanel } from "./ui/Menu";
import { buttonClass } from "./ui/styles";

const navItemClass =
  "text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-950 aria-[current=page]:bg-slate-900/5 aria-[current=page]:text-slate-950";

/**
 * Floating "glass" navbar. It tightens and gains a shadow once the page scrolls.
 * `links`: { label, href } for anchors on the page, or { label, to } for app routes.
 */
export default function Navbar({ links = [] }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const onDashboard = Boolean(useMatch("/dashboard"));
  const onBuild = Boolean(useMatch("/build"));
  const scrolled = useScrolled();
  const headerRef = useRef(null);
  const mobileMenu = useDropdown(headerRef);

  return (
    <header ref={headerRef} className="pointer-events-none sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <nav
        aria-label="Main"
        className={`pointer-events-auto mx-auto flex h-14 items-center gap-2 rounded-full border pr-2 pl-4 backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? "max-w-4xl border-slate-200/80 bg-white/80 shadow-lg shadow-slate-900/5"
            : "max-w-6xl border-slate-200/60 bg-white/60 shadow-xs"
        }`}
      >
        <div className="flex flex-1">
          <Logo to={isAuthenticated ? "/dashboard" : "/"} />
        </div>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.label}>
              <NavItem link={link} className="rounded-full px-3.5 py-1.5 text-sm font-medium" />
            </li>
          ))}
        </ul>

        <div className="flex flex-1 items-center justify-end gap-1.5">
          {isAuthenticated ? (
            <>
              {!onDashboard && (
                <Link to="/dashboard" className={buttonClass({ size: "sm", className: "max-sm:hidden" })}>
                  Dashboard
                </Link>
              )}
              <AccountMenu />
            </>
          ) : (
            <>
              <Link to="/login" className={buttonClass({ variant: "ghost", size: "sm", className: "max-sm:hidden" })}>
                Sign in
              </Link>
              <Link to={onBuild ? "/signup" : "/build"} className={buttonClass({ size: "sm" })}>
                {onBuild ? "Sign up free" : "Get started"} <ArrowRight className="size-3.5" />
              </Link>
            </>
          )}
          {links.length > 0 && (
            <button
              type="button"
              onClick={mobileMenu.toggle}
              aria-expanded={mobileMenu.open}
              aria-controls="mobile-menu"
              aria-label={mobileMenu.open ? "Close menu" : "Open menu"}
              className={buttonClass({ variant: "ghost", size: "icon", className: "md:hidden" })}
            >
              {mobileMenu.open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          )}
        </div>
      </nav>

      {mobileMenu.open && (
        <div
          id="mobile-menu"
          className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-3xl border border-slate-200/80 bg-white/95 p-2 shadow-xl shadow-slate-900/10 backdrop-blur-xl motion-safe:animate-pop md:hidden"
        >
          <ul>
            {links.map((link) => (
              <li key={link.label}>
                <NavItem link={link} onClick={mobileMenu.close} className="block rounded-2xl px-4 py-3 font-medium" />
              </li>
            ))}
          </ul>
          {!(isAuthenticated && onDashboard) && (
            <div className="mt-2 border-t border-slate-100 p-2 pt-4">
              {isAuthenticated ? (
                <Link to="/dashboard" className={buttonClass({ className: "w-full" })}>
                  Dashboard
                </Link>
              ) : (
                <Link to="/login" className={buttonClass({ variant: "secondary", className: "w-full" })}>
                  Sign in
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}

function NavItem({ link, className, onClick }) {
  const classes = `${navItemClass} ${className}`;
  return link.to ? (
    <NavLink to={link.to} end onClick={onClick} className={classes}>
      {link.label}
    </NavLink>
  ) : (
    <a href={link.href} onClick={onClick} className={classes}>
      {link.label}
    </a>
  );
}

function AccountMenu() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const menuRef = useRef(null);
  const menu = useDropdown(menuRef);
  const name = user?.username || user?.name || "there";

  const logout = () => {
    dispatch(signOut());
    navigate("/login", { replace: true });
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={menu.toggle}
        aria-haspopup="menu"
        aria-expanded={menu.open}
        aria-label={`Account menu for ${name}`}
        className="flex items-center gap-1 rounded-full p-1 pr-1.5 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700"
      >
        <Avatar name={name} />
        <ChevronDown className={`size-4 transition-transform ${menu.open ? "rotate-180" : ""}`} />
      </button>
      {menu.open && (
        <MenuPanel className="top-full right-0 mt-3 w-64">
          <div className="flex items-center gap-3 px-2.5 py-2">
            <Avatar name={name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-950">{name}</p>
              {user?.email && <p className="truncate text-xs text-slate-500">{user.email}</p>}
            </div>
          </div>
          <MenuDivider />
          <MenuLink to="/dashboard" icon={LayoutGrid} onClick={menu.close}>
            My resumes
          </MenuLink>
          <MenuLink to="/jobs" icon={Briefcase} onClick={menu.close}>
            Job tracker
          </MenuLink>
          <MenuLink to="/" icon={House} onClick={menu.close}>
            Home
          </MenuLink>
          <MenuDivider />
          <MenuItem icon={LogOut} onClick={logout}>
            Log out
          </MenuItem>
        </MenuPanel>
      )}
    </div>
  );
}

function Avatar({ name }) {
  return (
    <span
      aria-hidden
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-500 to-fuchsia-500 text-sm font-semibold text-white shadow-sm ring-2 ring-white"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
