import { DENSITIES, FONTS, getTemplate } from "../../templates";

/**
 * One A4 resume page (it grows onto more pages when content is long).
 * `content` must already be normalised (see normalizeContent).
 */
export default function ResumeDocument({ content, ref }) {
  const { template, accent, font, density } = content.settings;
  const { fontSize, lineHeight } = DENSITIES[density] ?? DENSITIES.standard;
  const Template = getTemplate(template).component;

  return (
    <div
      ref={ref}
      className="resume-page"
      style={{ "--accent": accent, fontFamily: (FONTS[font] ?? FONTS.sans).stack, fontSize, lineHeight }}
    >
      <Template content={content} />
    </div>
  );
}
