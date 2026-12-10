import { Braces, Copy, Download, FileText, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useClickOutside } from "../hooks/useClickOutside";
import { normalizeContent } from "../lib/resume";
import { timeAgo } from "../lib/time";
import { getTemplate } from "../templates";
import ResumeThumbnail from "./resume/ResumeThumbnail";

export default function ResumeCard({ cv, onDownload, onExportJson, onDuplicate, onDelete, busy = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const close = useCallback(() => setMenuOpen(false), []);
  useClickOutside(menuRef, close, menuOpen);

  // The list endpoint may or may not include content; fall back to an icon if it doesn't.
  const content = cv.content && Object.keys(cv.content).length ? normalizeContent(cv.content) : null;
  const editUrl = `/editor/${cv._id}`;

  const run = (action) => () => {
    setMenuOpen(false);
    action();
  };

  return (
    <article className={`group relative rounded-xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md ${busy ? "opacity-60" : ""}`}>
      {/* Thumbnail is decorative; the title link below stretches over the whole card. */}
      <div className="overflow-hidden rounded-t-xl bg-slate-100">
        {content ? (
          <ResumeThumbnail content={content} className="aspect-210/170 transition group-hover:scale-[1.02]" />
        ) : (
          <div className="flex aspect-210/170 items-center justify-center text-slate-300">
            <FileText className="h-12 w-12" />
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 p-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-slate-900">
            <Link to={editUrl} className="after:absolute after:inset-0 after:rounded-xl group-hover:text-brand-700">
              {cv.title || "Untitled Resume"}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {cv.source === "upload" ? "Uploaded file" : getTemplate(content?.settings.template).name}
            {cv.updatedAt && ` · Edited ${timeAgo(cv.updatedAt)}`}
          </p>
        </div>

        <div className="relative z-10" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Resume actions"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div role="menu" className="absolute right-0 bottom-full z-20 mb-1 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              <MenuLink to={editUrl} icon={Pencil}>
                Edit
              </MenuLink>
              <MenuItem icon={Download} onClick={run(onDownload)}>
                Download PDF
              </MenuItem>
              <MenuItem icon={Braces} onClick={run(onExportJson)}>
                Export JSON
              </MenuItem>
              <MenuItem icon={Copy} onClick={run(onDuplicate)}>
                Duplicate
              </MenuItem>
              <MenuItem icon={Trash2} onClick={run(onDelete)} danger>
                Delete
              </MenuItem>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

const itemClass = (danger) =>
  `flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm ${
    danger ? "text-accent-600 hover:bg-accent-50" : "text-slate-700 hover:bg-slate-100"
  }`;

function MenuItem({ icon: Icon, danger, children, ...props }) {
  return (
    <button type="button" role="menuitem" className={itemClass(danger)} {...props}>
      <Icon className="h-4 w-4" /> {children}
    </button>
  );
}

function MenuLink({ icon: Icon, to, children }) {
  return (
    <Link to={to} role="menuitem" className={itemClass(false)}>
      <Icon className="h-4 w-4" /> {children}
    </Link>
  );
}
