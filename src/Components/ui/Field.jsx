import { useId } from "react";
import { inputClass } from "./styles";

/** Label + control + hint/error. Pass a render function to get the generated id. */
export function Field({ label, hint, error, className = "", children }) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      {children(id)}
      {error ? (
        <p className="mt-1 text-xs text-accent-600" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, className, value, onChange, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(id) => (
        <input
          id={id}
          className={inputClass}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          {...props}
        />
      )}
    </Field>
  );
}

export function TextAreaField({ label, hint, error, className, value, onChange, rows = 4, maxLength, ...props }) {
  const length = (value ?? "").length;
  return (
    <Field
      label={label}
      hint={maxLength ? `${hint ? `${hint} · ` : ""}${length}/${maxLength}` : hint}
      error={error}
      className={className}
    >
      {(id) => (
        <textarea
          id={id}
          rows={rows}
          maxLength={maxLength}
          className={`${inputClass} resize-y leading-relaxed`}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          {...props}
        />
      )}
    </Field>
  );
}
