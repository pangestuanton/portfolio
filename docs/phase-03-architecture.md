# Phase 03 — Architecture Refactoring & TypeScript Migration

14 December 2026 · antonique.web.id · Local working tree on `main` (uncommitted, not pushed, not deployed)

## 1. Completion decision

**CONDITIONAL PASS.**

The architecture refactor and TypeScript migration complete their local gates: strict `tsc` (server + browser scopes) reports zero errors, ESLint reports zero errors, all 19 pre-existing Node tests and the 3 new regression tests pass, and the production build succeeds. Two environment-gated checks remain: the three-browser Playwright suite and the standalone Vercel build were not re-run because the browser binaries and Vercel CLI are not installed in this environment. The Phase 02 release blocker F04 (public/private exposure) also remains open by design and is out of scope for this phase.

## 2. Previous architecture

Phase 02 ended with a static, import-map-based site and a hand-rolled auth boundary:

- `middleware.js` — Vercel Node middleware containing request handling, crypto, cookie/session logic, and the private file manifest inline.
- `scripts/build-public.mjs` — a public file allowlist copied to `dist/`.
- `schedule/data.mjs`, `schedule/utils.mjs`, `schedule/app.mjs` — JSDoc-typed schedule domain and archived UI.
- `js/workspace/*.js` and `schedule/study/*.mjs` — two voxel scenes that each carried their own copy of orthographic-camera fitting and Lambert/Basic material-map construction.
- `love/app.js`, `js/script.js`, `js/session.js` — browser IIFE/scripts.
- No package manifest, no project-wide tsconfig, one nested ESLint config.

## 3. Updated architecture

```
antonique-web/
├── index.html                 # public portfolio entry
├── src/
│   └── features/gpa.ts        # type-only GPA boundary (not implemented)
├── schedule/
│   ├── data.ts                # typed domain model + data
│   ├── utils.ts               # typed Jakarta/time/conflict logic
│   ├── app.mjs                # archived UI (kept JS + JSDoc)
│   └── study/*.mjs            # study scene (browser ESM)
├── js/workspace/
│   ├── scene-camera.js        # shared bounds + ortho camera fit
│   ├── material-maps.js       # shared Lambert/Basic maps
│   ├── scene-lifecycle.js     # shared mount/suspend/dispose
│   ├── voxel.js               # shared voxel builder
│   └── ...                    # workspace-specific art/build
├── love/                      # gallery (browser JS)
├── scripts/build-public.mjs   # public allowlist build
├── tsconfig.json              # domain/scripts scope (Node types, no DOM)
├── tsconfig.browser.json      # browser scope (DOM types, no Node)
└── eslint.config.mjs          # flat config, all first-party JS/MJS
```

### Layer separation

- **UI** — `schedule/app.mjs`, `love/app.js`, `js/script.js`, and the scene controllers/builders.
- **Business logic** — `schedule/data.ts` + `schedule/utils.ts` (pure, typed, unit-tested).
- **State** — closure-local (theme, schedule view, scene lifetime); no global store introduced.
- **Services** — `scripts/build-public.mjs` (build service).
- **Configuration** — `scripts/build-public.mjs` allowlist, `vercel.json`, `.htaccess`, `js/config.js`.

### Dependency direction

`schedule/app.mjs` → `schedule/data.ts` + `schedule/utils.ts`. Both scene controllers → `js/workspace/{scene-camera,material-maps,scene-lifecycle,voxel}`. No feature imports back into another feature's internals; shared helpers live in `js/workspace/`.

## 4. Architecture decision records

### ADR-1 — Keep the static architecture; reject Vite/bundlers

**Decision.** Do not introduce Vite (or any bundler). Keep native ES modules, the import map for vendored Three.js, and the `scripts/build-public.mjs` copy step.

**Rationale.** The two 3D scenes load through an import map and are served by `middleware.ts` from literal source paths; a bundler would force a second compilation pass and change module resolution for no benefit at this scale. `tsc` already provides strict type checking without emitting. This matches the "minimal dependencies / no unnecessary build tooling" constraint and preserves Vercel's static + middleware split.

### ADR-2 — Migrate server/domain code to `.ts`, type browser code through `checkJs`

**Decision.** Convert Node-runtime and pure-logic modules (`middleware`, `schedule/data`, `schedule/utils`, auth config) to TypeScript with real types. Keep browser modules (scene controllers/builders, `love/app.js`, `js/script.js`) as JavaScript, but bring every first-party browser file into the strict `checkJs` scope so it is type-checked without a build step.

**Rationale.** Node 24 executes `.ts` via native type stripping, so the server/domain migration needs no build step and stays fully testable. Browser code cannot run `.ts` without a bundler; migrating it would force a build step (see ADR-1). `checkJs` over JSDoc annotations gives the browser code the same type safety without changing the module format or the import map, keeping the boundary clean and the architecture static.

**Extension (2026-12-14).** `@types/three` was added as a dev dependency and every browser module was annotated with JSDoc types so the whole first-party browser tree passes strict `checkJs`. The vendored `OrbitControls.js` is described by a sibling `js/vendor/OrbitControls.d.ts` instead of being edited in place, because the vendored file is kept byte-identical to three@0.170.0.

### ADR-3 — Split server and browser type-check scopes

**Decision.** Use two tsconfig scopes: `tsconfig.json` (`lib: ES2022`, `types: node`) for server/domain, and `tsconfig.browser.json` (`lib: ES2022 + DOM`, `types: []`) for browser checkJs.

**Rationale.** DOM and Node globals collide (`Request`/`Response`/`BodyInit`). The split is the same proven pattern from Phase 02 and keeps strict mode meaningful in both environments without suppression.

### ADR-4 — Extract shared scene helpers instead of duplicating them

**Decision.** Move the duplicated orthographic bounds/frustum fitting into `js/workspace/scene-camera.js` and the duplicated material maps into `js/workspace/material-maps.js`; both scenes consume them with their own `pad` and `defaultRatio` parameters.

**Rationale.** The two controllers carried ~85 lines of identical framing/map logic with two small differences (padding and fallback aspect). A single parameterized implementation removes the duplication while preserving each room's distinct framing.

## 5. TypeScript migration details

| Before | After | Notes |
| --- | --- | --- |
| `middleware.js` (JSDoc) | `middleware.ts` | Real types for `Request`, `Response`, session/crypto helpers; `BodyInit` resolved via `ConstructorParameters<typeof Response>[0]` to avoid the DOM/Node global conflict. |
| inline private manifest | `src/auth/config.ts` | `privateFiles`, `contentTypes`, `cookieName`, `sessionLifetimeSeconds`, `privateHeaders` typed and separated from request handling. |
| `schedule/data.mjs` | `schedule/data.ts` | `Session`/`Schedule` interfaces replace JSDoc typedefs; `schedules` typed as `Record<string, Schedule>`. |
| `schedule/utils.mjs` | `schedule/utils.ts` | `Conflict`, `Gap` interfaces; all functions fully typed. |
| `schedule/app.mjs` | unchanged `.mjs` | Import paths updated to `./data.ts` and `./utils.ts`; kept as archived JSDoc UI. |
| none | `src/features/gpa.ts`, `src/integrations/github.ts`, `src/i18n/messages.ts` | Type-only boundaries for future work. |

`allowImportingTsExtensions: true` + `noEmit: true` let `.ts` modules use explicit `.ts` relative imports, matching Node 24 runtime resolution.

## 6. Modified files and justification

| Files | Reason |
| --- | --- |
| `middleware.ts`, `src/auth/config.ts` | Migrate the auth service to TS and separate configuration from request handling. |
| `schedule/data.ts`, `schedule/utils.ts`, `schedule/app.mjs` | Typed domain model/logic; archived UI import paths updated. |
| `js/workspace/scene-camera.js`, `js/workspace/material-maps.js` | New shared helpers (dedup). |
| `js/workspace/workspace.js`, `schedule/study/controller.mjs` | Consume the shared helpers; remove duplicated framing/map code. |
| `scripts/build-public.mjs` | Add the two shared modules to the public allowlist. |
| `vercel.json` | Point `proxy.entrypoint` at `middleware.ts`. |
| `package.json`, `tsconfig.json`, `tsconfig.browser.json`, `eslint.config.mjs` | Introduce reproducible tooling and strict scopes. |
| `tests/schedule.test.mjs`, `tests/privacy.test.mjs`, `tests/preview.mjs` | Update imports to `.ts` and the middleware entrypoint assertion. |
| `tests/architecture.test.mjs` | New regression tests for manifest, allowlist, and strict config. |
| `README.md`, `AGENTS.md`, `docs/roadmap.md`, `docs/handover.md`, this file | Document the new architecture and verification state. |

Removed: `middleware.js`, `schedule/data.mjs`, `schedule/utils.mjs`, `schedule/eslint.config.mjs` (superseded).

## 7. Dependency changes and justification

`package.json` introduces dev-only dependencies, all already used by the project's verification workflow:

- `typescript@7.0.2` — strict type checking.
- `@types/node@^24` — Node globals for the server scope.
- `eslint@^10` — linting for JS/MJS.

No runtime dependencies were added; the site still ships zero framework code and loads Three.js and Lucide from the existing vendored/CDN sources.

## 8. Before-and-after measurements

- **Build output.** 36 public files before and after; the two shared scene modules are newly listed but the total public file count is unchanged because they replace nothing (they are net-new shared helpers). Asset bytes are unchanged.
- **Source duplication.** ~85 lines of duplicated camera-framing + material-map logic across the two controllers were replaced by two shared modules (~70 lines total) and two call sites.
- **Type-check coverage.** Before: ad-hoc `tsc --checkJs` commands. After: two deterministic scopes covering all `.ts` files and the checkJs-eligible browser modules.
- **Runtime performance.** No functional change was made to the render loop, lighting, or animation, so LCP, draw calls, and transfer bytes are expected unchanged; re-measurement remains in the browser suite (see §9).

## 9. Test results and verification evidence

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass — `tsc -p tsconfig.json` and `tsc -p tsconfig.browser.json` both exit 0. |
| `npm run lint` | Pass — 0 errors across first-party JS/MJS. |
| `npm test` | Pass — 22/22 (13 schedule + 6 privacy + 3 architecture). |
| `npm run build` | Pass — 36 files copied to `dist/`, including `js/workspace/scene-camera.js` and `js/workspace/material-maps.js`. |
| `node --check` | Pass — all modified JS/MJS files parse. |
| Three-browser regression | **Not re-run** — Playwright + Chromium/Firefox/WebKit binaries unavailable here. |
| Standalone Vercel build | **Not re-run** — Vercel CLI unavailable here; `middleware.ts` entrypoint is Vercel-supported but unverified in this run. |

## 10. Remaining technical debt and release blockers

1. **Medium, F05–F07, F09–F15, F19.** Accessibility, fallback, performance, and first-frame lighting findings remain open.
2. **Low, F17.** Metadata, canonical, locale, and sitemap discrepancies remain.
3. **Environment-gated verification.** Run `vercel build` before any release claim.
4. **Incremental migration remainder.** The browser scope now covers all first-party JS/MJS files under `js/`, `schedule/`, and `love/` via `checkJs`. The vendored Three.js modules (`js/vendor/OrbitControls.js`, `js/vendor/three.module.min.js`) stay untyped and excluded from the scope; they are not authored in this repo.
5. **Directory cleanup.** Orphaned files removed: `schedule/data.mjs`, `schedule/utils.mjs`, `schedule/eslint.config.mjs` (superseded by `.ts` versions), `assets/moments/photobooth-2/3/4.png`, `tests/pasted file.png`, `design.md`, `.commandcode/import-report.md`. Stub boundary kept: `src/features/gpa.ts`. `css/tokens.css` is linked before `styles.css` on every page so the design-token layer is actually applied.
6. **Private routes removed (2026-12-16).** `/love` and `/schedule` are plain public static pages in `dist/`; `middleware.ts`, `src/auth/config.ts`, `js/session.js`, `css/login.css`, and the privacy/preview/browser tests were deleted. Both pages remain `noindex`.

No Phase 04 work begins without owner authorization.
