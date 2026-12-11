import { Plus, X } from "lucide-react";
import { useState } from "react";
import { buttonClass, inputClass, labelClass } from "../../../Components/ui/styles";
import { SKILL_LEVELS, snapSkillLevel, uid } from "../../../lib/resume";
import { listOps } from "./listOps";

export default function SkillsStep({ value, onChange }) {
  const ops = listOps(value, onChange);
  const [draft, setDraft] = useState("");

  const addFromDraft = () => {
    const names = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((name) => !value.some((s) => s.name?.toLowerCase() === name.toLowerCase()));
    if (names.length) onChange([...value, ...names.map((name) => ({ id: uid(), name, level: "" }))]);
    setDraft("");
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="skill-draft" className={labelClass}>
          Add skills
        </label>
        <div className="flex gap-2">
          <input
            id="skill-draft"
            className={inputClass}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addFromDraft();
              }
            }}
            placeholder="React, Node.js, SQL… (comma-separated)"
          />
          <button
            type="button"
            onClick={addFromDraft}
            disabled={!draft.trim()}
            className={buttonClass({ className: "shrink-0" })}
          >
            <Plus className="size-4" /> Add
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Tip: copy the exact skill names from the job description — ATS filters match on keywords.
        </p>
      </div>

      {value.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-7 text-center text-sm text-slate-500">
          No skills yet. Aim for 6–12 relevant skills.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          {value.map((skill) => (
            <li key={skill.id} className="flex items-center gap-2 px-3 py-2">
              <input
                aria-label="Skill name"
                className="min-w-0 flex-1 rounded-lg border-0 bg-transparent px-2 py-1 text-sm font-medium text-slate-900 focus:bg-slate-50 focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
                value={skill.name ?? ""}
                onChange={(e) => ops.update(skill.id, { name: e.target.value })}
              />
              <select
                aria-label={`Level for ${skill.name || "skill"}`}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 focus:border-brand-500 focus:outline-none"
                value={snapSkillLevel(skill.level)}
                onChange={(e) => ops.update(skill.id, { level: e.target.value ? Number(e.target.value) : "" })}
              >
                {SKILL_LEVELS.map((level) => (
                  <option key={level.label} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => ops.remove(skill.id)}
                className="rounded-full p-1.5 text-slate-400 transition hover:bg-danger-50 hover:text-danger-600"
                aria-label={`Remove ${skill.name || "skill"}`}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-slate-500">Levels are shown in the Modern template only.</p>
    </div>
  );
}
