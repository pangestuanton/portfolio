# antonique.web.id roadmap

Status per 14 December 2026. Each phase is independently reviewable; no phase advances without the previous phase's gate.

## Phase 01 — Baseline and audit

**Complete.**

- Inventoried routes, assets, runtime, and the two 3D scenes.
- Established the defect register (F01–F19), severity model, and acceptance criteria A1–A8.
- Output: `docs/audit-report.md`.

## Phase 02 — Functional remediation and privacy verification

**Complete with a documented FAIL at the release gate.**

- Fixed the three high-severity functional defects (F01–F03) and several follow-ups.
- Introduced one shared server-side login (`/login`, `/logout`, `/session`) and the `dist/` allowlist build.
- Verified 19 Node tests, three-browser behavior, and local HTTPS flows.
- Gate result: **FAIL** — the production site and public GitHub repository still expose private resources anonymously (F04). Output: `docs/phase-02-remediation.md`.

## Phase 03 — Architecture refactoring and TypeScript migration

**Complete (local).** See `docs/phase-03-architecture.md`.

- Migrated server/domain code to strict TypeScript (`.ts`) with a split server/browser type-check.
- Extracted shared 3D helpers and the private file manifest; eliminated the duplicated camera/material code.
- Added type-only boundaries for GPA, GitHub, and i18n without implementing them.
- Vite was evaluated and rejected (ADR-1); the static architecture and import-map 3D loader are retained.

Gate: local `npm run verify` passes (22 Node tests, strict `tsc`, ESLint). Browser regression and Vercel build remain environment-gated.

## Phase 04 — Remaining findings and release preparation

**Not started.**

Candidate scope (owner-approved ordering required):

1. Close F04 on every distribution path: protect current and older deployment URLs, purge stale public copies, and repeat anonymous/signed-in tests.
2. Address the remaining accessibility/input/fallback/performance findings F05–F07, F09–F15, and F19.
3. Reconcile metadata and discovery (F17) and re-run the three-browser suite plus the Vercel build.
4. Revisit the GPA, GitHub, and i18n boundaries once their requirements are concrete.

No phase advances automatically without owner sign-off.
