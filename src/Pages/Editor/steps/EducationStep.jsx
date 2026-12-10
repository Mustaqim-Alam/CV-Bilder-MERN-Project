import { TextField } from "../../../Components/ui/Field";
import { dateRange } from "../../../lib/resume";
import ItemList from "./ItemList";

export default function EducationStep({ value, onChange }) {
  return (
    <ItemList
      items={value}
      onChange={onChange}
      newItem={() => ({ degree: "", institution: "", startYear: "", endYear: "", percentage: "" })}
      addLabel="Add education"
      emptyText="Add your degrees, diplomas or schooling."
      summary={(edu) => ({
        title: edu.degree || edu.institution,
        subtitle: [edu.degree && edu.institution, dateRange(edu.startYear, edu.endYear)].filter(Boolean).join(" · "),
      })}
      renderFields={(edu, update) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Degree" value={edu.degree} onChange={(v) => update({ degree: v })} placeholder="B.Tech, Computer Science" />
          <TextField label="School / university" value={edu.institution} onChange={(v) => update({ institution: v })} placeholder="ABC Institute of Technology" />
          <TextField label="Start year" value={edu.startYear} onChange={(v) => update({ startYear: v })} placeholder="2020" inputMode="numeric" />
          <TextField label="End year (or expected)" value={edu.endYear} onChange={(v) => update({ endYear: v })} placeholder="2024" inputMode="numeric" />
          <TextField
            label="Grade"
            value={edu.percentage}
            onChange={(v) => update({ percentage: v })}
            placeholder="8.5 CGPA / 85%"
            hint="Optional — include it if it's strong."
            className="sm:col-span-2"
          />
        </div>
      )}
    />
  );
}
