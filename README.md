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
    <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" alt="Express 5" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose_9-47a248?logo=mongodb&logoColor=white" alt="MongoDB with Mongoose" />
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

This repository holds the whole MERN app: the **React frontend** at the root and the **Node.js / Express /
MongoDB API** in [`server/`](server) (see the [API contract](#api-contract) below).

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
| Backend ([`server/`](server)) | Node.js 22, Express 5, MongoDB with Mongoose, JWT, bcrypt, Google OAuth, Helmet, rate limiting |
| Quality | ESLint, Vitest (frontend), `node:test` against a real MongoDB (API), GitHub Actions CI |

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
  Axios -->|REST / JSON + JWT| API
  subgraph Server [server/]
    API[Express routes<br/>auth, cv, jobs] --> Models[Mongoose models<br/>User, Cv, Job]
  end
  Models --> DB[(MongoDB)]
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

server/
├── src/
│   ├── index.js         # Connects to MongoDB and starts listening
│   ├── app.js           # Express app: security headers, CORS, JSON, routes, errors
│   ├── config.js        # Every environment variable, read and checked in one place
│   ├── routes/          # auth (sign-up, login, Google), cv, jobs
│   ├── models/          # User, Cv, Job (Mongoose)
│   └── lib/             # JWT + requireAuth, errors as { message }, owner checks
└── test/                # API tests (node:test) against a real MongoDB
```

### How the API keeps data safe

- **Passwords** are hashed with bcrypt and never leave the server. A wrong password and an unknown account get the same answer, after the same amount of work.
- **Ownership** is checked on every resume and job: someone else's id answers 404, exactly like a missing one.
- **Only known fields** are saved, so a request can't change who owns a document.
- **Login attempts** are limited to 20 failures per 15 minutes from one address.
- **CORS** allows only the frontend's address, and answers are never cached.

## Getting started

Requires Node.js 22 or later and MongoDB, either installed locally or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
git clone https://github.com/Mustaqim-Alam/CV-Bilder-MERN-Project.git
cd CV-Bilder-MERN-Project

# 1. The API, on http://localhost:5000
cd server
npm install
cp .env.example .env   # set MONGODB_URI and JWT_SECRET
npm run dev

# 2. The frontend, on http://localhost:5173 (in a second terminal)
cd ..
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000
npm run dev
```

### Frontend settings (`.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the API, without a trailing slash, e.g. `http://localhost:5000` |
| `VITE_RAZORPAY_KEY_ID` | Razorpay public key (only needed for the Pro checkout) |

### API settings (`server/.env`)

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/inkfolio` or an Atlas `mongodb+srv://` URL |
| `JWT_SECRET` | Long random value that signs login tokens (32+ characters in production) |
| `CLIENT_URL` | The frontend's address; several can be given, comma-separated. CORS allows only these. |
| `PORT` | Defaults to `5000` |
| `JWT_EXPIRES_IN` | How long a login lasts. Defaults to `7d` |
| `API_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional. Turn on "Continue with Google"; add `<API_URL>/auth/google/callback` as the redirect URI in Google Cloud |

### Scripts

| Where | Script | What it does |
|---|---|---|
| root | `npm run dev` | Start the frontend dev server |
| root | `npm run build` | Production build into `dist/` |
| root | `npm run preview` | Serve the production build locally |
| root | `npm run lint` | ESLint, for the frontend and the API |
| root | `npm test` | Frontend unit tests (Vitest) |
| `server/` | `npm run dev` | Start the API and restart it when a file changes |
| `server/` | `npm start` | Start the API |
| `server/` | `npm test` | API tests. They need MongoDB on `127.0.0.1:27017` (or set `TEST_MONGODB_URI`) and use their own `inkfolio_test` database, deleted afterwards. |

## Deploying

### 1. Database: MongoDB Atlas

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, add a user with a password.
3. Under **Network Access**, allow `0.0.0.0/0` (free hosts have no fixed address).
4. Copy the connection string and add the database name: `mongodb+srv://<user>:<password>@<cluster>/inkfolio`.

### 2. API: Render

[`render.yaml`](render.yaml) describes the API for [Render](https://render.com).

1. On Render, choose **New → Blueprint** and pick this repository.
2. Paste the Atlas connection string as `MONGODB_URI`. `JWT_SECRET` is generated for you, and `CLIENT_URL`
   is already set to the live frontend.
3. Deploy, then open `https://<your-api>.onrender.com/health`. It should answer `{"ok":true}`.

Free Render services sleep when idle and take up to a minute to wake. The frontend calls `/health` when it
loads, so the API is usually awake by the time someone signs in.

### 3. Frontend: Vercel

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import this repository.
2. Vercel detects Vite. Keep the defaults: build command `npm run build`, output directory `dist`.
3. Under **Environment Variables**, add `VITE_API_URL` with the Render URL, e.g. `https://inkfolio-api.onrender.com`.
4. Deploy.

[`vercel.json`](vercel.json) sends every path to `index.html`, so refreshing a page such as `/dashboard` works.
If the frontend's address changes, update `CLIENT_URL` on Render to match.

Without a running API, the landing page and the guest builder at `/build` still work; sign-up, sign-in and
PDF download need the API.

## API contract

[`server/`](server) implements these endpoints. Every endpoint except register, login, Google and health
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
| `DELETE` | `/cv/:id` | | `204` |
| `GET` | `/jobs` | | `{ jobs: [{ id, company, role, status, …, history }] }` (only the user's own) |
| `POST` | `/jobs` | a job's fields | `{ job }` |
| `PUT` | `/jobs/:id` | the fields to change | `{ job }` |
| `DELETE` | `/jobs/:id` | | `204` |
| `GET` | `/auth/google` | | Google sign-in; on success redirects to `<frontend>/auth/google/callback?token=<jwt>` |
| `GET` | `/health` | | `{ ok: true }` while the database is connected |
| `POST` | `/payment/create-order`, `/payment/verify` | | Razorpay, for a future Pro tier. Not in `server/` yet, and not linked in the UI. |

Rules the frontend relies on:

- **Errors** are JSON `{ message }`; the message is shown to the user.
- **401** means the token is missing, invalid or expired; the frontend signs the user out.
- **`content`** is stored as-is (a Mongoose `Mixed` field). The frontend owns its shape.
- **CORS** allows the frontend origin with `credentials: true`.
- **JSON body limit** is `2mb` (Express defaults to 100 kB, too small for imported resumes).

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
