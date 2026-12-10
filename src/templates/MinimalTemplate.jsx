import { Fragment } from "react";
import { SECTIONS, contactItems, visibleSections } from "../lib/resume";
import { ContactLink, SectionBody } from "./parts";

// Left-aligned, generous whitespace, section labels in a narrow left column.
export default function MinimalTemplate({ content }) {
  const { basic } = content;
  const contacts = contactItems(basic);

  return (
    <div className="px-[18mm] py-[16mm]">
      <header className="mb-[8mm]">
        <h1 className="text-[26pt] font-light leading-none tracking-tight text-gray-900">{basic.name || "Your Name"}</h1>
        {basic.title && (
          <p className="mt-[2.5mm] text-[10pt] font-semibold uppercase tracking-[0.2em] text-(--accent)">
            {basic.title}
          </p>
        )}
        {contacts.length > 0 && (
          <p className="mt-[3mm] text-[9pt] text-gray-600">
            {contacts.map((item, i) => (
              <Fragment key={item.key}>
                {i > 0 && <span className="mx-[2mm] text-gray-300">/</span>}
                <ContactLink item={item} />
              </Fragment>
            ))}
          </p>
        )}
      </header>

      <div className="space-y-[5mm]">
        {visibleSections(content).map((key) => (
          <section key={key} className="grid grid-cols-[32mm_1fr] gap-[5mm] border-t border-gray-200 pt-[3mm]">
            <h2 className="pt-[0.6mm] text-[8.5pt] font-semibold uppercase tracking-[0.16em] text-gray-500">
              {SECTIONS[key].label}
            </h2>
            <SectionBody sectionKey={key} content={content} />
          </section>
        ))}
      </div>
    </div>
  );
}
