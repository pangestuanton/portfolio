# Agent Instructions

This repository is the source for **antonique.web.id**, a static portfolio plus two scene pages (`/love`, `/schedule`). It is a public GitHub repository. All pages are public static HTML; `/love` and `/schedule` use `noindex` to stay out of search engines.

## Ground rules

- **No commit, push, or deploy** without explicit owner authorization.
- **Never expose credentials or private data.** Do not commit `.env*`, keys, or logs.
- **Keep the public repository visibility.** Do not change GitHub repo settings.
- **Keep the static architecture.** No React/Vue/Next. HTML5 + CSS3 + vanilla TypeScript/JavaScript only.
- **Do not migrate the 3D scenes to a bundler.** The two voxel scenes load via native ES modules and an import map; `vite`/bundlers are out of scope (see ADR in `docs/phase-03-architecture.md`).
- **Respect the public file allowlist.** Only files listed in `scripts/build-public.mjs` are copied into `dist/`. Source-only files (docs, tests, scripts, config) stay out of `dist/`.

## Architecture at a glance

- `schedule/data.ts` + `schedule/utils.ts` — typed schedule domain model and Jakarta time/conflict logic. Archived, not served.
- `schedule/app.mjs` — archived timetable UI (not served). Kept in JS with JSDoc.
- `js/workspace/*` — the public 3D workspace scene; `js/workspace/scene-camera.js` and `js/workspace/material-maps.js` are shared with the study scene.
- `schedule/study/*` — the study scene (imports shared `js/workspace/*` helpers).
- `love/` — the gallery (plain browser JS).
- `scripts/build-public.mjs` — copies the public allowlist into `dist/`.

## Commands

```sh
npm install            # installs devDependencies (typescript, @types/node, eslint)
npm run dev            # local server at http://127.0.0.1:4173 (public allowlist only)
npm run verify         # strict typecheck + eslint + 16 Node tests
npm run typecheck      # tsc -p tsconfig.json && tsc -p tsconfig.browser.json
npm run lint           # eslint .
npm test               # node --test  (16 tests)
npm run build          # node scripts/build-public.mjs  (requires empty/nonexistent dist/)
```

`npm run dev` serves the repository directly but only paths in `scripts/public-files.mjs`, the same allowlist as the production build, so `docs/`, `tests/`, `scripts/`, and `schedule/*.ts` stay unreachable. Pass `--force` to `scripts/build-public.mjs` to rebuild over an existing `dist/`.

## Conventions

- TypeScript keeps `strict` mode in the checked scopes, with real types where they exist. Do not reach for `any` or `@ts-ignore` in new `.ts` code; in browser JavaScript under `checkJs`, incremental JSDoc typing is accepted while a module is still being migrated. The `.ts` modules run on Node 24 via native type stripping, so relative imports must use the explicit `.ts` extension.
- Server/domain scope (`tsconfig.json`) uses Node types; browser scope (`tsconfig.browser.json`) uses DOM types. Keep this split so DOM and Node globals do not collide.
- Browser code that cannot yet be TypeScript stays JavaScript and is brought into the `checkJs` scope gradually. A module that depends on an untyped vendor library may stay out of the scope until that library is typed.
- Prefer `import type` for type-only imports in `.ts` files.
- Keep palette keys semantic, scene modules feature-local, and shared math in `js/workspace/`.
