# Verification and timing

Verification history through December 14, 2026. The latest release checks are recorded in the final section. Automated and live API tests use disposable synthetic learners; the production roster and student work remain private.

## Checks

- Unit and Postgres-backed tests cover required responses, disclosure, malformed inputs, CSV quoting, atomic revision conflicts, checkpoint snapshots, timing deduplication, transactional imports, code/session rotation, browser-role denials, RLS, completed-attempt locks, reopening and deletion cascades.
- Handler tests exercise authentication, unauthorized origins, student/instructor separation, cross-instructor ownership, stage skipping, stale requests and submission validation against a real local Postgres engine through PGlite.
- Live API checks cover separate student records, completion, duplicates, timing, reviews, exports, reopening and revocation. The synthetic cohort is removed afterwards.
- Deployment tests reject a different project target. The Edge Function checks the dedicated project before creating its database client.
- Browser walkthrough covers all eight stages, factual and calculation feedback, keyboard-accessible native controls, saved responses, page navigation, case reference access, debrief, reflection and acknowledged completion. The original long stage screens were replaced with short pages and separate feedback screens. On the same browser, reload restores the short-page position.
- Phone-sized (390 px) and desktop layouts were visually reviewed. Headings receive focus after navigation; native fieldsets, labels, radio groups, selects, tables and a modal dialog provide accessible structure. No drag-only interaction is required. Measured contrast: maroon/white 9.79:1, primary text/warm white 13.56:1, secondary text/warm white 5.56:1. This is a manual accessibility review, not an independent screen-reader certification.
- The public bundle contains no privileged keys, private instructor/student codes, exports, handbook or screenshots.

## Duration

The current authoring budget is 1 + 6 + 2 + 3 + 4 + 2 + 3 + 3 = **24 minutes**. A structured pacing review assigns time to reading, calculations, written responses, comparisons and reflection. There is no countdown or minimum time gate. The short pages do not add work beyond the eight stages.

The mechanical browser walkthrough verifies function, not learner thinking speed. **Actual learner timing is unvalidated until piloted.** Pilot with MBA and EMBA learners, record elapsed/visible estimates alongside participant feedback, and revise the text or prompts if typical completion falls outside 20–25 minutes. Do not represent the suggested duration as a measured student result.

## Practical limits

Credential possession is not identity verification. Client activity is an estimate and may be incomplete or manipulated. The app cannot prove attention or identify AI authorship. Autosave protects responses only after local storage or server acknowledgment; clearing browser storage can erase unsynced drafts. Another device resumes server-saved responses at stage level. Provider outages, free-tier pausing and quotas can interrupt live sign-in and saving. Written reasoning is not automatically graded.

## Lesson revision 2

The landing page now names the case method explicitly and contains only a definition, purpose and start action, with quiet utility links. The case preview and marketing sections were removed. The lesson adds an opening contribution, more plausible alternatives with choice-specific feedback, more demanding evidence/criteria prompts, and a discussion-preparation checklist. Existing database records and schema are unchanged; a read-only check found no live attempts before the version change.

## Lesson revision 3

The lesson begins by defining a case, explaining what case learning does, and showing the route through the exercise. It asks no academic question in the introduction. Students read the complete seven-part narrative and exhibits before describing the decision maker, choice and stakes. They frame the decision before recording an initial position. The second-reading strategy check now appears in the closing review.

The case is a 949-word original narrative centered on Dave Gilboa. Its decision review is an explicitly labeled instructional construction. Each narrative page contains 131–142 words. Exhibit 3 presents competing proposals rather than supplying an analysis template. Page transition buttons name the next stage.

Regression checks verify this sequence and that the initial-position lock occurs after decision framing, in both the interface and server. The lesson version is `warby-2024-v3`. A read-only check found no live attempts before this revision. No SQL migration is needed.

Revision 3 verification passed: 36 automated tests, production build, a complete browser walkthrough, saved-page/response recovery after reload, and the live API suite with incremental stage responses. The live check confirms that students can enter their first position after reading and that the server rejects later changes to that preserved position. Synthetic test records were deleted. The revised opening was reviewed at desktop and 390 px widths.

## Concepts and prompt clarification, October 25, 2026

The introduction explains learning concepts, frameworks and theories through cases. A short theory page precedes comparison, and the existing written activities apply the resource-based view, an original comparison framework, and opportunity cost. Reflection and the reusable checklist explicitly transfer these ideas to other cases. The case narrative is unchanged.

Prompts distinguish writing a question from writing an explanation. Decision framing asks for one question and no proposed solution. The discussion reply explicitly ends with one question. Constraint, initial position, opening contribution and reflection instructions specify the required output and sequence.

This is a compatible instructional update within lesson version 3: response keys, validation, checkpoints and saved attempts remain unchanged. No database or backend deployment is required. The estimated duration is 45 minutes; learner timing still requires a pilot.

The updated sequence completed in a browser walkthrough. The question-writing and discussion-reply instructions were checked in context. Framework teaching and its application occupy separate short pages. The revised pages were reviewed at 1280 by 720 and 390 px width, and the production build passed. Existing automated checks still cover all response fields and checkpoints.

## Student preparation purpose, October 25, 2026

The title now identifies the audience and purpose: "A student's guide to preparing for the case method." The landing page, opening route, reading and analysis guidance, discussion preparation, debrief, reflection, and completion screen explain that students use this process for each assigned case before class. The downloadable checklist separates preparation from actions during and after discussion. The practice exercise still finishes in the app.

This copy and layout update preserves the case narrative, response keys, checkpoints, lesson version, and database. All 36 automated tests pass. The production build passes. The landing page was reviewed on desktop and at 390 px width with no horizontal overflow, and the completion guidance was checked with an existing synthetic demonstration.

## Printable final takeaway, October 25, 2026

The completion screen now leads with a prompt to download and print the one-page case preparation checklist. Personal summary and debrief remain available in expandable sections. The PDF and the learning summary share their checklist text through `src/checklist.json`. The PDF generator preserves readable body text and refuses content that would exceed one page.

The generated PDF was rendered and visually inspected. Text extraction confirmed one US Letter page and all 12 points, with 11.5 pt body text. A completed synthetic demonstration displayed the new print prompt, and its download control produced the expected PDF. Desktop and 390 px layouts were reviewed. All 36 existing tests and the production build pass. Completion rules, learner records, lesson version, and the database are unchanged.

## Prior learning clarification, October 25, 2026

Removed the assignment-check item and the opening reference to instructor preparation questions. The checklist now has 11 points. Its concepts item asks students to connect evidence to relevant ideas they have already learned and expect the case and discussion to introduce new ideas. The landing page, introductory route, and theory-page preparation guidance use the same distinction. The regenerated PDF remains one page with 11.5 pt body text; all checklist text passed extraction checks and the rendered page was visually reviewed. All 36 tests and the production build pass.


## Private admin preview, October 25, 2026

Public demo links and the local demo API are removed. The old demo address displays sign-in. The existing instructor credential also opens a server-authorized admin preview; no additional credential, SQL migration, or backend change is required. The preview uses a separate in-memory controller with no student save, activity, or completion requests.

A browser walkthrough advanced through all 75 lesson and feedback screens with no answers and reached the printable checklist. Direct stage/page navigation, return from completion, and all three recommendation objections were checked. Unauthenticated preview requests display sign-in. Regression tests reject student requests carrying forged admin/preview flags and verify that the authorization check creates no learner records. The live API suite passed student separation, all checkpoint requirements, conflicts, duplicates, timing, review, exports, reopening, and code revocation; its synthetic cohort was deleted. Desktop and 390 px layouts were reviewed with no horizontal overflow. All 38 automated tests and the production build pass.


## Final teaching and editorial review, October 25, 2026

Reviewed the full narrative, all prompts and alternatives, authored feedback, recommendation branches, exhibits, debrief, and printable takeaway. The narrative and sequence remain intact. Small wording changes make the standard for a defensible judgment explicit before students choose, while preserving the requirement for accurate facts and calculations. The debrief accepts all three investment priorities when supported, without suggesting that every argument is equally strong or that a pilot is always the safest answer.

| Exercise | Purpose of the response |
|---|---|
| First reading and decision question | Distinguish understanding the situation from choosing a solution; turn a general concern into a question about an action and objective. |
| Constraint, uncertainty, and first position | Separate limits from unknowns and record a tentative view that later analysis can test. |
| Evidence classification and growth calculations | Distinguish facts, interpretations, and assumptions; avoid treating company growth as proof of an investment's return. |
| Criteria and arguments for each option | Apply concepts to evidence, compare fairly, and consider an alternative before committing to a recommendation. |
| Opportunity cost and objection | Explain what the choice sacrifices and identify evidence that could weaken it. |
| Reflection on the initial position | Explain why the analysis supports keeping or changing a view; the original explanation is available beside the prompt. |
| Opening contribution and simulated exchange | Make an argument others can examine, respond to an inference, and ask a question that advances discussion. |
| Transfer checks and final reflection | Reuse the preparation process and explain a concept's usefulness and limits in another case. |

The fact category now explicitly includes calculations from supplied figures. The staged-investment prompt asks for an argument on the same basis as the store and digital prompts. Discussion reflection allows clarification as well as revision. Final reflection feedback addresses that reflection's actual task. No response keys, requirements, lesson version, credentials, database, or backend changed.

Rechecked the numerical exhibits, company history, management claims and case-date cutoff against the [2023 annual filing](https://www.sec.gov/Archives/edgar/data/1504776/000150477624000006/wrby-20231231.htm) and its [filing record](https://www.sec.gov/Archives/edgar/data/1504776/000150477624000006/0001504776-24-000006-index.html). The stated figures and calculations agree. The case's investment review and proposals remain explicitly instructional constructions.

Editorial judgment: ready for student use. The questions require case-specific reasoning and serve the stated learning aims. That judgment does not establish measured learning gains, attention, or completion time. The first learner group should still validate the 30–45-minute pacing estimate.

Verification passed: all 38 automated tests and the production build. The revised introduction, fact labels and feedback, comparison prompts, first-position reference, debrief, and reflection feedback were reviewed in the browser. The expandable reference displays the learner's own explanation. Desktop and 390 px layouts remain readable with no horizontal overflow.


## Revision 4: 20–25 minutes and usable preparation notes

The unchanged 949-word case remains in seven short reading pages with three exhibits. The current exercise has 24 task/reading pages and five feedback screens, reduced from 75 screens. Nine brief written responses replace the repeated mini-essays. Prompts suggest short bullets; approximately 240–320 words of student writing cover the decision, constraint, evidence, alternatives, trade-off, objection, discussion, opening and reflection. All eight checkpoints and AI disclosure remain required.

The 24-minute pacing budget allows six minutes for the case and exhibits, about four minutes for the introduction, closure and debrief, and fourteen minutes for calculations, thinking and brief writing. The target is 20–25 minutes; it is not a forced cutoff or a measured guarantee. A learner pilot is still required to validate the estimate, including accessibility needs.

Responses accumulate as printable practice notes. The ending explicitly asks students to bring the printed assigned case and their own handwritten or printed preparation notes before every case class. The one-page checklist describes the process; a separate one-page sample shows a completed set of notes for the Warby Parker case. Neither replaces the student's own analysis. Students may use additional pages. Approved accessibility accommodations apply.

New attempts use `warby-2024-v4`. Existing version 3 attempts retain their original pages and completion rules through version-aware frontend and backend dispatch. No SQL migration, reset or record conversion is needed. Cached clients must reload before saving a new version 4 attempt. The test suite covers both versions, new completion fields, pacing/page counts and escaping user content in the print export.

December 2 release verification: 43 automated tests and the production build passed; GitHub Actions published commit `78b83a3`. Both handouts were rendered, visually inspected and confirmed as one-page PDFs. Desktop and 390 px layout checks found no horizontal overflow; keyboard focus moved from the written response to the next choice. A full synthetic student walkthrough on the published site verified required-answer gates, all case and exhibit pages, factual retries, numerical feedback, reload recovery, assembled preparation notes, AI disclosure, and server-acknowledged completion. Downloads produced the expected notes text and PDF. This walkthrough verifies operation, not student completion speed.

The restored dedicated project reported `ACTIVE_HEALTHY`. Live API tests passed authorization, separate student records, all checkpoints, stale revisions, timing/event deduplication, submission, private reviews, exports, reopening and revoked codes. A read-only check found no existing attempts before release. Both synthetic test cohorts were deleted afterward. No database migration or modification to another app's records occurred. SiteMarker Companion was paused only with the owner's explicit authorization and remains inactive.


The blank notes sheet was subsequently replaced at the owner's request with an original worked example for this case. Its six sections show a decision question, referenced evidence and calculations, a fair option comparison, a conditional recommendation with a course concept and trade-off, an objection, and an opening with a discussion question. It is explicitly an example of one defensible position. The sample was rendered and visually checked as one page at 11 pt body text. The completion links and instructions now point to the sample; the blank PDF was removed. All 43 existing tests and the production build passed.


## Roster email access and completion privacy

Students now use their normalized roster email as their access code, without a password. The instructor explicitly selected this method, accepting that it cannot establish email ownership before completion. The instructor's private admin credential remains separate. The supplied 18-person roster is private and is not part of GitHub or the public deployment. All 18 email logins were checked without starting their exercises.

The server redacts all saved responses on submission and subsequent completed-attempt loads. Student calls cannot read revisions, instructor notes or exports. The client clears the answer draft after acknowledged completion or loading a completed attempt. The ending shows completion and general instructional materials. Personal notes can be printed or downloaded before submission.

45 automated tests and the production build pass, including roster normalization, unlisted emails, instructor ownership, revoked access, session-version changes, legacy-code blocking for email-access cohorts, and complete-response redaction. The live API suite also passed these checks, preserved instructor access to original responses, and removed its synthetic cohort. Direct privilege checks confirmed browser roles cannot read the class-access configuration.

The browser check verified that one email field opens an unfinished exercise and that a completed student sees completion and the two general handouts, with no submitted responses or personal summary. The email form fits a 390 px viewport without horizontal overflow. The current database security advisor reports no warning-level issues.

## Navigation, progress and sign-out, December 2, 2026

Added persistent Back, case-reference and Sign out controls, plus one overall progress bar. It counts all 29 current lesson and feedback pages (75 for preserved version 3 attempts) and shows full progress only after acknowledged completion. Back follows the preceding page, including across stage boundaries and through feedback. Required checkpoints and completed-response privacy remain unchanged.

All 48 automated tests and the production build pass. Browser checks verified backward movement across stages, feedback ordering, instructor sign-out, a student draft saved before leaving a stage, and immediate sign-out after typing followed by successful response recovery on login. The top controls and progress bar fit a 390 px viewport without horizontal overflow. The changes require no database migration or backend deployment.


## Student view and instructor email, December 2, 2026

Instructor sign-in now accepts a registered email with the existing private code. Code-only login remains available. The additive migration preserves the existing instructor credential ID and cohort ownership; instructor email lookup requires both the email and matching code and rejects revoked credentials. The private email mapping is absent from the public repository. The security advisor reports no warning-level issues.

Student view uses the same lesson pages and response rules as students, with isolated test answers and no learner API or local draft writes. Admin preview retains optional questions and unrestricted navigation. Browser checks verified required-response gates, stage unlocking, and separate stage/answer state when switching modes. Test completion is explicitly labeled and does not claim a recorded student submission.

The test suite passes 42 distinct tests. Shared fixtures were moved out of test files to prevent duplicate test registration; earlier reported totals included repeated tests. Added checks cover admin email credentials, revocation, role and uniqueness constraints, student-view checkpoint requirements, first-position preservation, disclosure, and completion redaction. Production build passes.

Live API regression checks also passed for student login, saving, completion redaction, exports, reopening, and revocation; their synthetic cohort was deleted. Student-view mobile review at 390 px found no horizontal overflow.

## Honor code and admin password, December 2, 2026

Student email sign-in now requires an unchecked, explicit agreement to versioned participation terms. They cover using one's own roster email, honest work, disclosed AI assistance, participation records, and responsible use. Server checks require the current terms version; acceptance and session creation are atomic. The database records the server acceptance time. Instructor detail and CSV expose the latest receipt; JSON exports include every receipt. Logout retains receipts, while cohort deletion cascades only its own records. Pre-agreement student sessions must sign in again without losing saved work.

The registered instructor email opens a native password dialog. The password is stored as a salted PBKDF2-SHA256 hash with 600,000 iterations, with a five-attempt email limit per ten-minute bucket. The existing private code remains a backup. The additive migration preserves instructor identity, cohort ownership and all student attempts. No plaintext password, instructor email, private code, roster email or password hash is included in public source or build artifacts.

All 47 distinct automated tests and the production build pass. Added checks cover password verification, malformed hashes, revoked instructors, missing/outdated acceptance, atomic rollback, old sessions, receipt export and deletion, and browser-role denial for the new table/function. Live API regression checks passed with disposable synthetic students, including required acceptance and exported receipts. Their cohort and receipts were removed afterward. A read-only check confirmed the real cohort still has 18 students and its single existing attempt; no student agreement was submitted on a real student's behalf. The security advisor reported no warning-level issues.

Local browser checks verified the unchecked disabled student agreement, student/admin routing, successful instructor password login, Escape/Cancel returning focus to the email field, and a password dialog fitting within a 390 px screen. Terms showed no horizontal overflow at that width. Student view and unrestricted preview remain available on the authenticated dashboard. These checks validate operation, not identity verification or legal enforceability.


## Revision 5: clearer questions, evidence and preparation notes, December 2, 2026

This revision keeps the eight stages, original case protagonist and investment choices. The opening now includes dilemmas, multiple questions and explaining past decisions. The case adds verified Wharton history, competition context, explicit trade-offs and two attributed photographs. All case evidence remains bounded by March 1, 2024. The revised narrative is 985 words, with each section below 170 words.

Students calculate 12.0% revenue growth and a 2.5-percentage-point decline in gross margin, explain how both can occur and identify what to investigate. Resource and capability definitions now precede a comparison using one resource or capability across all options. Prompts state the task and its purpose in full sentences. Feedback distinguishes factual checks, authored examples and the student's own notes; open-ended reasoning is not graded. The classroom challenge and discussion prompts explain the contributions they practise. The extra written transfer reflection is removed. A five-point reading recap and a completed example show what preparation notes to bring. The sample PDF was rendered and inspected as one page with 11 pt body text.

The case-reference button is beside the stage number. Inline Exhibit 1 opens the relevant exhibit, with visible Close and keyboard Escape support. Per-stage suggested minutes are removed. Desktop and 390 px browser review covered the introduction, photos, case, question prompts, calculations and feedback, resource comparison, challenge, discussion and sample notes. The mobile exhibit has no horizontal overflow and keeps Close visible. Closing returns focus to the originating reference. The guide now has 30 reading/task/feedback screens and retains a 24-minute authoring budget; actual learner timing remains unvalidated until piloted.

All **50 automated tests** and the production build pass. New checks cover margin-change feedback and validation, the removed reflection requirement, page navigation and preservation of version 4's original completion contract. The live API suite passed with version 5 synthetic students, including rejection of a missing margin calculation, every checkpoint, response privacy after completion, concurrent revisions, telemetry deduplication, review/export, reopening and revocation. The synthetic cohort was deleted after testing. A read-only database check confirmed the one existing version 4 attempt remains; no SQL migration, reset or conversion was performed. The dedicated Edge Function was deployed as version 13. Existing versions 3 and 4 retain their response requirements. The public source and build scan found no private credentials or roster values.


## Instructor-supplied case images, December 2, 2026

Replaced the earlier single-founder portrait and storefront photograph with the instructor's supplied group photo, storefront, store interior and online-shopping image. The case now explicitly identifies four Wharton MBA co-founders; the opening distinguishes Gilboa and Blumenthal's leadership roles from the full founding team. The images are uncropped, larger, and load eagerly on individual case pages. Each opens a larger copy through a standard link. The source files are unchanged and their checksums are recorded in the media provenance file. Undated online prices are explicitly excluded from case-date evidence.

All 50 existing tests and the production build pass. Local browser review confirmed that the supplied images load at their proper proportions, and that the 390 px layout has no horizontal overflow. Questions, lesson version, completion rules, timing, credentials, database and backend are unchanged.

## Final functional review, December 3, 2026

Teaching content, images, handouts, and lesson requirements are unchanged. A browser review found that navigating from the student participation-terms page to instructor sign-in retained the student form's local state. The login form now remounts when its audience changes, clearing that stale state. Reproducing the transition locally confirmed that instructor sign-in displays its blank email field immediately. Password-dialog Escape restores focus to the email field.

All 50 automated tests and the production build pass. A complete student-view walkthrough covered all 30 screens, required-answer gates, numerical mistakes and retries, inline exhibits and Escape focus return, authored feedback, revised recommendations, personal notes download, the conditional AI disclosure, and completion without submitted answers or scores. The walkthrough used temporary instructor-preview answers, not a real learner's account. Desktop, 768 px tablet, and 390 px phone layouts were reviewed; the phone and tablet pages checked had no horizontal overflow.

The live API suite passed against the dedicated project: roster email login and terms, authorization, separate student records, checkpoint enforcement, revision conflicts, event and timing deduplication, completion redaction, instructor review/export, reopening, and revoked sessions. The disposable cohort was deleted. A read-only check confirmed that the real roster and its existing attempt remained intact. The project was active and healthy, with no warning-level security, performance, or health issues reported. No backend deployment or database migration was needed. The 20–25-minute duration remains an authoring estimate until a learner pilot.

## December 14, 2026. Business model and competition

The 1,078-word case has eight sections and three exhibits. The guide now has 31 screens including feedback. The additional reading page separates the company story from industry and competitors. The eight stages, required responses, and 20 to 25 minute target are unchanged. Actual student timing still needs a pilot.

All 60 automated tests and the production build passed. An isolated browser walkthrough used temporary answers in student view and a simulated access check. Each run covered all 31 screens. The walkthrough tested digital investment at 1280 px, stores at 390 px, and a staged test at 768 px. It covered the three objections, a changed recommendation, both AI disclosure paths, and the debrief after submission. The competitor and exhibit links opened from the relevant prompts. Closing the dialog returned keyboard focus to the link. No production student accounts or API calls were used in this walkthrough.

The sample notes match the app's text and fit on one page. The source notes distinguish reported figures from examples about customer choices and competitive responses.
