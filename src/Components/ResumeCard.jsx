import { Braces, Copy, Download, FileText, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { useDropdown } from "../hooks/useDropdown";
import { normalizeContent } from "../lib/resume";
import { timeAgo } from "../lib/time";
import { getTemplate } from "../templates";
import ResumeThumbnail from "./resume/ResumeThumbnail";
import { MenuDivider, MenuItem, MenuLink, MenuPanel } from "./ui/Menu";

export default function ResumeCard({ cv, onDownload, onExportJson, onDuplicate, onDelete, busy = false }) {
  const menuRef = useRef(null);
  const menu = useDropdown(menuRef);

  // The list endpoint may or may not include content; fall back to an icon if it doesn't.
  const content = cv.content && Object.keys(cv.content).length ? normalizeContent(cv.content) : null;
  const editUrl = `/editor/${cv._id}`;

  const run = (action) => () => {
    menu.close();
    action();
  };

  return (
    <article
      className={`group relative rounded-3xl border border-slate-200/80 bg-white p-2 shadow-xs transition duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/5 ${
        busy ? "opacity-60" : ""
      }`}
    >
      {/* Thumbnail is decorative; the title link below stretches over the whole card. */}
      <div className="overflow-hidden rounded-2xl bg-linear-to-b from-slate-100 to-slate-50 px-6 pt-6">
        {content ? (
          <ResumeThumbnail
            content={content}
            className="aspect-210/150 rounded-t-md shadow-md ring-1 ring-slate-900/5 transition duration-500 group-hover:-translate-y-1"
          />
        ) : (
          <div className="flex aspect-210/150 items-center justify-center text-slate-300">
            <FileText className="size-12" />
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 px-2.5 pt-3.5 pb-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-slate-950">
            <Link to={editUrl} className="after:absolute after:inset-0 after:rounded-3xl group-hover:text-brand-700">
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
            onClick={menu.toggle}
            aria-haspopup="menu"
            aria-expanded={menu.open}
            aria-label="Resume actions"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <MoreHorizontal className="size-4" />
          </button>
          {menu.open && (
            <MenuPanel className="right-0 bottom-full mb-2 w-48">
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
              <MenuDivider />
              <MenuItem icon={Trash2} onClick={run(onDelete)} danger>
                Delete
              </MenuItem>
            </MenuPanel>
          )}
        </div>
      </div>
    </article>
  );
}
