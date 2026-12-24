// Building blocks shared by all resume templates.
// Everything renders as real, selectable text (no images, no tables) so the
// exported PDF stays readable by Applicant Tracking Systems.
import { dateRange, displayUrl, filledItems, safeHref, skillLevelLabel, toBullets } from "../lib/resume";

export function ContactLink({ item }) {
  return item.href ? (
    <a href={item.href} className="hover:underline">
      {item.text}
    </a>
  ) : (
    <span>{item.text}</span>
  );
}

export function Description({ text }) {
  const lines = toBullets(text);
  if (!lines.length) return null;
  if (lines.length === 1 && !/^\s*[-•*]/.test(text)) {
    return <p className="mt-[0.8mm] text-gray-700">{lines[0]}</p>;
  }
  return (
    <ul className="mt-[0.8mm] list-disc space-y-[0.5mm] pl-[4.5mm] text-gray-700 marker:text-gray-400">
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  );
}

function Tech({ items, label = "Tech" }) {
  if (!items?.length) return null;
  return (
    <p className="mt-[0.8mm] text-[8.5pt] text-gray-500">
      <span className="font-medium text-gray-600">{label}:</span> {items.join(", ")}
    </p>
  );
}

export function Entry({ title, subtitle, meta, children }) {
  return (
    <div className="resume-entry">
      <div className="flex items-baseline justify-between gap-[4mm]">
        <h3 className="text-[10.5pt] font-semibold text-gray-900">{title}</h3>
        {meta && <span className="shrink-0 text-[8.5pt] text-gray-500">{meta}</span>}
      </div>
      {subtitle && <p className="text-[9.5pt] text-gray-700">{subtitle}</p>}
      {children}
    </div>
  );
}

const join = (...parts) => parts.filter(Boolean).join(" · ");

/**
 * Renders the body of one section.
 * `compact` is used by narrow columns (e.g. the Modern sidebar).
 */
export function SectionBody({ sectionKey, content, compact = false, skillsStyle = "inline" }) {
  switch (sectionKey) {
    case "summary":
      return <p className="whitespace-pre-line text-gray-700">{content.basic.summary}</p>;

    case "experience":
      return (
        <div className="space-y-[3mm]">
          {filledItems(content.experience).map((exp) => (
            <Entry
              key={exp.id}
              title={exp.role || exp.company || "Role"}
              subtitle={join(exp.role && exp.company, exp.location)}
              meta={dateRange(exp.startDate, exp.endDate, exp.current)}
            >
              <Description text={exp.description} />
              <Tech items={exp.technologies} label="Tools" />
            </Entry>
          ))}
        </div>
      );

    case "projects":
      return (
        <div className="space-y-[3mm]">
          {filledItems(content.projects).map((project) => (
            <Entry
              key={project.id}
              title={project.title || "Project"}
              meta={
                project.link && (
                  <a href={safeHref(project.link)} className="hover:underline">
                    {displayUrl(project.link)}
                  </a>
                )
              }
            >
              <Description text={project.description} />
              <Tech items={project.technologies} />
            </Entry>
          ))}
        </div>
      );

    case "education":
      return (
        <div className="space-y-[2.5mm]">
          {filledItems(content.education).map((edu) =>
            compact ? (
              <div key={edu.id} className="resume-entry">
                <h3 className="font-semibold text-gray-900">{edu.degree || "Degree"}</h3>
                <p className="text-gray-700">{edu.institution}</p>
                <p className="text-[8.5pt] text-gray-500">{join(dateRange(edu.startYear, edu.endYear), edu.percentage)}</p>
              </div>
            ) : (
              <Entry
                key={edu.id}
                title={edu.degree || edu.institution || "Degree"}
                subtitle={join(edu.degree && edu.institution, edu.percentage)}
                meta={dateRange(edu.startYear, edu.endYear)}
              />
            )
          )}
        </div>
      );

    case "skills": {
      const skills = content.skills.filter((s) => s.name?.trim());
      if (skillsStyle === "list") {
        return (
          <ul className="space-y-[1mm]">
            {skills.map((skill) => (
              <li key={skill.id} className="flex items-baseline justify-between gap-[2mm]">
                <span className="text-gray-800">{skill.name}</span>
                {skillLevelLabel(skill.level) && (
                  <span className="text-[8pt] text-gray-500">{skillLevelLabel(skill.level)}</span>
                )}
              </li>
            ))}
          </ul>
        );
      }
      return <p className="text-gray-700">{skills.map((s) => s.name).join(" · ")}</p>;
    }

    case "certificates":
      return (
        <ul className="space-y-[1.5mm]">
          {filledItems(content.certificates).map((cert) => (
            <li key={cert.id} className="resume-entry">
              <span className="font-semibold text-gray-900">{cert.name || "Certificate"}</span>
              {(cert.authority || cert.year) && (
                <span className="text-gray-600">
                  {compact ? <br /> : " — "}
                  {join(cert.authority, cert.year)}
                </span>
              )}
              {cert.link && safeHref(cert.link) && (
                <a href={safeHref(cert.link)} className="ml-[1.5mm] text-[8.5pt] text-(--accent) hover:underline">
                  Verify
                </a>
              )}
            </li>
          ))}
        </ul>
      );

    case "languages": {
      const languages = filledItems(content.languages).filter((l) => l.name?.trim());
      if (skillsStyle === "list") {
        return (
          <ul className="space-y-[1mm]">
            {languages.map((language) => (
              <li key={language.id} className="flex items-baseline justify-between gap-[2mm]">
                <span className="text-gray-800">{language.name}</span>
                {language.level && <span className="text-[8pt] text-gray-500">{language.level}</span>}
              </li>
            ))}
          </ul>
        );
      }
      return (
        <p className="text-gray-700">
          {languages.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join(" · ")}
        </p>
      );
    }

    case "awards":
      return (
        <ul className="space-y-[1.5mm]">
          {filledItems(content.awards).map((award) => (
            <li key={award.id} className="resume-entry">
              <span className="font-semibold text-gray-900">{award.title || "Award"}</span>
              {(award.issuer || award.year) && (
                <span className="text-gray-600">
                  {compact ? <br /> : " — "}
                  {join(award.issuer, award.year)}
                </span>
              )}
              {award.description?.trim() && <p className="text-gray-700">{award.description}</p>}
            </li>
          ))}
        </ul>
      );

    default:
      return null;
  }
}
