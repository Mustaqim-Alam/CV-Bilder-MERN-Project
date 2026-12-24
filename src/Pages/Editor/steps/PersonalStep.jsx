import { TextAreaField, TextField } from "../../../Components/ui/Field";
import { SummarySuggestions } from "./Suggestions";

export default function PersonalStep({ value, onChange }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  const setSocial = (key) => (v) => onChange({ ...value, socials: { ...value.socials, [key]: v } });

  return (
    <div className="space-y-8">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-semibold text-slate-900">Contact details</legend>
        <TextField label="Full name" value={value.name} onChange={set("name")} placeholder="Alex Morgan" autoComplete="name" />
        <TextField
          label="Headline"
          value={value.title}
          onChange={set("title")}
          placeholder="Full-Stack Developer"
          hint="The role you're targeting."
        />
        <TextField label="Email" type="email" value={value.email} onChange={set("email")} placeholder="alex@example.com" autoComplete="email" />
        <TextField label="Phone" type="tel" value={value.phone} onChange={set("phone")} placeholder="+91 98765 43210" autoComplete="tel" />
        <TextField label="Location" value={value.city} onChange={set("city")} placeholder="Bengaluru, India" className="sm:col-span-2" />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-semibold text-slate-900">Links</legend>
        <TextField label="LinkedIn" value={value.socials?.linkedin} onChange={setSocial("linkedin")} placeholder="linkedin.com/in/username" />
        <TextField label="GitHub" value={value.socials?.github} onChange={setSocial("github")} placeholder="github.com/username" />
        <TextField
          label="Portfolio / website"
          value={value.socials?.portfolio}
          onChange={setSocial("portfolio")}
          placeholder="yourname.dev"
          className="sm:col-span-2"
        />
      </fieldset>

      <div className="space-y-3">
        <TextAreaField
          label="Professional summary"
          value={value.summary}
          onChange={set("summary")}
          rows={5}
          maxLength={700}
          hint="2–4 sentences: who you are, your strongest skills, and the impact you've had."
          placeholder="Full-stack developer with 3 years of experience building React and Node.js apps…"
        />
        <SummarySuggestions headline={value.title} summary={value.summary} onUse={set("summary")} />
      </div>
    </div>
  );
}
