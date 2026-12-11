import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { listOps } from "./listOps";

/**
 * Generic editor for a list section (experience, education, ...).
 * `summary(item)` gives the collapsed card's title/subtitle; `renderFields(item, update)` the form.
 */
export default function ItemList({ items, onChange, newItem, addLabel, emptyText, summary, renderFields }) {
  const ops = listOps(items, onChange);
  // Newly added cards open automatically; existing ones start collapsed to keep the form short.
  const [openIds, setOpenIds] = useState(() => new Set(items.length === 1 ? [items[0].id] : []));

  const toggle = (id) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const add = () => {
    const id = ops.add(newItem());
    setOpenIds((prev) => new Set(prev).add(id));
  };

  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-7 text-center text-sm text-slate-500">
          {emptyText}
        </p>
      )}

      {items.map((item, index) => {
        const { title, subtitle } = summary(item);
        const open = openIds.has(item.id);
        return (
          <div
            key={item.id}
            className={`rounded-2xl border bg-white shadow-xs transition ${
              open ? "border-slate-300 shadow-md shadow-slate-900/5" : "border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-2 py-3 pr-3 pl-4">
              <button
                type="button"
                onClick={() => toggle(item.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
                aria-expanded={open}
              >
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "" : "-rotate-90"}`} />
                <span className="min-w-0">
                  <span className={`block truncate text-sm font-semibold ${title ? "text-slate-950" : "text-slate-400"}`}>
                    {title || "(Not specified)"}
                  </span>
                  {subtitle && <span className="block truncate text-xs text-slate-500">{subtitle}</span>}
                </span>
              </button>
              <div className="flex shrink-0 items-center text-slate-400">
                <IconButton label="Move up" disabled={index === 0} onClick={() => ops.move(item.id, -1)}>
                  <ArrowUp className="h-4 w-4" />
                </IconButton>
                <IconButton label="Move down" disabled={index === items.length - 1} onClick={() => ops.move(item.id, 1)}>
                  <ArrowDown className="h-4 w-4" />
                </IconButton>
                <IconButton label="Delete" danger onClick={() => ops.remove(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </div>
            </div>
            {open && (
              <div className="border-t border-slate-100 px-4 pt-4 pb-5">
                {renderFields(item, (patch) => ops.update(item.id, patch))}
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={add}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 py-3.5 text-sm font-medium text-slate-600 transition hover:border-brand-400 hover:bg-brand-50/60 hover:text-brand-700"
      >
        <Plus className="h-4 w-4" />
        {addLabel}
      </button>
    </div>
  );
}

function IconButton({ label, danger, children, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`rounded-full p-1.5 transition disabled:pointer-events-none disabled:opacity-30 ${
        danger ? "hover:bg-danger-50 hover:text-danger-600" : "hover:bg-slate-100 hover:text-slate-700"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
