// Example bullet points and summaries by role, for people who don't know where to start.
// Text in [brackets] is a placeholder; the review flags any left in the resume.

export const ROLES = [
  {
    key: "software",
    label: "Software engineer / Full-stack",
    match: /software|full[\s-]?stack|developer|programmer|sde|engineer/i,
    summary:
      "Software engineer with [X] years of experience building [web apps / APIs] with [React, Node.js and SQL]. Shipped features used by [number] users and cut [load time / costs] by [X]%. Enjoys clean, well-tested code and working closely with product and design.",
    bullets: [
      "Built [feature] with [technology], used by [number] users a month",
      "Reduced page load time by [X]% by [code-splitting / caching / query optimisation]",
      "Designed and shipped [number] REST APIs in [Node.js / Java] handling [X] requests a day",
      "Raised test coverage from [X]% to [Y]% and cut production bugs by [Z]%",
      "Automated [deployments / reports] with [CI/CD tool], saving the team [X] hours a week",
      "Mentored [number] junior developers and introduced code review guidelines",
    ],
  },
  {
    key: "frontend",
    label: "Frontend developer",
    match: /front[\s-]?end|react|ui developer|web developer/i,
    summary:
      "Frontend developer with [X] years of experience building fast, accessible interfaces in [React and TypeScript]. Turned designs into responsive pages used by [number] users and improved [Core Web Vitals / conversion] by [X]%.",
    bullets: [
      "Built [number] responsive pages in [React / Next.js] from Figma designs",
      "Improved Lighthouse performance score from [X] to [Y] by [lazy loading / image optimisation]",
      "Created a reusable component library used across [number] projects",
      "Raised accessibility score from [X] to [Y] by fixing [contrast, labels and keyboard navigation]",
      "Increased sign-up conversion by [X]% by redesigning the [onboarding / checkout] flow",
      "Integrated [number] REST/GraphQL APIs with loading, error and empty states",
    ],
  },
  {
    key: "backend",
    label: "Backend developer",
    match: /back[\s-]?end|\bapi\b|node|\bjava\b|python|django|spring/i,
    summary:
      "Backend developer with [X] years of experience designing APIs and databases in [Node.js / Java / Python]. Built services handling [X] requests a day with [99.9]% uptime.",
    bullets: [
      "Designed [number] REST APIs in [Node.js / Spring Boot] serving [X] requests a day",
      "Cut database query time by [X]% by adding indexes and rewriting [slow queries]",
      "Added [JWT / OAuth] authentication and role-based access for [number] user types",
      "Moved [service] to [Docker / AWS], reducing hosting costs by [X]%",
      "Built [background jobs / queues] that process [X] [emails / payments] a day",
      "Set up logging and alerts that cut incident response time from [X] to [Y] minutes",
    ],
  },
  {
    key: "data",
    label: "Data analyst / Data scientist",
    match: /data|analyst|analytics|machine learning|\bml\b|\bai\b|scientist|\bbi\b/i,
    summary:
      "Data analyst with [X] years of experience turning data into decisions using [SQL, Python and Power BI]. Built dashboards used by [teams] and found insights that [saved / earned] [amount].",
    bullets: [
      "Built [number] [Power BI / Tableau] dashboards used weekly by [teams / leadership]",
      "Analysed [X] rows of [sales / user] data in SQL to find [insight], leading to [result]",
      "Automated [weekly report] in Python, saving [X] hours a week",
      "Built a [churn / demand] model with [X]% accuracy using [scikit-learn / XGBoost]",
      "Ran [number] A/B tests that increased [conversion / retention] by [X]%",
      "Cleaned and merged data from [number] sources into a single [warehouse / dataset]",
    ],
  },
  {
    key: "design",
    label: "UI/UX designer",
    match: /design|ux|ui\b|figma|product designer/i,
    summary:
      "Product designer with [X] years of experience designing [web and mobile] apps in Figma. Ran user research with [number] users and shipped redesigns that improved [task completion / conversion] by [X]%.",
    bullets: [
      "Redesigned the [onboarding / checkout] flow, increasing completion by [X]%",
      "Ran [number] user interviews and usability tests to find [key problems]",
      "Built a design system with [number] components, cutting design time by [X]%",
      "Created wireframes and prototypes in Figma for [number] features",
      "Worked with [number] developers to ship designs with [pixel-perfect / accessible] results",
      "Improved app store rating from [X] to [Y] after redesigning [feature]",
    ],
  },
  {
    key: "product",
    label: "Product / Project manager",
    match: /product manager|project manager|\bpm\b|scrum|program manager|product owner/i,
    summary:
      "Product manager with [X] years of experience leading [B2B / consumer] products from idea to launch. Led teams of [number] and grew [revenue / active users] by [X]%.",
    bullets: [
      "Led a team of [number] engineers and designers to launch [product / feature] in [X] months",
      "Grew [monthly active users / revenue] by [X]% by prioritising [features] from user research",
      "Delivered [number] projects on time and [X]% under budget",
      "Wrote [number] product specs and user stories, and ran sprint planning for [team]",
      "Cut customer churn by [X]% by fixing the top [number] complaints",
      "Set up [OKRs / dashboards] to track [metrics] across [number] teams",
    ],
  },
  {
    key: "marketing",
    label: "Marketing",
    match: /market|seo|content|social media|brand|growth/i,
    summary:
      "Digital marketer with [X] years of experience in [SEO, paid ads and content]. Managed budgets of [amount] and grew [traffic / leads] by [X]%.",
    bullets: [
      "Grew organic traffic by [X]% in [months] through [SEO / content strategy]",
      "Managed [Google / Meta] ad campaigns with a [amount] budget at [X]x return on ad spend",
      "Increased email open rate from [X]% to [Y]% by [segmenting / A/B testing subject lines]",
      "Grew [Instagram / LinkedIn] following from [X] to [Y] in [months]",
      "Generated [number] qualified leads a month for the sales team",
      "Launched [number] campaigns for [product], reaching [number] people",
    ],
  },
  {
    key: "sales",
    label: "Sales / Business development",
    match: /sales|business development|\bbd\b|account (manager|executive)|bdm|bde/i,
    summary:
      "Sales professional with [X] years of experience in [B2B / B2C] sales. Consistently exceeded targets, closing [amount] in revenue and growing key accounts by [X]%.",
    bullets: [
      "Exceeded quarterly sales target by [X]% for [number] quarters in a row",
      "Closed [amount] in new revenue from [number] new clients",
      "Built a pipeline of [number] qualified leads through [cold outreach / referrals]",
      "Grew revenue from key accounts by [X]% through upselling [products]",
      "Cut the sales cycle from [X] to [Y] days by [improving demos / proposals]",
      "Trained [number] new sales reps on [product / process]",
    ],
  },
  {
    key: "finance",
    label: "Accounting / Finance",
    match: /accountant|accounting|finance|financial|audit|\btax|\bca\b|bookkeep/i,
    summary:
      "Accounting professional with [X] years of experience in [bookkeeping, GST and financial reporting]. Closed books on time every month and found savings of [amount].",
    bullets: [
      "Prepared monthly financial statements for [number] [companies / clients]",
      "Cut month-end closing time from [X] to [Y] days by [automating reconciliations]",
      "Filed [GST / tax] returns for [number] clients with zero penalties",
      "Found [amount] in savings by reviewing [vendor contracts / expenses]",
      "Managed accounts payable and receivable of [amount] a month",
      "Supported [internal / external] audits with no major findings",
    ],
  },
  {
    key: "hr",
    label: "HR / Recruiting",
    match: /\bhr\b|human resources|recruit|talent|people/i,
    summary:
      "HR professional with [X] years of experience in [recruiting, onboarding and employee engagement]. Hired [number] people and improved retention by [X]%.",
    bullets: [
      "Hired [number] people across [roles] in [months], cutting time-to-hire by [X]%",
      "Built an onboarding program that raised 90-day retention to [X]%",
      "Ran [number] engagement surveys and actions that improved scores by [X]%",
      "Managed payroll and benefits for [number] employees",
      "Wrote and updated [number] HR policies to meet [labour law] requirements",
      "Organised [number] campus drives and hiring events",
    ],
  },
  {
    key: "teaching",
    label: "Teacher / Trainer",
    match: /teach|tutor|trainer|lecturer|professor|faculty|educat/i,
    summary:
      "Teacher with [X] years of experience teaching [subject] to [grade / age group]. Improved student results by [X]% with [interactive / project-based] lessons.",
    bullets: [
      "Taught [subject] to [number] students across [number] classes",
      "Improved average test scores by [X]% through [method]",
      "Designed a [curriculum / course] used by [number] teachers",
      "Introduced [technology / tools] that increased class participation by [X]%",
      "Mentored [number] students for [competitions / exams], with [number] placing in [result]",
      "Organised [number] [workshops / events] for students and parents",
    ],
  },
  {
    key: "student",
    label: "Student / Fresher / Intern",
    match: /student|fresher|intern|graduate|trainee/i,
    summary:
      "[Degree] student at [College] with hands-on experience in [skills] through [internships / projects]. Built [project] and looking for a [role] where I can learn fast and contribute.",
    bullets: [
      "Built [project] using [technologies] as part of a [number]-person team",
      "Completed a [number]-week internship at [company], working on [task]",
      "Won [position] in [hackathon / competition] among [number] teams",
      "Led [club / event] with [number] members and organised [event] for [number] attendees",
      "Scored [X] CGPA, in the top [X]% of the class",
      "Earned [certification] in [subject]",
    ],
  },
  {
    key: "support",
    label: "Customer support / Operations",
    match: /support|customer|service|operations|ops|admin|executive/i,
    summary:
      "Customer support specialist with [X] years of experience resolving [technical / billing] issues. Kept customer satisfaction at [X]% while handling [number] tickets a day.",
    bullets: [
      "Resolved [number] customer tickets a day with a [X]% satisfaction score",
      "Cut average response time from [X] hours to [Y] minutes",
      "Wrote [number] help articles that reduced repeat questions by [X]%",
      "Handled escalations for [number] key accounts and kept [X]% of them",
      "Improved [process] that saved the team [X] hours a week",
      "Trained [number] new team members on [tools / processes]",
    ],
  },
];

export const ACTION_VERBS = [
  "Led",
  "Built",
  "Designed",
  "Launched",
  "Improved",
  "Reduced",
  "Increased",
  "Automated",
  "Delivered",
  "Analysed",
  "Negotiated",
  "Mentored",
];

/** Best-matching role for a job title or headline, or the first role when nothing matches. */
export function guessRole(title) {
  const text = (title || "").trim();
  // Specific roles first: "Frontend developer" should not land on the generic software role.
  const specific = ROLES.slice(1).find((role) => role.match.test(text));
  return specific ?? ROLES[0];
}

export const PLACEHOLDER = /\[[^\]\n]{1,60}\]/;
