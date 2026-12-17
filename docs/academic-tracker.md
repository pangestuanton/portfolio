# Academic Tracker

The standalone `/gpa` route has no inbound navigation links or sitemap entry. It is public and uses the page metadata and Vercel headers for `noindex, nofollow`.

The editor reads and writes the original version 1 JSON under `antonique-gpa-data`. The same document is used for export and import. Semester and course dialogs commit on save. Component edits persist immediately, including incomplete weights. Simulation targets and calculated results stay out of the stored document.

- `src/features/gpa.ts` validates the document, computes course results and aggregates graded credits. Total SKS includes pending courses. IPS and IPK use graded SKS only.
- `src/features/gpa/GradeCalculator.tsx` shares the weighted calculator between the inline editor and the standalone dialog. A complete result requires 100% total weight and scores for all positive weights. The dialog keeps per-course drafts until closed. Applying a result switches the selected course to component grading. Inline score and grade edits save immediately. Credit edits commit on blur or Enter and revert on Escape.
- `src/features/gpa/GpaPage.tsx` selects the most recent semester on load. The order of the stored semester array determines cumulative IPK history.
- `src/features/gpa/useAcademicData.ts` protects unreadable local records from automatic writes. Export an in-memory copy before closing the page if storage fails.
- `tests/gpa.test.ts` and `tests/gpa-page.test.tsx` cover calculations, compatibility and editing. Run `npm run verify` to include route, build and type checks.
