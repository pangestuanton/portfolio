# Handover — end of Phase 03

14 December 2026 · Local working tree on `main` (uncommitted, not pushed, not deployed).

## What changed in Phase 03

- **TypeScript migration (domain).** `schedule/data.mjs`/`utils.mjs` → `schedule/data.ts`/`utils.ts`.
- **Strict tooling.** Added `package.json`, `tsconfig.json` (domain/scripts), `tsconfig.browser.json` (DOM), and a root `eslint.config.mjs`. `npm run verify` runs strict typecheck + lint + tests.
- **De-duplication.** Extracted `js/workspace/scene-camera.js` and `js/workspace/material-maps.js`, now shared by the workspace and study scenes and added to the public build allowlist.
- **Future boundary.** Added type-only `src/features/gpa.ts`. No logic implemented.
- **Regression tests.** Added `tests/architecture.test.mjs` for the build allowlist and config invariants.

## Later change: private routes removed (16 December 2026)

The `/love` and `/schedule` pages are now plain public static HTML served from `dist/`. The `middleware.ts` handler, `src/auth/config.ts`, `js/session.js`, `css/login.css` and the privacy/preview/browser test suites were deleted. `vercel.json` no longer configures a proxy; it only rewrites `/love` and `/schedule` to their `index.html`. Both pages keep `noindex, nofollow` and are excluded from the sitemap.

## Verification on this machine

- `npm run typecheck` — zero errors (domain + browser strict scopes).
- `npm run lint` — zero errors.
- `npm test` — 16/16 pass.
- `npm run build` — public files copied to `dist/`, now including `/love` and `/schedule` and their scene modules.

## Not verified here

- The Playwright browser suite was removed with the private-route tests; no browser automation remains in the repo.
- The Vercel build (`vercel build`) was not re-run in this environment.

## Operational reminders

- `dist/` is the only public output root; serve it with a static server. The repository source checkout is not a safe static root.
- `assets/moments/` and `/love` keep `noindex` so personal photos stay out of search engines, though they are no longer access-controlled.

## Release blockers (carried forward)

1. **Medium, F05–F07, F09–F15, F19.** Accessibility, fallback, and performance findings remain open.
2. **Low, F17.** Metadata/canonical/sitemap discrepancies remain.

Next phase must start with owner authorization and a clean Vercel re-verification before any release decision.
