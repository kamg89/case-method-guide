# Operating guide

## Give students access

1. Open the [instructor workspace](https://kamg89.github.io/case-method-guide/#instructor/login). Enter your registered instructor email, select **Continue**, and enter your password in the popup. Your email and password are in the local `.private/Instructor access.txt` file. The expandable **Use my private admin code instead** option retains your existing backup code. Neither password nor code is in GitHub.
2. Create a cohort. A deadline is optional and informational.
3. Expand **Roster email access** and select **Enable roster email access**. Students will use their roster email as their access code, without a password.
4. Expand **Add students and manage access**. Import a CSV with the headers `student_id,display_name`, using each student's roster email as `student_id`. Emails are trimmed and lowercased. The import is transactional; invalid or duplicate rows reject the whole import. Import up to 200 rows at once, with a maximum of 500 students per cohort.
5. Give students the [student address](https://kamg89.github.io/case-method-guide/#login) through your course communications. Students enter their own roster email and select **Continue**. The server checks for one active roster match before showing the participation terms. Unlisted students stay on the email screen. Students read the terms and check the agreement before selecting **Agree and sign in**. The server checks the roster again before starting a session. The guide does not verify who owns the email account.
6. Students complete all eight stages, required responses, the preparation-notes acknowledgment and AI disclosure. After submission, the student interface and API show completion without saved answers, confidence changes, scores or instructor reviews. General checklist, sample notes and debrief remain available. Students can download their own notes before submitting. Instructor review is optional for completion.

The initial EMBA roster is stored only in the private local setup file and dedicated database, not in this repository. All 18 supplied email logins were checked before the honor-code release, without creating learner attempts. No honor-code acceptance was submitted on their behalf. Email-only access permits impersonation before completion; the instructor explicitly selected this simpler access method after considering that limitation. Reopening a submission makes its saved responses available through that student's login again.

Example roster (synthetic):

```csv
student_id,display_name
student.one@example.test,Sample Student One
student.two@example.test,Sample Student Two
```

Keep each email in only one enabled cohort. If an email has active access in multiple enabled cohorts, sign-in rejects the ambiguous match. Revoke its access in the older cohort before reusing it. Individual-code access remains supported by the API for legacy cohorts without email access; it is not offered on the current student login page. Enabling email access blocks old individual codes for that cohort.

## Switch to student view

After instructor sign-in, select **Switch to student view**. This displays the student lesson with required responses, stage restrictions, feedback, Back, progress, and completion. It is a private test: answers stay in memory and create no roster entry, response, completion record, or activity event. The small admin banner lets you switch back to unrestricted preview or return to the instructor workspace. Students never see that banner.

Student view and unrestricted preview keep separate test answers and stage positions while switching between them. Switching returns to the first page of that mode's current stage. Reloading, signing out, or leaving for the dashboard clears the test. To test again from the beginning, reload. It does not simulate a student's network saves or cross-device resume.

## Preview the whole guide as admin

Sign in with your instructor email and password, or use the backup private code, then select **Preview all pages**. Both methods use the same instructor account and cohort ownership.

The preview verifies instructor access through the server's existing instructor-only `cohorts` operation. A student credential, missing/expired session, or changed client-side role label cannot authorize it. The old public `#demo` address now displays sign-in, and all public demo links and the local demo API have been removed.

Use the stage and page selectors to jump anywhere, including the completion screen. **View feedback** opens feedback without an answer. **Recommendation branch**, available in the comparison, challenge, and discussion stages, switches the store, digital, and staged recommendation branches. You may enter optional trial answers; preview responses stay in memory and never create student attempts, completion records, or timing events. Reloading starts a fresh preview. Returning from a hidden tab rechecks access and preserves the preview while authorization remains valid.

Students use their roster email as their access code and must satisfy the server-validated questions, checkpoints, preparation-notes acknowledgment, and disclosure. No database migration or backend change is needed for preview.

## Review, export and reopen

Each student record shows the latest honor-code acceptance date and terms version, including students who have signed in but not started. The public **Participation terms** link shows the terms. Acceptance is a personal commitment, not proof of identity or authorship. The server creates the session and acceptance receipt in one transaction; a failed acceptance cannot issue a student session. Sessions issued before the agreement was introduced must sign in again; saved work is preserved.

The roster shows not started, in progress, completed, and reviewed states. Open a student record to see responses, initial/final choices, confidence, stage activity, checkpoint snapshots, feedback/reference activity, and AI disclosure. Instructor notes stay private.

**Export CSV summary** provides completion, timing, choices, confidence, disclosure status, and the latest acceptance version/date. **Export full records** provides JSON with responses, snapshots, events, review notes, timing totals by stage, and all acceptance receipts. Both contain student information. Store them privately and keep them out of this repository. CSV text is escaped to limit spreadsheet formula injection.

**Reopen submission** allows editing while retaining earlier checkpoint snapshots. A first judgment remains preserved after its initial checkpoint; later recommendation fields capture reconsideration. Students must submit again. Review flags reset when reopened.

## Sharing a class with another instructor

Each instructor signs in with a separate credential. A database administrator can grant a second instructor full access to a specific class by linking the instructor credential ID and class ID in `cg_cohort_admins`. Check both IDs in the dedicated guide project. Keep emails, passwords and account setup statements out of source control.

Class admins can read private notes, export records, reopen submissions and delete the class. They see the same roster and student work as the owner. Access applies only to the classes assigned to that credential. New classes belong to the instructor who creates them.

To remove access to one shared class, remove just that instructor’s membership for that class. The server checks the membership on the next request. To disable the login entirely, revoke that credential and its sessions. If instructors shared a password, also change it for every remaining account that used it.

## Access recovery and sessions

The private instructor code and internal individual credentials contain 192 bits of randomness and are stored as SHA-256 hashes. The instructor password uses a random salt and PBKDF2-SHA256 with 600,000 iterations; plaintext is not stored in the database. There is no student password. Sessions expire after seven days. The browser stores session tokens in session storage; credentials and emails are never put in URLs.

Login limits allow 120 requests per network IP per ten-minute bucket, 15 student/backup-code exchanges per normalized email, and five password attempts per instructor email. Generic errors do not distinguish an unlisted email from revoked or ambiguous access. Limits support a class using one campus network.

Enabling email access creates a cohort-specific version marker; earlier sessions are invalidated on their next authenticated request, including a login that raced with activation. This does not alter the instructor credential or any other cohort. To restore a revoked student's access, open their record and select **Restore student access**. **Revoke access** blocks new logins and existing sessions without deleting work.

If the instructor password needs replacement, an authorized database administrator must hash it with `passwordHash` from `supabase/functions/case-guide/password.ts` and update only `password_hash` on the existing instructor row, then revoke sessions for that exact row. Keep the registered email, credential ID and backup code unchanged. Never put a plaintext password or its hash in a public migration.

If the instructor code is lost, use the private local copy first. If it must be replaced, an authorized database administrator must generate a new random code and update the hash on the **existing instructor credential row**. Preserve its ID because cohorts belong to that row. Revoke/delete sessions for that exact credential. Do not create an unrelated instructor row or run a bulk update. Share the new code privately. Never save plaintext credentials in SQL migration files, GitHub issues, Actions variables, or public logs.

## Navigation and signing out

The bar at the top shows position through the whole guide, including feedback pages: current page, total pages, and pages left after the current one. It reaches full completion only after the server acknowledges submission. Going back moves the position indicator back; it does not erase completed checkpoints. The saved lesson version determines the total.

**Open case & exhibits** is beside the stage number in the main lesson area. Exhibit references within the case also open the relevant exhibit in place. **Close** or Escape returns to the same page. No per-stage suggested minutes are displayed.

**Back** works between pages and across stage boundaries. On the first or completed screen it returns to the start. Completed student records remain closed to answer review. The top controls remain visible while scrolling, including on phones.

**Sign out** is available in the exercise, admin preview, dashboard, and signed-in home pages. Student sign-out first saves unfinished work. If it cannot sync, the student can stay and retry or explicitly sign out with a recovery draft on that browser. Drafts on one browser do not transfer to another device until saved. Sign-out requests server session revocation and clears the local session; if the service is unreachable, local sign-out still works and the server session expires under its existing policy.

## Saving and interrupted connections

Each edit autosaves after a brief pause. Unsynced responses are kept in local storage under that attempt ID, retried periodically and when connectivity returns. Keep the tab open until the status says **All changes saved**. Reload recovers unsynced responses on the same browser. Another device sees only server-saved work. Page position is saved locally; another device resumes at the saved stage and may need to move through its short pages.

A revision number prevents silent overwrites from concurrent tabs or devices. When newer server work exists, the app shows a comparison and offers a local draft download. Choose which responses to keep. If the server already completed the submission, the app shows completion and clears that attempt's local answer draft. Download personal notes before submitting if you want to keep them.

Completion appears only after server acknowledgment. A lost connection cannot create a false completion screen. Closing or clearing the browser before a failed save syncs can lose the local draft. Activity telemetry is best effort and is not queued indefinitely; missing intervals are not fabricated.

## Time and participation records

Elapsed time spans the first attempt creation through the latest save or submission, including breaks. Visible time estimates foreground intervals. Estimated active time also requires an interaction within two minutes. Quiet reading may be undercounted. Background periods are excluded from visible/active estimates.

The database keeps one record per attempt and 15-second wall-clock bucket, taking the greatest received duration rather than adding overlapping tabs. Partial, disjoint intervals in one bucket can be undercounted. The first stage recorded in a bucket receives its attribution. Client clocks and events are not proof of attention. Email-only access can allow another person to distort records. Nothing here identifies AI authorship. Use the actual reasoning and disclosure for a human participation review.

## Deletion and retention

Records remain until the instructor deletes the cohort. Export records you need first. In **Cohort settings**, deletion requires the exact cohort name. The backend verifies that the instructor owns or administers that class and deletes the selected cohort. Foreign keys remove its admin memberships, roster, student credentials/sessions, attempts, revisions, events, timing, reviews, and acceptance receipts. Other cohorts and instructor credentials remain. There is no in-app undo. Local drafts and previously downloaded exports are separate copies and must be handled separately.

Provider operational logs follow the providers' policies. The application does not collect webcam recordings, browsing history, raw keystrokes or IP addresses as student records. The login limiter stores a hash derived from the request IP; provider infrastructure may log IPs.

## Database isolation and deployment guardrails

| Item | Dedicated target |
|---|---|
| Organization | Kamfree, Free plan |
| Project | Case Method Guide |
| Project reference | `apyakpyzoealaxbvhqnn` |
| Region | `us-east-1` |
| Browser API | `https://apyakpyzoealaxbvhqnn.supabase.co/functions/v1/case-guide` |
| Application tables/functions | `public.cg_*` |

This is a separate database and service role from every other app. No existing course files or other projects' tables were used. The original migration creates only explicitly named `cg_` objects; its grants/revokes target those objects. It contains no schema drop, truncate, reset, wildcard table mutation, or organization-level operation.

All application tables have RLS enabled, with no browser access policies and no grants to `anon` or `authenticated`. Supabase's informational **RLS Enabled No Policy** notice is intentional: only the authenticated Edge Function uses the server-only service role. Every student operation derives the learner/attempt from its session, and the server checks the active instructor’s ownership or explicit membership for every class request. No client-supplied learner ID determines student data access. Privileged functions are inaccessible to browser roles. Inputs are validated, saves use atomic revision checks, and duplicate event IDs are ignored.

The Edge Function checks `SUPABASE_URL` against the dedicated project before creating a database client. Accidentally deploying it to another project fails closed. `scripts/deploy-backend.mjs` also checks the pinned project and refuses conflicting environment or CLI-link targets. It accepts no arbitrary arguments and can only deploy the `case-guide` function. It cannot reset a database or pause/delete a project.

```sh
node scripts/deploy-backend.mjs --check
node scripts/deploy-backend.mjs
```

Supabase CLI authentication is required. Custom code/session authentication is why Supabase JWT verification is disabled for this one function. This does not make application operations anonymous; only `health`, email routing through `beginLogin`, credential exchange through `login` / `emailLogin` / `instructorLogin` / `adminPasswordLogin`, and CORS preflight are public. `beginLogin` returns only an instructor/student routing hint and does not establish a session or expose roster records.

For future SQL changes: inspect the project name and reference, review a new additive migration, test against local PGlite or a disposable database, and apply it only to `apyakpyzoealaxbvhqnn`. Do not use `supabase db reset`, an unverified `--linked` target, or credentials from another app. Do not reapply the already-installed initial migration. Schema migrations are not run by GitHub Actions. Existing migrations are immutable.

The frontend's GitHub Actions variable `VITE_API_URL` is the public endpoint above. Frontend deployment needs no database/service-role secret. A push to `main` tests, builds and publishes GitHub Pages. A failed build does not replace the existing site. New attempts use `warby-2024-v5` (20–25 minutes, 30 short reading/task/feedback screens). Existing version 3 and 4 attempts resume their preserved lesson and completion requirements. Version 5 replaces the store-count calculation with gross-margin change, and replaces the extra written transfer reflection with a reading recap and sample preparation notes. The frontend and server select response rules by the saved version. A cached older client must reload before saving a new version 5 attempt. Future changes must preserve old implementations or provide a deliberate migration; never silently reinterpret saved responses.

## Free service availability and paused companion apps

The dedicated project was created on October 24, 2026 after a fresh quote of **$0 per month**. No paid add-ons or database branches were enabled. GitHub Pages serves this public repository under GitHub Free's public-repository offering. Quotas and product terms can change; review dashboards before a large cohort. [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

As authorized, **Sidecar Classroom was paused** to free the project slot. Its database-backed features remain unavailable while paused. Its tables were not changed or deleted. Restoring it may require freeing another project slot or changing the plan; do not pause this app while students are working without planning for the outage.

On December 2, 2026, the owner authorized pausing **SiteMarker Companion** (`xjhqcpicsbanqcktnlnx`) to restore Case Method Guide after inactivity. SiteMarker database features are unavailable while paused; its database and records were not modified. Credentia Accounting was not changed. The organization remained on Free.

Supabase Free projects with low activity over a seven-day period may be paused. Current documentation allows restoring a paused project for up to **one year after pausing**. Resume from its dashboard within that window; do not treat pausing as indefinite archival storage. Export important records and check service availability before assignment. The public landing page may load while the backend is paused, but student sign-in, admin preview authorization, and server saves will be unavailable. No paid upgrade or artificial keep-alive automation has been configured. [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)

For support, check Edge Function logs, migration history and the project's security/performance advisors. The public health operation verifies function availability but does not prove database readiness; a synthetic student login/save is a stronger pre-assignment check.

## Updating the printable checklist

Edit `src/checklist.json`, which also supplies the checklist in the downloadable learning summary. Run `python3 scripts/build-checklist.py` with ReportLab installed to regenerate `public/downloads/case-preparation-checklist.pdf` and the worked example `public/downloads/sample-case-preparation-notes.pdf`. Edit `src/sample-notes.json` for the example. The script refuses to create content that exceeds one page, preserves 11.5 pt body text for the checklist and 11 pt for the sample, and uses deterministic PDF metadata. Commit the source and PDF together. Normal app builds use the committed PDF and need no Python packages.

After editing, confirm that the PDF has one page and render it for visual inspection. Check that the completion screen's download and open-to-print links resolve under the GitHub Pages base path. The PDF contains no student information and is public. Students choose Print from their PDF viewer; the app does not open a print dialog automatically or require proof of printing.

Students can print their own practice responses or download them as plain text from the notes review page before submission. The print window supports the browser’s Save as PDF option. Those notes are private student content; they are never written into public app assets.

The access migrations add only `cg_class_access`, `cg_sessions.class_version`, an index on `cg_learners.external_id`, and an explicit per-cohort `email_only` setting. They do not modify existing responses or other apps. Their filenames match the recorded hosted versions. `cg_class_access` has RLS and no browser grants. Its legacy password-hash field is nullable, unused by email access, and cleared when email access is enabled; class configuration is excluded from exports.

The instructor email and password migrations protect the sign-in details in `cg_credentials`. Instructor sign-in requires a password or a matching backup code. The `cg_instructor_cohorts` view uses the caller’s database permissions and filters out revoked and student credentials. Only the server can read this view through the Data API.

## Updating participation terms

The published text and version live in `shared/login-terms.ts`. Treat published versions as immutable. For a substantive revision, preserve the previous text in an archive and publish a new version. The server requires explicit acceptance of the current version; existing student sessions must sign in again. Receipt dates are generated by the database, and logout does not erase them. Retention and cohort deletion apply to receipts as well as exercise records.
