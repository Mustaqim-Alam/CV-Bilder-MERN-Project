import { SECTIONS, contactItems, visibleSections } from "../lib/resume";
import { ContactLink, SectionBody } from "./parts";

const SIDEBAR_SECTIONS = ["skills", "languages", "education", "certificates"];

function SidebarHeading({ children }) {
  return <h2 className="mb-[1.5mm] text-[9pt] font-bold uppercase tracking-[0.14em] text-(--accent)">{children}</h2>;
}

// Two columns: tinted sidebar for quick-scan facts, main column for experience.
export default function ModernTemplate({ content }) {
  const { basic } = content;
  const contacts = contactItems(basic);
  const sections = visibleSections(content);
  const sidebar = sections.filter((key) => SIDEBAR_SECTIONS.includes(key));
  const main = sections.filter((key) => !SIDEBAR_SECTIONS.includes(key));

  return (
    <div className="grid min-h-[inherit] grid-cols-[64mm_1fr]">
      <aside className="space-y-[5mm] bg-[color-mix(in_srgb,var(--accent)_7%,white)] px-[7mm] py-[14mm] text-[9pt]">
        {contacts.length > 0 && (
          <section>
            <SidebarHeading>Contact</SidebarHeading>
            <ul className="space-y-[1mm] break-words text-gray-700">
              {contacts.map((item) => (
                <li key={item.key}>
                  <ContactLink item={item} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {sidebar.map((key) => (
          <section key={key}>
            <SidebarHeading>{SECTIONS[key].label}</SidebarHeading>
            <SectionBody sectionKey={key} content={content} compact skillsStyle="list" />
          </section>
        ))}
      </aside>

      <main className="px-[9mm] py-[14mm]">
        <header className="mb-[6mm] border-b-[1.2mm] border-(--accent) pb-[4mm]">
          <h1 className="text-[24pt] font-bold leading-none tracking-tight text-gray-900">{basic.name || "Your Name"}</h1>
          {basic.title && <p className="mt-[2mm] text-[11.5pt] font-medium text-gray-600">{basic.title}</p>}
        </header>
        <div className="space-y-[5mm]">
          {main.map((key) => (
            <section key={key}>
              <h2 className="mb-[2mm] text-[10.5pt] font-bold uppercase tracking-[0.12em] text-gray-900">
                {SECTIONS[key].label}
              </h2>
              <SectionBody sectionKey={key} content={content} />
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
