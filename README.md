# A student's guide to preparing for the case method

A guide for MBA and EMBA students to prepare each assigned case before class through close reading, analysis, and discussion notes. Learners make an investment recommendation for Warby Parker, examine evidence, respond to an objection, experience an authored discussion, and finish with a debrief, a reading-process recap and sample preparation notes. The practice exercise is complete in the app; students repeat the preparation process for each case in their course.

- [Open the exercise](https://kamg89.github.io/case-method-guide/)
- [Admin preview](https://kamg89.github.io/case-method-guide/#instructor/preview), after instructor sign-in
- [Instructor sign-in](https://kamg89.github.io/case-method-guide/#instructor/login)
- [Operating guide](docs/OPERATIONS.md)
- [Sources and instructional assumptions](docs/SOURCES.md)
- [Verification and timing](docs/VERIFICATION.md)

The completion screen asks students to download and print a one-page [case preparation checklist](public/downloads/case-preparation-checklist.pdf). It covers reading, analysis, notes, preparation with teammates, and class discussion.

The eight stages are divided into short pages. Responses save automatically. Students use their roster email as their access code, with no password, accept an honor-code agreement at sign-in, and can resume unfinished work on another device. After submission, students see completion and general preparation materials, without saved answers or scores. Required checkpoints, the preparation-notes acknowledgment, and AI disclosure determine completion; no automated grade or instructor approval is needed. AI assistance is allowed with disclosure.

The public repository contains code and original instructional material. Student records and credential hashes live in a separate Supabase project. Roster emails, private instructor access codes, exports, source attachments, and local configuration are excluded from the repository. Instructor email sign-in opens a password prompt; the private admin code remains a backup. Acceptance dates and terms versions are visible only to the instructor. The private admin preview keeps optional trial answers in memory and creates no student records.

## Run locally

Node 24 and npm are required.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://127.0.0.1:4173/case-method-guide/`. A configured backend is required for student sign-in and the private admin preview. Set `VITE_API_URL` to the dedicated Edge Function URL in the operating guide. This URL is public configuration, not a secret.

```sh
npm test
npm run build
```

GitHub Actions runs the tests and production build before deploying `dist/` to GitHub Pages. Backend changes are deployed separately, with a project identity guard. Never put a Supabase service key in a `VITE_` variable.

## Structure

- `src/`: React interface, authored case, page sequence, saving and instructor controls.
- `shared/lesson.ts`: lesson version, requirements and validation shared with the backend.
- `supabase/`: project lock, scoped SQL migration and Edge Function.
- `tests/`: validation, real Postgres behavior through PGlite, API authorization and deployment isolation.
- `scripts/test-api.mjs`: opt-in live checks using disposable synthetic records.

Designed for 20–25 minutes, with a 24-minute activity budget. Actual learner timing remains unvalidated until piloted. This is an independent instructional exercise, with no affiliation with Harvard or Warby Parker. Fonts are distributed under their licenses in `public/licenses/`.
