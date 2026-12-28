import { Check, ChevronDown, Lightbulb, Plus } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { ACTION_VERBS, ROLES, guessRole } from "../../../lib/phrases";
import { toBullets } from "../../../lib/resume";

/** Example text with its [placeholders] highlighted. */
function Highlighted({ text }) {
  return text.split(/(\[[^\]]+\])/).map((part, i) =>
    part.startsWith("[") ? (
      <mark key={i} className="rounded bg-amber-100 px-0.5 text-amber-900">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

/** A collapsible panel with a role picker; the role is guessed from the job title until the user picks one. */
function IdeasPanel({ title, jobTitle, children }) {
  const [open, setOpen] = useState(false);
  const [roleKey, setRoleKey] = useState(null);
  const role = ROLES.find((r) => r.key === roleKey) ?? guessRole(jobTitle);
  const selectId = useId();

  return (
    <div className="rounded-2xl border border-brand-100 bg-brand-50/40">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 rounded-2xl px-4 py-2.5 text-left text-sm font-medium text-brand-700 transition hover:bg-brand-50"
      >
        <Lightbulb className="size-4" />
        <span className="flex-1">{title}</span>
        <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-3 border-t border-brand-100 px-4 pt-3 pb-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <label htmlFor={selectId}>Examples for</label>
            <select
              id={selectId}
              value={role.key}
              onChange={(e) => setRoleKey(e.target.value)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-800 focus:border-brand-500 focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          {children(role)}
          <p className="text-xs text-slate-500">
            Replace the <mark className="rounded bg-amber-100 px-0.5 text-amber-900">[highlighted]</mark> parts with your
            own details. Real numbers make the biggest difference.
          </p>
        </div>
      )}
    </div>
  );
}

/** Example achievement bullets; clicking one adds it to the description. */
export function BulletSuggestions({ jobTitle, text, onAdd, className = "" }) {
  const used = new Set(toBullets(text));
  return (
    <div className={className}>
      <IdeasPanel title="Need ideas? See example bullet points" jobTitle={jobTitle}>
        {(role) => (
          <>
            <ul className="space-y-1.5">
              {role.bullets.map((bullet) => {
                const added = used.has(bullet);
                return (
                  <li key={bullet}>
                    <button
                      type="button"
                      onClick={() => onAdd(bullet)}
                      disabled={added}
                      className="flex w-full items-start gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-left text-sm text-slate-700 shadow-xs transition hover:border-brand-300 hover:bg-brand-50/50 disabled:opacity-60"
                    >
                      {added ? (
                        <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-label="Added" />
                      ) : (
                        <Plus className="mt-0.5 size-4 shrink-0 text-brand-600" aria-label="Add" />
                      )}
                      <span>
                        <Highlighted text={bullet} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-slate-500">
              Start each bullet with a strong verb: {ACTION_VERBS.join(", ")}.
            </p>
          </>
        )}
      </IdeasPanel>
    </div>
  );
}

/** An example summary for the role; using it replaces the current summary (Ctrl+Z undoes it). */
export function SummarySuggestions({ headline, summary, onUse }) {
  return (
    <IdeasPanel title="Need ideas? See an example summary" jobTitle={headline}>
      {(role) => (
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs">
          <p className="text-sm leading-relaxed text-slate-700">
            <Highlighted text={role.summary} />
          </p>
          <button
            type="button"
            onClick={() => {
              const replacing = Boolean(summary?.trim());
              onUse(role.summary);
              if (replacing) toast.success("Summary replaced. Press Ctrl+Z to undo.");
            }}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            <Plus className="size-3.5" />
            {summary?.trim() ? "Replace my summary with this" : "Use this example"}
          </button>
        </div>
      )}
    </IdeasPanel>
  );
}
