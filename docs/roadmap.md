# antonique.web.id roadmap

Status per 16 December 2026. The current application is the React 19, TypeScript, and Vite implementation described in `docs/phase-03-architecture.md`.

## Phase 01: Baseline and audit

**Complete.**

- Inventoried the original routes, assets, runtime behavior, and two voxel scenes.
- Recorded the original defect register and acceptance criteria in `docs/audit-report.md`.
- Preserved the audit as historical evidence rather than treating its removed file paths as current implementation guidance.

## Phase 02: Functional remediation

**Historical work completed.**

- Addressed core interaction, scrolling, lifecycle, and responsive failures in the previous implementation.
- Recorded the historical server-side access experiment and its later removal in `docs/phase-02-remediation.md`.
- The current site intentionally exposes `/love` and `/schedule` as public routes with indexing restrictions, not authentication.

## Phase 03: React and TypeScript migration

**Complete locally.**

- Replaced static page entry points with React Router routes for `/`, `/love`, and `/schedule`.
- Migrated browser code and both Three.js scenes to strict TypeScript.
- Consolidated shared theme, metadata, reveal, motion, and scene lifecycle behavior.
- Moved deployable static assets into `public/` and replaced the former copy pipeline with Vite.
- Retained the Semester Genap coming-soon page and independently tested schedule domain logic.
- Added Vitest and Testing Library coverage for routes, metadata, gallery validation and states, theme behavior, interactions, and the production build.
- Verified locally with `npm run verify` and a temporary Chromium smoke test.

See `docs/phase-03-architecture.md` for the architecture decisions and verification evidence.

## Phase 04: Optional follow-up work

**Not started.**

Candidate scope, subject to owner approval:

1. Add a committed cross-browser regression suite if ongoing browser automation is required.
2. Measure and optimize the shared Three.js chunk with real-device performance data before changing scene fidelity.
3. Review the remaining historical accessibility and performance findings against the React implementation, not against removed source paths.
4. Decide whether the archived timetable CSS should remain once the next semester's requirements are known.
5. Revisit GPA, GitHub, or internationalization features only when product requirements are concrete.

No commit, push, deployment, or repository visibility change is authorized by this roadmap.
