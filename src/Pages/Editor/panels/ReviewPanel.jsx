import { ArrowRight, CircleAlert, Lightbulb, PartyPopper, TriangleAlert } from "lucide-react";
import ScoreRing from "../../../Components/ui/ScoreRing";
import { scoreTone } from "../../../lib/score";

const SEVERITY = {
  error: { icon: CircleAlert, label: "Fix", className: "text-accent-600 bg-accent-50" },
  warning: { icon: TriangleAlert, label: "Improve", className: "text-amber-700 bg-amber-50" },
  tip: { icon: Lightbulb, label: "Tip", className: "text-brand-500 bg-brand-50" },
};

export default function ReviewPanel({ review, steps, onGoToStep }) {
  const tone = scoreTone(review.score);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-5 rounded-2xl border border-slate-200 p-5">
        <ScoreRing score={review.score} label="Resume score" />
        <div>
          <p className="text-lg font-semibold" style={{ color: tone.color }}>
            {tone.label}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {review.passedCount} of {review.total} checks passed. Scores update as you edit.
          </p>
        </div>
      </div>

      {review.issues.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl bg-brand-50 px-6 py-10 text-center">
          <PartyPopper className="h-8 w-8 text-brand-600" />
          <p className="mt-3 font-semibold text-slate-900">Everything checks out</p>
          <p className="mt-1 text-sm text-slate-500">Next, tailor it to a specific job with Job match.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {review.issues.map((issue) => {
            const { icon: Icon, label, className } = SEVERITY[issue.severity];
            const step = steps.find((s) => s.key === issue.step);
            return (
              <li key={issue.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold ${className}`}>
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-800">{issue.message}</p>
                    {issue.detail && <p className="mt-1 truncate text-xs text-slate-500">{issue.detail}</p>}
                  </div>
                </div>
                {step && (
                  <button
                    type="button"
                    onClick={() => onGoToStep(issue.step)}
                    className="mt-3 ml-[3.6rem] inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-500"
                  >
                    Go to {step.label} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
