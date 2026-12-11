import { X } from "lucide-react";
import { useEffect, useRef } from "react";

/** Right-hand slide-over panel built on <dialog> (focus trap, Escape to close, backdrop). */
export default function Drawer({ open, title, description, onClose, children }) {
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
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // click on the backdrop
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-lg bg-white p-0 shadow-2xl backdrop:bg-slate-950/30 backdrop:backdrop-blur-[2px] open:animate-[drawer-in_240ms_cubic-bezier(0.22,1,0.36,1)] sm:inset-y-2 sm:right-2 sm:h-[calc(100dvh-1rem)] sm:rounded-3xl"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-start gap-3 border-b border-slate-200/80 px-6 py-5">
          <div className="flex-1">
            <h2 className="text-lg font-semibold tracking-tight text-slate-950">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </dialog>
  );
}
