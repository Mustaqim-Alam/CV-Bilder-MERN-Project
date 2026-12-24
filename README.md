<div align="center">
  <img src="public/logo.svg" width="72" height="72" alt="Inkfolio logo" />
  <h1>Inkfolio</h1>
  <p><strong>An ATS-friendly resume builder with a live A4 preview, resume score, job match and free PDF export.</strong></p>

  <p>
    <a href="https://github.com/Mustaqim-Alam/CV-Bilder-MERN-Project/actions/workflows/ci.yml"><img src="https://github.com/Mustaqim-Alam/CV-Bilder-MERN-Project/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white" alt="Vite 7" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Redux_Toolkit-2-764abc?logo=redux&logoColor=white" alt="Redux Toolkit" />
  </p>

  <p><a href="https://inkfolio-psi.vercel.app"><strong>Live demo → inkfolio-psi.vercel.app</strong></a></p>
</div>

![Inkfolio editor with live preview](docs/screenshots/editor.png)

## About

Inkfolio helps job seekers write a resume that both people and applicant tracking systems (ATS) can read.
You fill in guided steps, watch an A4 preview update as you type, check a 0–100 resume score, compare the
resume against a job description, and download a PDF with real, selectable text.

Anyone can start at `/build` without an account. An account is needed only to download the PDF and to keep
several resumes.

This repository is the **React frontend**. It talks to a Node.js / Express / MongoDB REST API (see the
[API contract](#api-contract) below).

## Features

| | |
|---|---|
| **Live A4 preview** | The resume renders at real A4 size (210 × 297 mm), scaled to fit, with dashed guides where the PDF will break onto a new page. |
| **3 templates, 7 accents, 2 fonts** | Classic, Modern (two-column) and Minimal. Switching is instant because content and design are stored separately. |
| **Writing help** | Example bullet points and summaries for 13 roles, from developers to teachers and sales. Gaps to fill in are highlighted, and the review flags any left in the resume. |
| **Fit to one page** | A live page count on the preview, and Compact / Standard / Roomy text spacing with a one-click "Use compact spacing". |
| **Languages and awards** | Optional sections for spoken languages (with level) and awards, included in every template, the JSON export and job match. |
| **Plain-text copy** | Copy the whole resume as plain text for job portals that ask you to paste it into a form. |
| **ATS-friendly PDF export** | Export uses the browser's print engine, so the PDF contains real, selectable text (no screenshots or canvas) that applicant tracking systems can parse. The file is named after the user. |
| **Resume review** | A live 0–100 score with checks recruiters and ATS filters commonly flag (missing contact details, unquantified bullets, weak phrases), each linking to the step that fixes it. |
| **Job match** | Paste a job description to see which skills and terms the resume is missing, and add missing skills in one click. Runs entirely in the browser. |
| **Job tracker** | A board at `/jobs` with Wishlist, Applied, Interview, Offer and Rejected columns. Drag jobs between stages, record the resume sent, set a follow-up date (cards flag it when it is due), note why a job was rejected, and export everything as CSV. "Make a tailored copy" duplicates a resume for one job and opens it with the posting already in Job match. Saved in the browser. |
| **No sign-up to start** | Build as many resumes as you like at `/build`, each saved in the browser, and duplicate one to tailor it for another role. After signing up, they all move into the account and the download continues. |
| **Debounced, ordered autosave** | Changes are saved 800 ms after the user stops typing. Saves run one at a time, so an older response can never overwrite newer text. Failed saves keep the change and offer a retry. |
| **Drag-and-drop section order** | Reorder or hide sections with `@dnd-kit`, including keyboard reordering (Space + arrow keys). |
| **Undo / redo** | Ctrl+Z / Ctrl+Shift+Z across the whole resume; quick bursts of typing are undone together. |
| **JSON import / export** | Uses the open [JSON Resume](https://jsonresume.org/schema) format, so data is never locked in. |
| **Responsive** | Side-by-side editor on desktop; Edit / Preview tabs on phones. |
| **Auth** | Email/password and Google OAuth. Expired sessions are detected centrally and the user returns to where they were after signing in again. |

## Screenshots

![Landing page](docs/screenshots/landing.png)

![Job tracker: applications by stage, follow-up reminders and the resume sent](docs/screenshots/jobs.png)

<p align="center">
  <img src="docs/screenshots/design.png" width="62%" alt="Design step: template, colour, font and section order" />
  <img src="docs/screenshots/mobile.png" width="22%" alt="Mobile preview" />
</p>

![Dashboard](docs/screenshots/dashboard.png)

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React 19 with the React Compiler, Vite 7, Tailwind CSS v4, React Router 7 |
| State and data | Redux Toolkit, React Hook Form, Axios |
| UI | `@dnd-kit` (drag and drop), `react-to-print` (PDF), Sonner (toasts), Lucide icons |
| Quality | ESLint, Vitest, GitHub Actions CI (lint, test, build) |
| Backend (separate) | Node.js, Express, MongoDB / Mongoose, JWT, Google OAuth, Razorpay |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Pages & step forms] -->|local state| Draft[(Resume draft)]
    Draft --> Preview[Live A4 preview<br/>templates/*]
    Draft -->|useAutosave<br/>debounced + ordered| Service[cvService]
    Preview -->|react-to-print| PDF[[Text-based PDF]]
    Service --> Axios[api.js<br/>token + 401 interceptors]
  end
  Axios -->|REST / JSON| API[Express API]
  API --> DB[(MongoDB)]
```

### Key design decisions

- **Content and design are separate.** A resume is `{ basic, experience[], education[], projects[], skills[], certificates[], settings }`. Templates are pure components of that data, so adding a template is one file plus one registry entry ([src/templates](src/templates)).
- **Old data is normalised, not migrated.** [`normalizeContent`](src/lib/resume.js) turns any stored shape, including resumes written by earlier versions, into the current one.
- **One HTTP client.** [`src/lib/api.js`](src/lib/api.js) attaches the token and handles expired sessions in one place. Components call [`cvService`](src/lib/cvService.js) and never build URLs or headers themselves.
- **One design system.** Colours, fonts and animations are theme tokens in [`src/index.css`](src/index.css); buttons and inputs share recipes in [`styles.js`](src/Components/ui/styles.js).
- **No `alert()`.** Errors and confirmations use toasts and an accessible `<dialog>`-based confirm modal.
- **Route-level code splitting.** The landing page loads without the editor bundle.

## Project structure

```
src/
├── Components/
│   ├── auth/            # AuthLayout, PasswordInput, GoogleButton
│   ├── resume/          # ResumeDocument (A4 page), ScaledPreview, thumbnails, print hook
│   └── ui/              # Field, TagInput, ConfirmDialog, Drawer, Menu, ScoreRing, Logo, Spinner, style recipes
├── Pages/
│   ├── Editor/          # Editor page, one component per step, Review and Job match panels
│   ├── Home/            # Landing page, one file per section
│   ├── Jobs/            # Job tracker: board, add/edit drawer
│   ├── Dashboard.jsx  Build.jsx  Payment.jsx  NotFound.jsx  GoogleCallback.jsx
├── templates/           # Classic, Modern, Minimal + shared section renderers
├── hooks/               # useAutosave, useHistory (undo/redo), useClickOutside, useDropdown, useScrolled
├── lib/                 # api client, cvService, resume model, review, keywords, jsonResume, jobs, session
├── store/               # Redux Toolkit store + user slice
└── routes/              # Protected / public route guards
```

## Getting started

Requires Node.js 20 or later.

```bash
git clone https://github.com/Mustaqim-Alam/CV-Bilder-MERN-Project.git
cd CV-Bilder-MERN-Project
npm install
cp .env.example .env   # then point VITE_API_URL at your API
npm run dev
```

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the Express API, without a trailing slash, e.g. `http://localhost:5000` |
| `VITE_RAZORPAY_KEY_ID` | Razorpay public key (only needed for the Pro checkout) |

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |

## Deploying to Vercel

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import this repository.
2. Vercel detects Vite. Keep the defaults: build command `npm run build`, output directory `dist`.
3. Under **Environment Variables**, add `VITE_API_URL` with your deployed API's URL.
4. Deploy.

[`vercel.json`](vercel.json) sends every path to `index.html`, so refreshing a page such as `/dashboard` works.
After the first deploy:

- add the Vercel URL to your API's CORS allowed origins;
- make `og:image` in [`index.html`](index.html) a full URL (`https://<your-app>.vercel.app/og-image.png`) so link previews show the image;
- put the live URL at the top of this README.

Without a running API, the landing page and the guest builder at `/build` still work; sign-up, sign-in and
PDF download need the API.

## API contract

The frontend needs an API that implements these endpoints. Every endpoint except register, login and Google
expects `Authorization: Bearer <token>`.

| Method | Endpoint | Request body | Response |
|---|---|---|---|
| `POST` | `/auth/register` | `{ username, email, password, contact? }` | `{ token, user }` |
| `POST` | `/auth/login` | `{ identifier, password }` (`identifier` is a username or an email) | `{ token, user }` |
| `GET` | `/auth/dashboard` | | `{ user }` (the current user) |
| `GET` | `/cv` | | `{ cvs: [{ _id, title, content, updatedAt }] }` (only the user's own) |
| `POST` | `/cv` | `{ title, content, template }` | `{ cv }` |
| `GET` | `/cv/:id` | | `{ cv }`; 404 if it isn't the user's |
| `PUT` | `/cv/:id` | `{ title, content, status }` | `{ cv }` |
| `DELETE` | `/cv/:id` | | any 2xx |
| `GET` | `/auth/google` | | Optional. Google sign-in; on success redirect to `<frontend>/auth/google/callback?token=<jwt>` |
| `POST` | `/payment/create-order`, `/payment/verify` | | Optional. Razorpay (Pro, not linked in the UI yet) |

Rules the frontend relies on:

- **Errors** are JSON `{ message }`; the message is shown to the user.
- **401** means the token is missing, invalid or expired; the frontend signs the user out.
- **`content`** is stored as-is (e.g. a Mongoose `Mixed` field). The frontend owns its shape.
- **CORS** must allow the frontend origin with `credentials: true`.
- **JSON body limit** should be at least `2mb` (Express defaults to 100 kB, too small for imported resumes).

## Roadmap

- [x] ATS keyword match: paste a job description and see which keywords are missing
- [x] Unit tests for the resume logic (Vitest) and GitHub Actions CI (lint, test, build)
- [ ] AI bullet rewriter: turn duties into quantified achievements
- [ ] Public share links with view counts
- [ ] Pro tier: premium templates and AI features behind Razorpay
- [ ] TypeScript, component tests (Testing Library), Playwright end-to-end tests
- [ ] httpOnly-cookie sessions with refresh tokens

## Author

Built by [Mustaqim Alam](https://github.com/Mustaqim-Alam).
