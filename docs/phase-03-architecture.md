# Phase 03: React, Vite, and TypeScript migration

16 December 2026 · antonique.web.id · Local working tree on `main` (uncommitted, not pushed, not deployed)

## Completion decision

**PASS locally.** The portfolio now runs as one React 19 and Vite SPA. Strict TypeScript checks, oxlint, Vitest, and the production build pass. The three routes are implemented in the React application, and the two Three.js scenes remain code-split through dynamic imports.

Browser smoke testing was completed with a temporary headless Chromium installation. Chromium, Playwright, and Vercel CLI are not project dependencies. Firefox remains available for manual testing, but no automated cross-browser suite is committed.

## Current architecture

```text
antonique-web/
├── index.html                  # Vite entry and early theme bootstrap
├── src/
│   ├── App.tsx                 # React Router shell and route table
│   ├── main.tsx                # React bootstrap and global styles
│   ├── components/             # Header helpers, reveal, progress, headings
│   ├── config/                 # Site and maintenance configuration
│   ├── features/
│   │   ├── landing/            # Portfolio route and content
│   │   ├── love/               # Validated gallery route and dialog
│   │   └── schedule/           # Semester Genap coming-soon route
│   ├── lib/                    # Theme, metadata, and motion utilities
│   ├── scenes/
│   │   ├── workspace/          # Lazy workspace scene
│   │   └── study/              # Lazy study scene
│   └── styles/                 # Tokens and route styles
├── public/                     # Static assets copied unchanged by Vite
├── tests/                      # Vitest and Testing Library suites
├── vite.config.ts              # Vite and Vitest configuration
├── tsconfig.json               # Application TypeScript scope
├── tsconfig.node.json          # Vite and test configuration scope
└── vercel.json                 # SPA rewrites and response headers
```

### Layer separation

- UI and route composition live under `src/features` and `src/components`.
- Gallery and schedule domain logic is pure and independently testable.
- Theme, metadata, animation, and scene lifecycle helpers are shared only where the behavior is actually common.
- Vite owns bundling and code splitting. `public/` is the explicit production asset boundary.
- React Router owns route selection for `/`, `/love`, and `/schedule`.

### Dependency direction

Routes depend on feature components and shared libraries. Feature components depend on shared components and utilities, not on another feature's internals. Scene entry points depend on shared scene helpers and are mounted by route components. The schedule page does not import the archived schedule calculations used by domain tests.

## Architecture decisions

### ADR-1: Use Vite and React for the application shell

**Decision.** Replace the former static HTML and import-map entry points with React 19, TypeScript, and Vite.

**Reason.** The three public routes share theme state, metadata, route transitions, fallback states, and reusable interaction behavior. A single typed application removes duplicated page bootstraps while Vite provides deterministic production output and dynamic scene chunks.

### ADR-2: Keep the three-dimensional scenes code-split

**Decision.** Mount workspace and study scenes through dynamic imports from their route-level mount modules.

**Reason.** Three.js and scene builders are not required for the initial route shell. Separate chunks reduce the initial application bundle and preserve the existing lazy scene behavior.

### ADR-3: Keep static assets under `public/`

**Decision.** Move deployable images, gallery JSON, metadata files, and verification resources to `public/`.

**Reason.** Vite copies these files to `dist/` without mixing source modules, tests, or documentation into the production output.

### ADR-4: Keep schedule calculations separate from the rendered preview

**Decision.** Keep typed Semester Gasal data and utility functions under `src/features/schedule/`, while the public route renders the authoritative Semester Genap coming-soon page.

**Reason.** The current route is a preview, but the existing domain logic remains valuable for tests and future schedule work. Rendering unused timetable UI would misrepresent the route's current purpose.

## Migration summary

| Previous area | Current area | Result |
| --- | --- | --- |
| Static `index.html` and `js/script.js` | `src/App.tsx`, landing components, and shared libraries | React route shell and typed interactions |
| `love/index.html`, `love/app.js`, and gallery CSS | `src/features/love/` and `src/styles/love.css` | Validated loading, error, empty, dialog, and metadata states |
| `schedule/index.html` and study modules | `src/features/schedule/` and `src/scenes/study/` | Semester Genap page with lazy study scene |
| Workspace and study import-map modules | `src/scenes/` | TypeScript scene controllers and shared lifecycle helpers |
| Root assets and page metadata | `public/` | Explicit Vite production boundary |
| Node test files | `tests/*.ts` and `tests/*.tsx` | Vitest and Testing Library coverage |

The removed static source tree is not required by the application and should not be restored alongside the React implementation.

## Verification evidence

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass. Application, Node configuration, and test scopes exit 0. |
| `npm run lint` | Pass. oxlint exits 0. |
| `npm test` | Pass. 4 test files and 38 tests pass. |
| `npm run build` | Pass. Vite produces `dist/`; Three.js is isolated in its own generated chunk. |
| `npm run verify` | Pass after the final source and test corrections. |
| Browser smoke test | Pass on temporary headless Chromium for `/`, `/love`, and `/schedule`; theme toggles, gallery dialog, focus restoration, responsive widths, and scene drawing were exercised. |
| Cross-browser automation | Not measured. Chromium automation was available; Firefox and WebKit automation were not installed. |

The production build reports no failure. Vite may report a generated Three.js chunk above the advisory size threshold; this is an optimization warning, not a build error.

## Public route and metadata policy

- `/` is the indexed portfolio route.
- `/love` and `/schedule` remain directly reachable public routes with `noindex, nofollow` metadata and matching Vercel headers.
- The routes are not access-controlled. `noindex` is an indexing directive, not authentication.
- `public/love/moments.json` and its referenced images are therefore public deployment assets. Do not place confidential material under `public/`.

## Known limitations

1. No committed browser automation dependency is present. Use the temporary Chromium smoke workflow or a separate browser test setup for broader regression coverage.
2. The generated Three.js chunk remains large because the scene runtime is shared by both lazy scenes. It is already separated from the initial application chunk.
3. The archived timetable CSS and typed domain calculations remain for compatibility and future work, but the rendered schedule route is the coming-soon page.
4. No commit, push, or deployment was performed.
