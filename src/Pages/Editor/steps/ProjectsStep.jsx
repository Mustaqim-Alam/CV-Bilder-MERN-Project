import { TextAreaField, TextField } from "../../../Components/ui/Field";
import TagInput from "../../../Components/ui/TagInput";
import { displayUrl } from "../../../lib/resume";
import ItemList from "./ItemList";

export default function ProjectsStep({ value, onChange }) {
  return (
    <ItemList
      items={value}
      onChange={onChange}
      newItem={() => ({ title: "", link: "", description: "", technologies: [] })}
      addLabel="Add project"
      emptyText="Projects show what you can build. Add 2–3 you're proud of."
      summary={(p) => ({ title: p.title, subtitle: displayUrl(p.link) })}
      renderFields={(p, update) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Project name" value={p.title} onChange={(v) => update({ title: v })} placeholder="CareerMaker" />
          <TextField label="Link" value={p.link} onChange={(v) => update({ link: v })} placeholder="github.com/you/project" />
          <TextAreaField
            label="What it does & your impact"
            value={p.description}
            onChange={(v) => update({ description: v })}
            rows={4}
            className="sm:col-span-2"
            hint="One line per point. Mention scale, users or results where you can."
          />
          <div className="sm:col-span-2">
            <TagInput label="Tech stack" value={p.technologies ?? []} onChange={(v) => update({ technologies: v })} placeholder="React, Express… (press Enter)" />
          </div>
        </div>
      )}
    />
  );
}
