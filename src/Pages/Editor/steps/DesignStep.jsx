import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, ClipboardCopy, Eye, EyeOff, GripVertical } from "lucide-react";
import { toast } from "sonner";
import ResumeThumbnail from "../../../Components/resume/ResumeThumbnail";
import { buttonClass } from "../../../Components/ui/styles";
import { toPlainText } from "../../../lib/plainText";
import { SECTIONS, sectionHasData } from "../../../lib/resume";
import { ACCENTS, DENSITIES, FONTS, TEMPLATES } from "../../../templates";

export default function DesignStep({ content, onChange }) {
  const settings = content.settings;
  const set = (patch) => onChange({ ...settings, ...patch });

  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">Template</h3>
        <div className="grid grid-cols-3 gap-3">
          {TEMPLATES.map((template) => {
            const active = settings.template === template.key;
            return (
              <button
                key={template.key}
                type="button"
                onClick={() => set({ template: template.key })}
                aria-pressed={active}
                className={`group overflow-hidden rounded-2xl border-2 bg-white text-left transition ${
                  active ? "border-brand-600 ring-4 ring-brand-600/10" : "border-slate-200/80 hover:border-slate-300"
                }`}
              >
                <ResumeThumbnail
                  content={{ ...content, settings: { ...settings, template: template.key } }}
                  className="aspect-210/297 border-b border-slate-100"
                />
                <span className="flex items-center justify-between px-2.5 py-2 text-xs font-semibold text-slate-800">
                  {template.name}
                  {active && (
                    <span className="flex size-4 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Accent colour</h3>
          <div className="flex flex-wrap gap-2.5">
            {ACCENTS.map((accent) => (
              <button
                key={accent.value}
                type="button"
                title={accent.name}
                aria-label={accent.name}
                aria-pressed={settings.accent === accent.value}
                onClick={() => set({ accent: accent.value })}
                className={`size-8 rounded-full shadow-sm ring-offset-2 transition ${
                  settings.accent === accent.value ? "ring-2 ring-slate-950" : "hover:scale-110"
                }`}
                style={{ backgroundColor: accent.value }}
              />
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Font</h3>
          <div className="flex gap-2">
            {Object.entries(FONTS).map(([key, font]) => (
              <button
                key={key}
                type="button"
                aria-pressed={settings.font === key}
                onClick={() => set({ font: key })}
                style={{ fontFamily: font.stack }}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm transition ${
                  settings.font === key
                    ? "border-brand-600 bg-brand-50 text-brand-700 ring-4 ring-brand-600/10"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                {font.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-slate-900">Text size & spacing</h3>
        <p className="mt-1 mb-3 text-xs text-slate-500">Compact fits more on a page without cutting anything.</p>
        <div className="flex gap-1 rounded-full bg-slate-100 p-1" role="radiogroup" aria-label="Text size and spacing">
          {Object.entries(DENSITIES).map(([key, density]) => {
            const active = (settings.density ?? "standard") === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set({ density: key })}
                className={`flex-1 rounded-full py-1.5 text-sm font-medium transition ${
                  active ? "bg-white text-slate-950 shadow-sm ring-1 ring-slate-900/5" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {density.label}
              </button>
            );
          })}
        </div>
      </section>

      <SectionOrder content={content} onChange={set} />

      <PlainTextExport content={content} />
    </div>
  );
}

function PlainTextExport({ content }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toPlainText(content));
      toast.success("Copied. Paste it into the application form.");
    } catch {
      toast.error("Your browser blocked copying. Try again, or use Download PDF.");
    }
  };

  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">Plain text version</h3>
        <p className="mt-0.5 text-xs text-slate-500">For job portals that ask you to paste your resume into a box.</p>
      </div>
      <button type="button" onClick={copy} className={buttonClass({ variant: "secondary", size: "sm" })}>
        <ClipboardCopy className="size-4" /> Copy as plain text
      </button>
    </section>
  );
}

function SectionOrder({ content, onChange }) {
  const { sectionOrder, hiddenSections } = content.settings;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    onChange({
      sectionOrder: arrayMove(sectionOrder, sectionOrder.indexOf(active.id), sectionOrder.indexOf(over.id)),
    });
  };

  const toggleHidden = (key) =>
    onChange({
      hiddenSections: hiddenSections.includes(key) ? hiddenSections.filter((k) => k !== key) : [...hiddenSections, key],
    });

  return (
    <section>
      <h3 className="text-sm font-semibold text-slate-900">Section order</h3>
      <p className="mt-1 mb-3 text-xs text-slate-500">
        Drag to reorder (or focus a handle and use Space + arrow keys). Hide sections you don't need for this job.
      </p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={sectionOrder} strategy={verticalListSortingStrategy}>
          <ul className="space-y-2">
            {sectionOrder.map((key) => (
              <SortableSection
                key={key}
                id={key}
                hidden={hiddenSections.includes(key)}
                empty={!sectionHasData(content, key)}
                onToggle={() => toggleHidden(key)}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </section>
  );
}

function SortableSection({ id, hidden, empty, onToggle }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 ${
        isDragging ? "z-10 border-brand-500 shadow-xl shadow-brand-900/10" : "border-slate-200/80 shadow-xs"
      }`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${SECTIONS[id].label}`}
        className="cursor-grab touch-none rounded p-0.5 text-slate-400 hover:text-slate-600 active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span className={`flex-1 text-sm font-medium ${hidden ? "text-slate-400 line-through" : "text-slate-800"}`}>
        {SECTIONS[id].label}
      </span>
      {empty && !hidden && <span className="text-xs text-slate-400">empty</span>}
      <button
        type="button"
        onClick={onToggle}
        aria-label={hidden ? `Show ${SECTIONS[id].label}` : `Hide ${SECTIONS[id].label}`}
        title={hidden ? "Show section" : "Hide section"}
        className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      >
        {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </li>
  );
}
