import { Check, Plus } from "lucide-react";
import { useDeferredValue, useMemo } from "react";
import { TextAreaField } from "../../../Components/ui/Field";
import ScoreRing from "../../../Components/ui/ScoreRing";
import { analyzeJobMatch } from "../../../lib/keywords";
import { scoreTone } from "../../../lib/score";

export default function JobMatchPanel({ content, onJobDescriptionChange, onAddSkills }) {
  const jobDescription = content.target.jobDescription;
  // Keep typing smooth on long descriptions: analyse a lower-priority copy of the content.
  const deferred = useDeferredValue(content);
  const result = useMemo(() => analyzeJobMatch(deferred.target.jobDescription, deferred), [deferred]);

  const missingSkills = result?.skills.filter((s) => !s.found).map((s) => s.name) ?? [];

  return (
    <div className="space-y-6">
      <TextAreaField
        label="Job description"
        value={jobDescription}
        onChange={onJobDescriptionChange}
        rows={8}
        placeholder="Paste the full job posting here…"
        hint="Saved with this resume. Nothing is sent to a third party: matching runs in your browser."
      />

      {!result ? (
        <p className="rounded-2xl bg-brand-50/70 px-4 py-7 text-center text-sm text-slate-600 ring-1 ring-brand-100">
          Paste a job description to see which keywords your resume is missing.
        </p>
      ) : result.skills.length + result.otherTerms.length === 0 ? (
        <p className="rounded-2xl bg-brand-50/70 px-4 py-7 text-center text-sm text-slate-600 ring-1 ring-brand-100">
          We couldn't find recognisable skills in that text. Try pasting the full posting, including requirements.
        </p>
      ) : (
        <>
          <div className="flex items-center gap-5 rounded-3xl border border-slate-200/80 bg-linear-to-br from-white to-slate-50 p-5 shadow-xs">
            <ScoreRing score={result.score} label="Keyword match" />
            <div>
              <p className="text-lg font-semibold" style={{ color: scoreTone(result.score).text }}>
                {result.score}% keyword match
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Many ATS filters rank applicants by keyword overlap. Aim for 70%+, but only claim skills you really have.
              </p>
            </div>
          </div>

          {result.skills.length > 0 && (
            <section>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900">Skills in this posting</h3>
                {missingSkills.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onAddSkills(missingSkills)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-500"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add all missing to Skills
                  </button>
                )}
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {result.skills.map((skill) => (
                  <li key={skill.name}>
                    {skill.found ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-xs font-medium text-white">
                        <Check className="h-3.5 w-3.5" /> {skill.name}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddSkills([skill.name])}
                        title="Add to Skills"
                        className="inline-flex items-center gap-1 rounded-full border border-dashed border-danger-500 px-2.5 py-1 text-xs font-medium text-danger-600 hover:bg-danger-50"
                      >
                        <Plus className="h-3.5 w-3.5" /> {skill.name}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.otherTerms.length > 0 && (
            <section>
              <h3 className="text-sm font-semibold text-slate-900">Other terms the posting repeats</h3>
              <p className="mt-1 text-xs text-slate-500">Work these into your summary or bullets where they're true for you.</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {result.otherTerms.map((term) => (
                  <li
                    key={term.name}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                      term.found ? "bg-brand-50 text-brand-700 ring-1 ring-brand-100" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {term.found && <Check className="h-3.5 w-3.5" />} {term.name}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
