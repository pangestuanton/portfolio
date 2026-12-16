# Handover: React migration

16 December 2026 · Local working tree on `main` (uncommitted, not pushed, not deployed).

## Delivered

- React 19, TypeScript, Vite, and React Router application shell.
- Public routes `/`, `/love`, and `/schedule` with route-specific metadata.
- `/love` and `/schedule` keep `noindex, nofollow` metadata and Vercel response headers. They are public, not authenticated.
- Landing page interactions: mobile menu, scroll spy, reveal effects, reading progress, back-to-top, theme toggle, tilt, pixel replay, toast, and lazy workspace scene.
- Gallery states: loading, validated success, empty, error with retry, image fallback, native dialog, Escape handling, focus restoration, and theme parity.
- Semester Genap coming-soon page with lazy study scene, orbit layout, theme toggle, skip link, and footer navigation.
- Shared scene lifecycle, camera, material, and voxel helpers. Workspace and study scenes remain dynamically imported.
- Static assets moved to `public/`, with Vite output restricted to the production boundary.
- Vitest and Testing Library suites covering architecture, routing, metadata, schedule logic, gallery validation, and interactions.

## Verification

- `npm run typecheck`: pass.
- `npm run lint`: pass.
- `npm test`: 4 files, 38 tests pass.
- `npm run build`: pass. Three.js is isolated into a generated lazy chunk.
- `npm run verify`: pass after the final source and test corrections.
- Temporary Chromium smoke test: `/`, `/love`, and `/schedule` loaded; responsive widths had no horizontal overflow after fixes; theme toggles, scene drawing, gallery dialog, Escape close, and focus restoration passed.

Cross-browser automation was not measured. Firefox is installed locally, but Playwright browser binaries are not part of the project. No commit, push, or deployment was performed.

## Operational notes

- Run `npm install` and `npm run dev` for development.
- Serve only `dist/` in production. Do not serve the repository root as a static directory.
- `public/` is copied to `dist/`; do not put credentials, internal documents, or confidential files there.
- `/love/moments.json` and referenced gallery images are public deployment assets.
- `vercel.json` rewrites `/love` and `/schedule` to the SPA entry and adds the noindex headers.
- The generated Three.js chunk is large but no longer part of the initial application chunk. Treat further optimization as measured performance work.

## Next review

Review the current React implementation against any remaining historical findings in `docs/audit-report.md`. Historical references to `index.html`, `js/`, `love/`, `schedule/`, middleware, or the old import-map loader describe the pre-migration baseline only.
