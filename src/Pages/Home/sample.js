// Sample data for the pictures on the home page. The score and the job match are
// worked out by the same code the editor uses, so the page never shows made-up results.
import { analyzeJobMatch } from "../../lib/keywords";
import { SAMPLE_CONTENT, normalizeContent } from "../../lib/resume";
import { reviewResume } from "../../lib/review";
import { ACCENTS } from "../../templates";

export const accent = (name) => ACCENTS.find((a) => a.name === name).value;

export const TEMPLATE_ACCENTS = { classic: accent("Navy"), modern: accent("Indigo"), minimal: accent("Teal") };

export const withTemplate = (template, accentValue) => ({
  ...SAMPLE_CONTENT,
  settings: { ...SAMPLE_CONTENT.settings, template, ...(accentValue && { accent: accentValue }) },
});

export const SAMPLE_SCORE = reviewResume(normalizeContent(SAMPLE_CONTENT)).score;

const SAMPLE_JOB =
  "Frontend Engineer. You will build our product in React and TypeScript, work with Node.js APIs and GraphQL, " +
  "and deploy on AWS. Docker and Kubernetes are a plus.";

export const SAMPLE_MATCH = analyzeJobMatch(SAMPLE_JOB, SAMPLE_CONTENT);
