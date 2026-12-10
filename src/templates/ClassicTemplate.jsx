import { Fragment } from "react";
import { SECTIONS, contactItems, visibleSections } from "../lib/resume";
import { ContactLink, SectionBody } from "./parts";

// Single column, centred header. The safest choice for ATS parsing.
export default function ClassicTemplate({ content }) {
  const { basic } = content;
  const contacts = contactItems(basic);

  return (
    <div className="px-[16mm] py-[14mm]">
      <header className="mb-[5mm] text-center">
        <h1 className="text-[22pt] font-bold leading-tight tracking-tight text-gray-900">{basic.name || "Your Name"}</h1>
        {basic.title && <p className="mt-[1mm] text-[11pt] font-medium text-(--accent)">{basic.title}</p>}
        {contacts.length > 0 && (
          <p className="mt-[2mm] text-[9pt] text-gray-600">
            {contacts.map((item, i) => (
              <Fragment key={item.key}>
                {i > 0 && <span className="mx-[1.5mm] text-gray-300">|</span>}
                <ContactLink item={item} />
              </Fragment>
            ))}
          </p>
        )}
      </header>

      <div className="space-y-[4.5mm]">
        {visibleSections(content).map((key) => (
          <section key={key}>
            <h2 className="mb-[2mm] border-b border-(--accent)/40 pb-[0.8mm] text-[10pt] font-bold uppercase tracking-[0.12em] text-(--accent)">
              {SECTIONS[key].label}
            </h2>
            <SectionBody sectionKey={key} content={content} />
          </section>
        ))}
      </div>
    </div>
  );
}
