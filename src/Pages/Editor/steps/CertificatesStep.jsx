import { TextAreaField, TextField } from "../../../Components/ui/Field";
import ItemList from "./ItemList";

export default function CertificatesStep({ value, content, onChange, onUpdate }) {
  return (
    <div className="space-y-8">
      <ItemList
        items={value}
        onChange={onChange}
        newItem={() => ({ name: "", authority: "", year: "", link: "" })}
        addLabel="Add certification"
        emptyText="Add certifications, licences or notable courses."
        summary={(c) => ({ title: c.name, subtitle: [c.authority, c.year].filter(Boolean).join(" · ") })}
        renderFields={(c, update) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Name" value={c.name} onChange={(v) => update({ name: v })} placeholder="AWS Certified Cloud Practitioner" className="sm:col-span-2" />
            <TextField label="Issued by" value={c.authority} onChange={(v) => update({ authority: v })} placeholder="Amazon Web Services" />
            <TextField label="Year" value={c.year} onChange={(v) => update({ year: v })} placeholder="2024" inputMode="numeric" />
            <TextField
              label="Credential URL"
              value={c.link}
              onChange={(v) => update({ link: v })}
              placeholder="https://…"
              hint="Optional. Shown as a “Verify” link."
              className="sm:col-span-2"
            />
          </div>
        )}
      />

      <section className="space-y-3 border-t border-slate-100 pt-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Awards & achievements</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Optional. Scholarships, hackathon wins, employee awards, rankings or publications.
          </p>
        </div>
        <ItemList
          items={content.awards}
          onChange={(next) => onUpdate("awards", next)}
          newItem={() => ({ title: "", issuer: "", year: "", description: "" })}
          addLabel="Add award"
          emptyText="No awards yet. Add one if it shows a result recruiters would care about."
          summary={(a) => ({ title: a.title, subtitle: [a.issuer, a.year].filter(Boolean).join(" · ") })}
          renderFields={(a, update) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Award" value={a.title} onChange={(v) => update({ title: v })} placeholder="Winner, Smart India Hackathon" className="sm:col-span-2" />
              <TextField label="Given by" value={a.issuer} onChange={(v) => update({ issuer: v })} placeholder="Ministry of Education" />
              <TextField label="Year" value={a.year} onChange={(v) => update({ year: v })} placeholder="2024" inputMode="numeric" />
              <TextAreaField
                label="What it was for"
                value={a.description}
                onChange={(v) => update({ description: v })}
                rows={2}
                maxLength={200}
                placeholder="First place among 300 teams for a crop-disease detection app."
                className="sm:col-span-2"
              />
            </div>
          )}
        />
      </section>
    </div>
  );
}
