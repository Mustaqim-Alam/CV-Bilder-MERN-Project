import { TextAreaField, TextField } from "../../../Components/ui/Field";
import TagInput from "../../../Components/ui/TagInput";
import { appendLine, dateRange } from "../../../lib/resume";
import ItemList from "./ItemList";
import { BulletSuggestions } from "./Suggestions";

export default function ExperienceStep({ value, content, onChange }) {
  return (
    <ItemList
      items={value}
      onChange={onChange}
      newItem={() => ({ role: "", company: "", location: "", startDate: "", endDate: "", current: false, description: "", technologies: [] })}
      addLabel="Add experience"
      emptyText="Add your jobs and internships, most recent first."
      summary={(exp) => ({
        title: [exp.role, exp.company].filter(Boolean).join(" at "),
        subtitle: dateRange(exp.startDate, exp.endDate, exp.current),
      })}
      renderFields={(exp, update) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Job title" value={exp.role} onChange={(v) => update({ role: v })} placeholder="Software Engineer" />
          <TextField label="Company" value={exp.company} onChange={(v) => update({ company: v })} placeholder="Acme Inc." />
          <TextField label="Start date" value={exp.startDate} onChange={(v) => update({ startDate: v })} placeholder="Jan 2023" />
          <div>
            <TextField
              label="End date"
              value={exp.current ? "" : exp.endDate}
              onChange={(v) => update({ endDate: v })}
              placeholder={exp.current ? "Present" : "Dec 2024"}
              disabled={exp.current}
            />
            <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 accent-brand-600"
                checked={Boolean(exp.current)}
                onChange={(e) => update({ current: e.target.checked })}
              />
              I currently work here
            </label>
          </div>
          <TextField
            label="Location"
            value={exp.location}
            onChange={(v) => update({ location: v })}
            placeholder="Remote / Pune, India"
            className="sm:col-span-2"
          />
          <TextAreaField
            label="Achievements"
            value={exp.description}
            onChange={(v) => update({ description: v })}
            rows={5}
            className="sm:col-span-2"
            hint="One per line. Start with an action verb and add a number: “Cut page load time by 40% by…”"
            placeholder={"Built …\nImproved … by …%\nLed …"}
          />
          <BulletSuggestions
            className="sm:col-span-2"
            jobTitle={exp.role || content.basic.title}
            text={exp.description}
            onAdd={(line) => update({ description: appendLine(exp.description, line) })}
          />
          <div className="sm:col-span-2">
            <TagInput
              label="Tools & technologies"
              value={exp.technologies ?? []}
              onChange={(v) => update({ technologies: v })}
              placeholder="React, Node.js… (press Enter)"
            />
          </div>
        </div>
      )}
    />
  );
}
