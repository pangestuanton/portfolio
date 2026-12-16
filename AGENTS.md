# Agent Instructions

This repository is the source for **antonique.web.id**, a React portfolio plus two scene pages (`/love`, `/schedule`). It is a public GitHub repository. `/love` and `/schedule` are public routes with `noindex` metadata.

## Ground rules

- **No commit, push, or deploy** without explicit owner authorization.
- **Never expose credentials or private data.** Do not commit `.env*`, keys, or logs.
- **Keep the public repository visibility.** Do not change GitHub repo settings.
- **Keep the React architecture.** React 19, TypeScript, TSX, Vite, and vanilla browser APIs are in scope. Do not introduce another framework or a server-rendered app.
- **Keep the 3D scenes code-split.** Workspace and study scenes use dynamic imports and Three.js. Do not migrate them to a separate bundler or duplicate scene helpers.
- **Respect the public asset boundary.** Files under `public/` are copied to `dist/` by Vite. Source, tests, docs, and configuration remain outside the production output.

## Architecture at a glance

- `src/App.tsx` and `src/main.tsx`: Vite entry, theme provider, and React Router routes.
- `src/features/landing/*`: portfolio landing route and content configuration.
- `src/features/love/*`: validated gallery data, loading/error/empty states, dialog, and private-page metadata.
- `src/features/schedule/*`: typed schedule domain model and the Semester Genap coming-soon route.
- `src/scenes/workspace/*` and `src/scenes/study/*`: lazy Three.js scene controllers and builders.
- `src/scenes/scene-camera.ts`, `material-maps.ts`, `scene-lifecycle.ts`, `voxel.ts`: shared scene helpers.
- `src/components/*`: route-independent reveal, header, progress, and heading components.
- `src/styles/*`: imported CSS token, layout, interaction, schedule, and gallery layers.
- `public/assets/*` and `public/love/moments.json`: public static assets and gallery data.

## Commands

```sh
npm install
npm run dev       # Vite development server
npm run verify    # strict typecheck + oxlint + Vitest + production build
npm run typecheck # application and Node/test TypeScript scopes
npm run lint      # oxlint .
npm test          # Vitest run
npm run build     # Vite production build into dist/
npm run preview   # serve dist/ locally
```

The Vite SPA serves `/`, `/love`, and `/schedule` from one entry. `vercel.json` rewrites the private route paths to `/` with clean URLs enabled, applies noindex headers to those routes, and sets baseline security headers.

## Conventions

- Keep TypeScript strict. Do not add `any`, `@ts-ignore`, or `@ts-nocheck` to new code.
- Use `import type` for type-only imports and keep `noUnusedLocals`/`noUnusedParameters` clean.
- Use `.ts` and `.tsx` modules under `src/`; Vite resolves extensionless imports. Keep domain data pure and independently testable.
- Preserve the existing design language: restrained neutral surfaces, warm study accents, responsive layouts, and light/dark theme parity.
- Keep all interactive controls keyboard-operable, named, and connected to a real route, state change, dialog, or anchor.
- Preserve reduced-motion handling, lazy scene mounting, fallback messages, image dimensions, and page metadata.
- Update tests and documentation when routes, architecture, or public assets change.
