import { Sparkles, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import Drawer from "../../Components/ui/Drawer";
import { Field, TextAreaField, TextField } from "../../Components/ui/Field";
import { buttonClass, inputClass, labelClass } from "../../Components/ui/styles";
import { REJECTION_REASONS, STAGES, stageLabel } from "../../lib/jobs";
import { formatDay } from "../../lib/time";

/** Add or edit one job. `job` is null when closed, and has no `id` when it's new. */
export default function JobDrawer({ job, resumes, resumesPath, tailoring, onSave, onDelete, onTailor, onClose }) {
  return (
    <Drawer
      open={Boolean(job)}
      title={job?.id ? "Edit job" : "Add a job"}
      description={job?.id ? job.company : "Only the company is needed. Add the rest when you have it."}
      onClose={onClose}
    >
      {job && (
        <JobForm
          key={job.id || "new"}
          job={job}
          resumes={resumes}
          resumesPath={resumesPath}
          tailoring={tailoring}
          onSave={onSave}
          onDelete={onDelete}
          onTailor={onTailor}
          onClose={onClose}
        />
      )}
    </Drawer>
  );
}

function JobForm({ job, resumes, resumesPath, tailoring, onSave, onDelete, onTailor, onClose }) {
  const [form, setForm] = useState(job);
  const reasonsId = useId();
  const [error, setError] = useState("");
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const valid = () => {
    const ok = Boolean(form.company?.trim());
    setError(ok ? "" : "Add the company name.");
    return ok;
  };

  // The resume it was sent with stays listed even if it has since been deleted or renamed.
  const options = resumes.map((cv) => ({ id: cv._id, title: cv.title || "Untitled Resume" }));
  if (form.resumeId && !options.some((option) => option.id === form.resumeId)) {
    options.unshift({ id: form.resumeId, title: form.resumeTitle || "Resume" });
  }
  const pickResume = (id) => {
    const picked = options.find((option) => option.id === id);
    setForm((prev) => ({ ...prev, resumeId: picked?.id ?? "", resumeTitle: picked?.title ?? "" }));
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (valid()) onSave(form);
      }}
      className="space-y-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Company" value={form.company} onChange={set("company")} error={error} autoFocus placeholder="Acme" />
        <TextField label="Role" value={form.role} onChange={set("role")} placeholder="Frontend Developer" />
        <Field label="Stage">
          {(id) => (
            <select id={id} value={form.status} onChange={(e) => set("status")(e.target.value)} className={inputClass}>
              {STAGES.map((stage) => (
                <option key={stage.key} value={stage.key}>
                  {stage.label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <TextField label="Job posting link" value={form.url} onChange={set("url")} inputMode="url" placeholder="acme.com/careers/123" />
        {form.status === "rejected" && (
          <TextField
            className="sm:col-span-2"
            label="Reason for rejection"
            value={form.rejectionReason}
            onChange={set("rejectionReason")}
            list={reasonsId}
            placeholder="Pick one or write your own"
            hint="What they told you, or your best guess. Patterns show what to work on next."
          />
        )}
        <datalist id={reasonsId}>
          {REJECTION_REASONS.map((reason) => (
            <option key={reason} value={reason} />
          ))}
        </datalist>
        <TextField label="Location" value={form.location} onChange={set("location")} placeholder="Remote, Bengaluru…" />
        <TextField label="Salary" value={form.salary} onChange={set("salary")} placeholder="₹12–15 LPA" />
        <TextField label="Applied on" type="date" value={form.appliedOn} onChange={set("appliedOn")} hint="Filled in when you move it to Applied." />
        <TextField label="Follow up on" type="date" value={form.followUpOn} onChange={set("followUpOn")} hint="The card reminds you on the day." />
      </div>

      <div className="space-y-3">
        <Field label="Resume sent">
          {(id) => (
            <select id={id} value={form.resumeId || ""} onChange={(e) => pickResume(e.target.value)} className={inputClass}>
              <option value="">None yet</option>
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.title}
                </option>
              ))}
            </select>
          )}
        </Field>
        {options.length === 0 ? (
          <p className="text-xs text-slate-500">
            No resumes yet.{" "}
            <Link to={resumesPath} className="font-medium text-brand-600 hover:text-brand-500">
              Make one
            </Link>{" "}
            and link it here.
          </p>
        ) : (
          <div className="rounded-2xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
            <p className="text-sm font-semibold text-slate-950">Tailor a resume for this job</p>
            <p className="mt-1 text-xs text-slate-600">
              Copies the resume above, names the copy after this job and opens it with the job description in Job match, so
              you can see which keywords to add.
            </p>
            <button
              type="button"
              disabled={!form.resumeId || tailoring}
              onClick={() => valid() && onTailor(form)}
              className={buttonClass({ variant: "secondary", size: "sm", className: "mt-3" })}
            >
              <Sparkles className="size-3.5 text-brand-600" /> {tailoring ? "Making a copy…" : "Make a tailored copy"}
            </button>
          </div>
        )}
      </div>

      <TextAreaField
        label="Job description"
        value={form.description}
        onChange={set("description")}
        rows={5}
        placeholder="Paste the posting here…"
        hint="Used for the tailored copy's keyword match."
      />
      <TextField label="Contact" value={form.contact} onChange={set("contact")} placeholder="Priya Shah, recruiter, priya@acme.com" />
      <TextAreaField label="Notes" value={form.notes} onChange={set("notes")} rows={4} placeholder="Who you spoke to, questions they asked…" />

      {job.history?.length > 0 && (
        <section>
          <h3 className={labelClass}>History</h3>
          <ol className="space-y-1.5 text-sm text-slate-600">
            {job.history.map((step) => (
              <li key={`${step.status}-${step.at}`} className="flex justify-between gap-4">
                <span>{stageLabel(step.status)}</span>
                <time dateTime={step.at} className="text-slate-400">
                  {formatDay(step.at)}
                </time>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="sticky bottom-0 -mx-6 -mb-5 flex items-center gap-3 border-t border-slate-200/80 bg-white/95 px-6 py-4 backdrop-blur">
        {job.id && (
          <button type="button" onClick={onDelete} className={buttonClass({ variant: "ghost", className: "text-danger-600 hover:bg-danger-50 hover:text-danger-700" })}>
            <Trash2 className="size-4" /> Delete
          </button>
        )}
        <button type="button" onClick={onClose} className={buttonClass({ variant: "secondary", className: "ml-auto" })}>
          Cancel
        </button>
        <button type="submit" className={buttonClass()}>
          {job.id ? "Save changes" : "Add job"}
        </button>
      </div>
    </form>
  );
}
