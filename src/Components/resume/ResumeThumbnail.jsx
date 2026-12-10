import ResumeDocument from "./ResumeDocument";
import ScaledPreview from "./ScaledPreview";

/** Small, non-interactive picture of a resume's first page (cards, template pickers). */
export default function ResumeThumbnail({ content, className = "" }) {
  return (
    <div className={`relative overflow-hidden bg-white ${className}`} aria-hidden>
      <div className="pointer-events-none select-none" inert>
        <ScaledPreview>
          <ResumeDocument content={content} />
        </ScaledPreview>
      </div>
    </div>
  );
}
