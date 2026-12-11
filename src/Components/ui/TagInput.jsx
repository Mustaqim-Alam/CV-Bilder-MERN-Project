import { X } from "lucide-react";
import { useId, useState } from "react";
import { inputClass, labelClass } from "./styles";

/**
 * Chips input: type and press Enter or comma to add; Backspace on empty input removes the last chip.
 * Each instance owns its draft text, so two cards never share what is being typed.
 */
export default function TagInput({ label, value = [], onChange, placeholder = "Type and press Enter" }) {
  const id = useId();
  const [draft, setDraft] = useState("");

  const add = (raw) => {
    const items = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((item) => !value.some((v) => v.toLowerCase() === item.toLowerCase()));
    if (items.length) onChange([...value, ...new Set(items)]);
    setDraft("");
  };

  const onKeyDown = (event) => {
    if ((event.key === "Enter" || event.key === ",") && draft.trim()) {
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div>
      {label && (
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
      )}
      <div className={`${inputClass} flex flex-wrap items-center gap-1.5 py-1.5`}>
        {value.map((tag, i) => (
          <span
            key={`${tag}-${i}`}
            className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pr-1 pl-2.5 text-xs font-medium text-brand-700 ring-1 ring-brand-100"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              className="rounded-full p-0.5 hover:bg-brand-100"
              aria-label={`Remove ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          className="min-w-32 flex-1 border-0 bg-transparent p-0.5 text-sm outline-none placeholder:text-slate-400"
          value={draft}
          placeholder={value.length ? "" : placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => draft.trim() && add(draft)}
        />
      </div>
    </div>
  );
}
