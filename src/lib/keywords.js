// Job-description keyword matching, done entirely in the browser.
//
// Dictionary format: "Display name|alias|alias". The display name is also an alias,
// unless a case-sensitive version of it ("=Go") is listed. Aliases starting with "="
// match case-sensitively (for words that are also ordinary English, like "Go" or "Express").

const DICTIONARY = `
JavaScript|js|ecmascript|es6
TypeScript|ts
Python
Java
C++|cpp
C#|csharp
Go|=Go|golang
Rust|=Rust
Kotlin
Swift|=Swift
PHP
Ruby
Scala
Dart
SQL
HTML|html5
CSS|css3
Sass|scss
Tailwind CSS|tailwind|tailwindcss
Bootstrap
React|=React|react.js|reactjs
React Native|react-native
Redux|redux toolkit|rtk
Next.js|nextjs|next js
Vue.js|vue|vuejs
Nuxt|nuxt.js
Angular|angularjs
Svelte|sveltekit
jQuery
Vite
Webpack
Node.js|=Node|nodejs|node js
Express.js|=Express|expressjs|express.js
NestJS|nest.js|nestjs
Django
Flask
FastAPI
Spring Boot|springboot
Laravel
Ruby on Rails|=Rails
.NET|dotnet|asp.net
GraphQL|apollo
REST APIs|rest api|restful|restful apis|=REST
gRPC
WebSockets|websocket|socket.io
Microservices|microservice architecture
MongoDB|mongo|mongoose
PostgreSQL|postgres|postgresql
MySQL
SQLite
Redis
Elasticsearch|elastic search
DynamoDB
Firebase|firestore
Supabase
Prisma
Kafka|apache kafka
RabbitMQ
AWS|amazon web services
Azure|microsoft azure
GCP|google cloud|google cloud platform
Docker|containerization
Kubernetes|k8s
Terraform
Ansible
CI/CD|ci cd|cicd|continuous integration|continuous delivery|continuous deployment
GitHub Actions
Jenkins
GitLab CI
Linux|unix
Nginx
Serverless|aws lambda|lambda
Git|version control
GitHub
Jira
Figma
Postman
Jest
Vitest
Mocha
Cypress
Playwright
Selenium
React Testing Library|testing library
Unit testing|unit tests
TDD|test-driven development
Pandas
NumPy
scikit-learn|sklearn
TensorFlow
PyTorch
Machine learning|=ML
Deep learning
NLP|natural language processing
LLM|llms|large language models
Generative AI|genai|gen ai
Data analysis|data analytics
Power BI|powerbi
Tableau
Excel|=Excel|microsoft excel
Agile|scrum|kanban
OOP|object-oriented programming|object oriented
Data structures|algorithms|dsa
System design
Design patterns
Accessibility|a11y|wcag
Responsive design|responsive web design|mobile-first
SEO
Performance optimization|web performance|performance tuning
Security|owasp|application security
Authentication|oauth|jwt|sso
Payments|payment gateway|stripe|razorpay
Communication|communication skills
Leadership|team lead
Mentoring|mentor|mentored|mentorship
Collaboration|cross-functional
Problem solving|problem-solving
Stakeholder management|stakeholders
Project management
Code review|code reviews
Documentation|technical writing
`;

const STOPWORDS = new Set(
  `a about above across after again against all also am an and any are as at be because been before being below between both
  but by can could did do does doing down during each etc few for from further get had has have having he her here hers him his
  how i if in into is it its itself just let like make many may me might more most must my no nor not now of off on once only or
  other our ours out over own per please same shall she should so some such than that the their them then there these they this
  those through to too under until up upon us use used using very via was we well were what when where which while who whom why
  will with within without would yet you your yours
  ability able across apply applicant applicants application candidate candidates company culture day days degree environment
  equal etc excellent experience experienced familiar familiarity good great help high highly ideal including job join junior
  knowledge least level looking minimum mid new opportunity opportunities plus position preferred proficiency proficient
  qualifications related required requirements responsibilities responsible role salary senior skills solid strong success
  successful team teams understanding work working world year years benefits based building build develop developing
  development engineer engineers engineering ensure across product products business best within global remote hybrid office
  including include includes key part people provide range support using want ways who will across closely end hands`
    .split(/\s+/)
    .filter(Boolean)
);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

function aliasRegex(alias) {
  const caseSensitive = alias.startsWith("=");
  const text = caseSensitive ? alias.slice(1) : alias;
  // Allow simple plurals ("microservice" -> "microservices").
  const plural = /[a-z]$/i.test(text) ? "(?:s|es)?" : "";
  // Word-ish boundaries that also respect "." "+" "#" so "js" doesn't match inside "node.js"
  // and "java" doesn't match inside "javascript".
  return new RegExp(`(?<![\\w+#.])${escapeRegex(text)}${plural}(?![\\w+#])`, caseSensitive ? "" : "i");
}

const SKILLS = DICTIONARY.trim()
  .split("\n")
  .map((line) => {
    const [name, ...rest] = line.split("|").map((s) => s.trim());
    const aliases = rest.includes(`=${name}`) ? rest : [name, ...rest];
    return { name, patterns: aliases.map(aliasRegex) };
  });

/** Everything on the resume as one searchable string. */
export function resumeText(content) {
  const { basic = {}, experience = [], education = [], projects = [], skills = [], certificates = [], languages = [], awards = [] } =
    content;
  const parts = [
    basic.title,
    basic.summary,
    ...experience.flatMap((e) => [e.role, e.company, e.description, ...(e.technologies || [])]),
    ...education.flatMap((e) => [e.degree, e.institution]),
    ...projects.flatMap((p) => [p.title, p.description, ...(p.technologies || [])]),
    ...skills.map((s) => s.name),
    ...certificates.flatMap((c) => [c.name, c.authority]),
    ...languages.map((l) => l.name),
    ...awards.flatMap((a) => [a.title, a.description]),
  ];
  return parts.filter(Boolean).join("\n");
}

/** Known skills mentioned in `text`, in dictionary order. */
export function findSkills(text) {
  return SKILLS.filter((skill) => skill.patterns.some((re) => re.test(text))).map((skill) => skill.name);
}

/** Other words the job description repeats (e.g. "payments", "onboarding") that aren't in the dictionary. */
function recurringTerms(text, exclude) {
  const counts = new Map();
  for (const word of text.toLowerCase().match(/[a-z][a-z-]{3,}/g) || []) {
    if (STOPWORDS.has(word) || exclude.some((re) => re.test(word))) continue;
    counts.set(word, (counts.get(word) || 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([word]) => word);
}

/**
 * Compares a job description with the resume.
 * Skills from the dictionary count double; recurring terms count once.
 */
export function analyzeJobMatch(jobDescription, content) {
  const jd = (jobDescription || "").trim();
  if (jd.length < 40) return null;

  const resume = resumeText(content);
  const jdSkills = findSkills(jd);
  const matchedSkillSet = new Set(findSkills(resume));
  const skillPatterns = SKILLS.filter((s) => jdSkills.includes(s.name)).flatMap((s) => s.patterns);
  const terms = recurringTerms(jd, skillPatterns);

  const skills = jdSkills.map((name) => ({ name, found: matchedSkillSet.has(name) }));
  const otherTerms = terms.map((term) => ({ name: term, found: aliasRegex(term).test(resume) }));

  const total = skills.length * 2 + otherTerms.length;
  const earned = skills.filter((s) => s.found).length * 2 + otherTerms.filter((t) => t.found).length;

  return {
    score: total ? Math.round((earned / total) * 100) : 0,
    skills,
    otherTerms,
  };
}
