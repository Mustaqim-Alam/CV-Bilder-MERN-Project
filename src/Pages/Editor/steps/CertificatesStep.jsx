import { TextField } from "../../../Components/ui/Field";
import ItemList from "./ItemList";

export default function CertificatesStep({ value, onChange }) {
  return (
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
  );
}
