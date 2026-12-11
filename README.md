# CareerMaker — ATS-friendly resume builder

A full-stack (MERN) resume builder with a **live A4 preview**, **three ATS-friendly templates**, **debounced autosave** and **free text-based PDF export**.

This repository is the **React frontend**. It talks to a Node.js / Express / MongoDB REST API (auth, resumes, payments).

![Editor with live preview](docs/screenshots/editor.png)

## Features

| | |
|---|---|
| **Live A4 preview** | The resume renders at real A4 size (210 × 297 mm), scaled to fit, with dashed guides where the PDF will break onto a new page. |
| **3 templates, 7 accents, 2 fonts** | Classic, Modern (two-column) and Minimal. Switching is instant because content and design are stored separately. |
| **ATS-friendly PDF export** | Export uses the browser's print engine, so the PDF contains real, selectable text (no screenshots or canvas) that applicant tracking systems can parse. The file is named after the user. |
| **Debounced, ordered autosave** | Typing updates local state instantly; changes are saved 800 ms after the user stops. Saves run one at a time, so an older response can never overwrite newer text. Failed saves keep the change and offer a retry. |
| **Drag-and-drop section order** | Reorder or hide sections with `@dnd-kit`. Keyboard reordering is supported too (Space + arrow keys). |
| **Resume review** | A live 0–100 score with checks recruiters and ATS filters commonly flag (missing contact details, unquantified bullets, weak phrases), each linking to the step that fixes it. |
| **Job match** | Paste a job description to see which skills and terms the resume is missing, and add missing skills in one click. Runs entirely in the browser. |
| **Undo / redo** | Ctrl+Z / Ctrl+Shift+Z across the whole resume; quick bursts of typing are undone together. |
| **JSON import / export** | Import and export in the open [JSON Resume](https://jsonresume.org/schema) format, so your data is never locked in. |
| **Guided editor** | Step-by-step forms with writing tips, collapsible entries, move up/down, "I currently work here", and tag inputs for tech stacks. |
| **Responsive** | Side-by-side editor on desktop; Edit / Preview tabs on mobile. |
| **No sign-up to start** | Anyone can build a resume at `/build`; it is kept in the browser. An account is only needed to download the PDF. After signing up, the draft moves into the account and the download continues. |
| **Auth** | Email/password and Google OAuth. Expired sessions are detected centrally and the user is sent back to where they were after signing in again. |

<p align="center">
  <img src="docs/screenshots/design.png" width="62%" alt="Design step: template, colour, font and section order" />
  <img src="docs/screenshots/mobile.png" width="22%" alt="Mobile preview" />
</p>

![Dashboard](docs/screenshots/dashboard.png)

## Tech stack

**Frontend:** React 19 (with React Compiler), Vite 7, Tailwind CSS v4, Redux Toolkit, React Router 7, React Hook Form, Axios, `@dnd-kit`, `react-to-print`, Sonner, Lucide icons
**Backend (separate repo):** Node.js, Express, MongoDB / Mongoose, JWT, Google OAuth, Razorpay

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
- **Old data is normalised, not migrated.** [`normalizeContent`](src/lib/resume.js) turns any stored shape, including resumes written by earlier versions, into the current one: it adds stable item ids and fills in default settings and section order.
- **One HTTP client.** [`src/lib/api.js`](src/lib/api.js) attaches the token and handles expired sessions in one place. Components call [`cvService`](src/lib/cvService.js) and never build URLs or headers themselves.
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
│   ├── Dashboard.jsx  Home.jsx  Payment.jsx  NotFound.jsx  GoogleCallback.jsx
├── templates/           # Classic, Modern, Minimal + shared section renderers
├── hooks/               # useAutosave, useHistory (undo/redo), useClickOutside, useDropdown, useScrolled
├── lib/                 # api client, cvService, resume model, review, keywords, jsonResume, session
├── store/               # Redux Toolkit store + user slice
└── routes/              # Protected / public route guards
```

## Getting started

```bash
git clone https://github.com/Mustaqim-Alam/CV-Bilder-MERN-Project.git
cd CV-Bilder-MERN-Project
npm install
cp .env.example .env   # then point VITE_API_URL at your API
npm run dev
```

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the Express API, e.g. `http://localhost:5000` |
| `VITE_RAZORPAY_KEY_ID` | Razorpay public key (only needed for the Pro checkout) |

Scripts: `npm run dev` · `npm run build` · `npm run preview` · `npm run lint` · `npm test` (Vitest)

### API contract used by the frontend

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

- [x] **ATS keyword match:** paste a job description and see which keywords are missing
- [ ] **AI bullet rewriter:** turn duties into quantified achievements
- [ ] **Public share links** with view counts
- [ ] **Pro tier:** premium templates and AI features behind Razorpay
- [x] Unit tests for the resume logic (Vitest) and GitHub Actions CI (lint, test, build)
- [ ] TypeScript, component tests (Testing Library), Playwright E2E
- [ ] httpOnly-cookie sessions with refresh tokens
