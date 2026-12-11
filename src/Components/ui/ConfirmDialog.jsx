import { TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { buttonClass } from "./styles";

/** Accessible confirm modal built on the native <dialog> element (focus trap + Escape for free). */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "danger",
  busy = false,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl p-0 shadow-2xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm open:motion-safe:animate-pop"
    >
      <div className="p-6">
        {tone === "danger" && (
          <span className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-danger-50 text-danger-600 ring-1 ring-danger-100">
            <TriangleAlert className="size-5" />
          </span>
        )}
        <h2 className="text-lg font-semibold tracking-tight text-slate-950">{title}</h2>
        {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className={buttonClass({ variant: "secondary" })} onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            className={buttonClass({ variant: tone === "danger" ? "danger" : "primary" })}
            onClick={onConfirm}
            disabled={busy}
            autoFocus
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
