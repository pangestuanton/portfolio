# Phase 02 remediation and privacy verification

> Historical record. This document describes the former static-site remediation and authentication experiment. The authentication layer was removed during the React/Vite migration. Current `/love` and `/schedule` routes are public with `noindex, nofollow`; they are not access-controlled. See [phase-03-architecture.md](phase-03-architecture.md) for the current architecture.

14 December 2026 · antonique.web.id · Working tree based on `6be1afb`

## 1. Executive summary

**FAIL at the release gate.** All three high-severity functional defects passed local regression tests. The existing production site still returned private pages, photos and archived data to anonymous requests. The public GitHub repository independently provides copies. The owner explicitly chose to keep the repository public. Site authentication cannot protect files obtained there.

Both private routes now use one server-side login in the local implementation. A separate, authorized change restricted the linked Google Drive album and photo. No site deployment, push, GitHub visibility change, history rewrite or personal file deletion took place. The public portfolio, pixel art, interactive scenes, gallery, semester preview and archived timetable remain intact.

## 2. Original audit identifiers and status

The [baseline audit](audit-report.md) supplies the original severity, reproduction steps and source references. The owner confirmed that the pages and photos should require authorization, making F04 High. No Critical functional issue was identified. Each row has one status for the complete finding. Section 7 identifies the test evidence.

| ID | Severity | Status | Evidence or remaining scope |
| --- | --- | --- | --- |
| F01 | High | RESOLVED | All four project cards reachable at six sizes in all three engines. See T2. |
| F02 | High | RESOLVED | Native wheel scroll, intentional zoom, drag and emulated touch passed on both canvases. See T3. |
| F03 | High | RESOLVED | Both scenes resumed after actual Chromium cache returns and simulated persisted events in three engines. See T4. |
| F04 | High | PARTIAL | Local handler and output checks pass. Drive permissions are restricted. Production and public source copies remain accessible. See T5–T6 and section 8. |
| F05 | Medium | OPEN | Baseline tooltip double offset and missing keyboard equivalents remain in the workspace. |
| F06 | Medium | PARTIAL | Runtime motion preference changes stop both rotations in T4. Replay still accepts a click that does nothing in reduced motion. |
| F07 | Medium | OPEN | Baseline short landscape gallery, menu and conditional maintenance clipping remain outside the project dialog fix. |
| F08 | Medium | RESOLVED | The schedule heading retains its line break and nested text under normal motion in T3. |
| F09 | Medium | OPEN | Baseline low-contrast text pairs remain. No palette redesign. |
| F10 | Medium | OPEN | Baseline gallery roles, names, language and archive heading levels remain. |
| F11 | Medium | PARTIAL | All four Lucide tags have integrity checks and loaded in T3. External availability and blocking load order remain. |
| F12 | Medium | PARTIAL | Missing WebGL2 or observers now produce visible fallback text in T3. A failed entry script and disabled scripting still limit core interactions. |
| F13 | Medium | PARTIAL | Camera controls receive elapsed seconds and suspended loops stop in T4. Visible reduced-motion scenes still draw continuously. |
| F14 | Medium | OPEN | Baseline large image transfers remain. Source asset hashes are unchanged in T7. |
| F15 | Low | OPEN | Baseline gallery fallback, empty-year and eager request issues remain. Drive previews now require separate Drive access. |
| F16 | Medium | RESOLVED | Strict project checks and expanded first-party lint passed in T1. T2–T6 add behavioral coverage. |
| F17 | Low | OPEN | Baseline sitemap, archive canonical, locale and preview description discrepancies remain. |
| F18 | Low | RESOLVED | README now matches the contact links, static list, metadata, configuration, icons and preview. See T7. |
| F19 | Low | OPEN | Initial dark material and sky transition behavior in the lighting controller remains unchanged. |

## 3. Root causes

- **F01.** The dialog constrained its outer height and hid overflow. The child expanded to the content height, leaving no scroll range inside it.
- **F02.** OrbitControls consumed unmodified wheel events and set touch handling on the whole canvas. The large first screen trapped normal page navigation.
- **F03.** Both renderers destroyed controls and resources on every page exit. A browser restoring the same document from its back-forward cache does not rerun the initial module.
- **F04.** Files under the static root had no access check. A hidden route and crawler preferences provided no authorization. Drive sharing and the repository each supplied an independent distribution path.
- **F08 and F16.** The shared word animation flattened nested heading markup. Its callback lacked a type, sibling selection exposed generic elements to style access, and ESLint lacked the browser global used in pixel replay. Original lint globs missed nested modules.
- **F18.** Startup, technology and feature descriptions reflected earlier versions. Serving the checkout as documented would also expose private files.

## 4. Implementation details

### Interaction and lifecycle

An open native dialog uses a flex column with a fixed-height toolbar and a shrinkable, keyboard-focusable scrolling body. Opening resets the scroll position. Native Escape and the original focus handoff remain.

Both scenes use the same small lifecycle helper. A passive capture listener keeps ordinary wheel events away from OrbitControls without cancelling native scroll. Alt + wheel and pinch-style Ctrl + wheel reach the controls. Vertical touch panning remains available. Drag rotation stays enabled.

The loader observes proximity. A separate observer and page visibility gate the render loop. Persisted pagehide suspends drawing while retaining the scene. Persisted pageshow resizes, resets frame timing and resumes one loop when visible. A final exit aborts registered listeners, guards late imports, disconnects observers and disposes controls and renderer resources. Motion preference is read on each update. The vendored code is unchanged.

### Access model

The owner requested authorization on both routes. The implementation uses one high-entropy group access key. Possession grants access to both pages for eight hours. There are no individual accounts or per-person revocations. Keep the access key in a password manager and distribute it only to authorized viewers. Drive permissions remain separate.

1. Generate two independent 32-byte random values privately, for example by running `openssl rand -hex 32` twice. Configure `PORTFOLIO_ACCESS_KEY` and `PORTFOLIO_SESSION_SECRET` as server environment variables, each 64 lowercase hex characters. Never share the signing secret. Missing, identical or malformed settings return 503. No production values were created.
2. The server accepts a bounded same-origin HTTPS form POST to `/login`. It compares the key in constant time, limits return paths to the two destinations and issues a nonce and expiry authenticated with HMAC-SHA256. The script-free form places no key in a URL. The cookie uses the `__Host-` prefix, Secure, HttpOnly, SameSite=Lax and Path=/. These controls follow [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).
3. Middleware checks every page and asset request. It serves only 15 literal file paths. No user input becomes a filesystem path. Private responses use no-store, noindex, nofollow, noarchive, a same-origin referrer policy and framing restrictions. The login page additionally denies scripts. The private documents stay out of the public sitemap.
4. Sign-out clears the browser cookie through a same-origin POST. A hidden private document rechecks the session before redisplay. A copied stateless cookie remains valid until expiry or key rotation. Rotate the access key to remove a viewer and redistribute the replacement securely. Rotating either secret invalidates existing sessions once active.
5. The [Vercel middleware entrypoint](https://vercel.com/docs/routing-middleware/js-reference) runs on Node.js. Only an allowlisted [output directory](https://vercel.com/docs/project-configuration/vercel-json#outputdirectory) is public. The build rejects stale output. An unprotected source checkout, a static directory alias or a separate file host bypasses this boundary. Apache deployments honoring the root .htaccess deny the checkout. Serving dist alone supports only the public portfolio.

## 5. Modified files and justification

| Files | Reason |
| --- | --- |
| `index.html`, `css/styles.css`, `js/script.js` | Bound dialog scrolling, label the focusable region, reset on open, preserve structured headings and type-check DOM access. Explain zoom and respect the hidden fallback canvas. |
| `js/workspace/scene-lifecycle.js`, `js/workspace/workspace.js`, `schedule/study/study.mjs`, `schedule/study/controller.mjs` | Share wheel handling, suspension, restoration and final cleanup. Check WebGL2 and required observers before starting. |
| `middleware.js`, `css/login.css`, `js/session.js` | Authenticate requests, present a shared light/dark login and recheck restored pages. |
| `love/index.html`, `schedule/index.html`, `css/interactions.css` | Add sign-out and session revalidation, exclude gallery indexing, explain study zoom and reuse the existing visual style. |
| `experience-archive.html` and the three pages above | Pin the existing Lucide script bytes with SHA-384 integrity and anonymous CORS on every page sharing the session origin. |
| `vercel.json`, `scripts/build-public.mjs`, `.htaccess`, `.gitignore` | Separate public files from private sources, retain schedule rewrites, prevent direct Apache source serving and exclude local secrets/build files from Git. |
| `schedule/eslint.config.mjs` | Declare the actual read-only DOM and Fetch globals. Existing rules remain enabled. |
| `tests/privacy.test.mjs`, `tests/preview.mjs`, `tests/phase-02.browser.mjs` | Exercise the handler, build and browser flows over loopback HTTPS with disposable credentials. |
| `README.md`, `docs/phase-02-remediation.md` | Correct unsafe startup advice and document verification, operational choices and release blockers. |

## 6. Before and after behavior

| Flow | Before | Local result |
| --- | --- | --- |
| F01 at 390 × 740 | Dialog client height 714 px, total 1,073 px. Wheel left scroll at 0 and the last card ended at y=1,048. | Outer height 714/714 px. Body scrolled 359 px and the last card ended at y=689 with Close available. |
| F02 on both scenes | Wheel left the page at y=0. | Page moves without zoom. Alt + wheel zooms without moving the page. |
| F03 after Back | Chromium persisted both documents. Sampled draw counts stayed at 2,548 and 3,190 across 650 ms. | Draws increase on return. One controls update per frame. Final exit stops drawing. |
| F04 | Anonymous requests reached private files. | Pages redirect to login. Active private resources return empty 401. Omitted files return 404. One login opens both routes. |
| F08 | Adjacent words joined when the animation flattened the heading. | The original line break and span survive under normal motion. |
| F16 | One ESLint error and TS7006 / TS2339. | Zero errors in the checks below. |
| F18 | README suggested opening files or serving the repository root. | Public preview uses only dist. Private access requires the server handler. |

## 7. Automated and manual test evidence

| Check | Recorded result on 14 December 2026 |
| --- | --- |
| T1 · Unit and static checks | Node 24.23.0 passed 13/13 original schedule tests separately and 19/19 in the full run. ESLint 10.17.0 returned zero errors across first-party JS and MJS, including nested scenes, middleware, scripts and tests. TypeScript 7.0.2 returned zero diagnostics in the baseline strict JS scope and the additional server, build, session and lifecycle scope. No diagnostic suppression or rule relaxation. There is no project-wide tsconfig. The pre-existing scene builders are linted, outside the baseline type-check list. |
| T2 · Project details | Chromium, Firefox and WebKit each passed 320 × 568, 390 × 740, 667 × 280, 667 × 320, 768 × 1024 and 1366 × 768. Verified all four articles, wheel to the last paragraph, visible Close, keyboard Home, Escape, focus return and scroll reset on reopening. |
| T3 · Layout and interactions | All three passed document and body width checks at 320, 390, 719, 720, 768, 1024 and 1440 px on home, archive, login, gallery and schedule. Tested mobile menu Escape, pixel replay, gallery lightbox with a decoded image, preview, structured H1, wheel, Alt + wheel, drag, theme, resize, motion changes and missing WebGL2 or IntersectionObserver. Chromium emulated upward swipes moved each page more than 100 px over its canvas. No unexpected HTTP, page or console errors in these flows. |
| T4 · History and resources | Five history returns per scene per engine, including two Forward trips to the archive. Each return drew new frames. The table below counts real persisted returns. Each engine also received synthetic persisted hide/show for both scenes. Draw counts stayed flat for 200 ms during suspension and rose after restoration. Five frames produced exactly five controls updates. Synthetic final exit disposed controls once and stopped draws for the 200 ms sample. These counters do not measure total GPU memory. |
| T5 · Authentication | Six new Node tests cover anonymous GET and HEAD on six page aliases and 13 resource paths, login, cookie properties, byte comparison for authorized responses, cookie tampering, expiration, key rotation, bad configuration, oversized and cross-origin posts, return targets, logout cookie clearing, static isolation and stale output. All three engines signed in once, visited both routes, signed out, then went Back to login. |
| T6 · Build | Vercel CLI 69.1.0 ran `vercel build --standalone` in an isolated copy with local Node 24 settings. The 34 static files matched dist byte for byte. The generated route matched all 15 file paths plus login, logout, session and page aliases and excluded home. All 15 private files matched source bytes inside the server bundle. The five request-level tests also passed against its compiled CommonJS handler in the function directory. No remote project was linked. |
| T7 · Manual review and integrity | Reviewed Chromium captures of both scenes, the scrolled mobile dialog and light/dark login. At 1366 × 768 under reduced motion, ImageMagick absolute-error comparison with 3% fuzz counted 597 changed pixels on home and 412 on study out of 1,049,088 each. These small differences include the interaction hints. No layout or artwork regression was observed in the sampled views. SHA-256 checks matched all 17 original assets, both vendor scripts, both gallery datasets, timetable archive, original test file, baseline audit and pre-existing local taste file. Checked README against actual contact links, head tags, scripts, preview tests and built output. |

| Playwright 1.66.0 engine | Home persisted | Study persisted | Result |
| --- | --- | --- | --- |
| Chromium 159.0.8154.6 | 5/5 | 3/5 | Passed native cache and reload flows |
| Firefox 162.0 | 0/5 | 0/5 | Passed history reloads and synthetic cache transitions |
| WebKit 27.2 | 0/5 | 0/5 | Passed history reloads and synthetic cache transitions |

A separate browser request check with redirects disabled returned empty 303 on both private pages, empty 401 on both active images and gallery JSON, and 404 for an unused photo, archived timetable, audit, test file and middleware source. Earlier checks caught speculative gallery requests on the slashless URL and a CSS override of the hidden canvas. The authorized gallery now redirects to its directory URL and the canvas respects hidden. The final run includes both cases.

### Reproduction

Run from the project root with Node 24 and OpenSSL. The following keeps test tools outside the repository. Install the browser system libraries appropriate for the host. The recorded Linux run used temporary WebKit shared libraries and a full Chromium executable with the default cache-disabling flag removed. The fixture creates a temporary self-signed loopback certificate and random test secrets. It neither reads nor needs production credentials.

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" --no-save --ignore-scripts eslint@10.17.0 typescript@7.0.2 @types/node@24.19.5 playwright@1.66.0
export NODE_PATH="$tools_dir/node_modules"
bin="$NODE_PATH/.bin"
"$bin/playwright" install chromium firefox webkit
export CHROMIUM_EXECUTABLE=$(node -p 'require("playwright").chromium.executablePath()')
node --test tests/schedule.test.mjs
node --test
"$bin/eslint" --config schedule/eslint.config.mjs schedule/*.mjs schedule/study/*.mjs js/*.js js/workspace/*.js love/*.js middleware.js scripts/*.mjs tests/*.mjs
"$bin/tsc" --allowJs --checkJs --noEmit --strict --target ES2022 --module NodeNext --moduleResolution NodeNext schedule/data.mjs schedule/utils.mjs schedule/app.mjs js/script.js love/app.js
"$bin/tsc" --allowJs --checkJs --noEmit --strict --target ES2022 --module NodeNext --moduleResolution NodeNext --typeRoots "$NODE_PATH/@types" --types node middleware.js scripts/build-public.mjs js/workspace/scene-lifecycle.js js/session.js
node tests/phase-02.browser.mjs
git -c core.whitespace=cr-at-eol diff --check
```

Use a fresh working directory for each static build. The build deliberately refuses to overwrite a nonempty dist. The whitespace check recognizes the checkout's existing CRLF files. Keep screenshots, credentials and temporary copies outside the repository.

## 8. Security and privacy verification

### Confirmed external access

**Production website.** Anonymous HTTPS HEAD requests to known repository paths on antonique.web.id at 03:00:18–26 UTC returned the following metadata. No production photo or timetable bodies were downloaded. HTTP status, media types and lengths establish anonymous responses consistent with the private resources. They do not establish past downloads, search indexing or who viewed them.

| Resource group | Anonymous production evidence | Local protected build |
| --- | --- | --- |
| Both pages, with and without trailing slash | 200 HTML, 6,683 bytes for gallery and 6,243 for schedule | 303 to shared login |
| Gallery JSON and fallback script | 200, 549 and 665 bytes | 401 |
| Required gallery and schedule images | 200 JPEG and WebP, 298,557 and 194,784 bytes | 401 |
| Five unused personal photos | Five 200 responses, 6,545,734 bytes combined | Excluded |
| Archived timetable module | 200 JavaScript, 4,978 bytes | Excluded |
| Test source, test screenshot, design notes | 200, 8,508, 18,219 and 16,529 bytes respectively | Excluded |
| Public maintenance configuration | 200 JavaScript, 59 bytes, consistent with the local public boolean flag | Public |
| README | 404 | Excluded |

**Source hosting.** Anonymous GitHub repository metadata reported public visibility. The default-branch tree contained six gallery photos. Git object IDs matched the local baseline for the gallery HTML and JSON, both active photos, archived timetable and test screenshot. The owner explicitly requested leaving the repository public. This decision preserves a direct path to private content regardless of website authentication. No repository permissions or history were changed.

**Google Drive.** Before the approved change, metadata showed an anyone-reader grant plus a named owner and editor on both the linked album and photo. Changed only the album's general access to Restricted through Drive. The photo is a child of the album. Once permissions propagated, repeat metadata checks showed only named owner and writer permissions on both objects, with the same pair of accounts across them. No separate photo edit was necessary. No collaborator was added or removed. This confirms the two linked objects' current grants. It does not certify unrelated files, existing copies or previously cached previews.

### Local risks and unverified areas

The checkout still contains personal material by design. Serving the root over a generic static server bypasses authentication. No tracked secret file or obvious private key or password assignment was found in the reviewed sources. The public maintenance flag contains only a boolean. This review does not establish the contents of platform secrets, historical logs, forks, mirrors, third-party caches or past commits. No production credentials were requested or tested. Search indexing and stale deployment aliases remain unverified.

## 9. Remaining findings and priority

1. **High, F04.** Keep the current production exposure and public source copies visible as separate risks. A future authorized rollout should protect current and older deployment URLs, purge stale copies and repeat anonymous and signed-in tests. With the repository public, use private storage for sensitive originals and a server-only retrieval path if confidentiality is required. Existing public history and copies need a separate owner-approved plan. No destructive cleanup was attempted.
2. **Medium, F05–F07 and F09–F14.** Retain the audit's accessibility, input, fallback and performance work for a separately authorized phase. Keep T2–T4 as regression checks.
3. **Low, F15, F17 and F19.** Recheck gallery failure states with restricted Drive permissions, metadata consistency and first-frame theme behavior before changing them.

## 10. External blockers and limitations

- The user prohibited deployment. Local build and handler results cannot certify the actual project's environment, cache rules, edge rate limits, alternate hostnames or private route behavior after rollout. Apply request throttling at the hosting edge and avoid logging form bodies or cookies. The group key has high entropy and the app has no shared rate-limit store.
- A preliminary Node file trace reported six unresolved browser-side Three.js or OrbitControls imports. The standalone Vercel build completed, retained all private files and reported conversion of server JavaScript to CommonJS. Browser import maps resolved the modules in the three local engines. Hosted execution still requires verification.
- Browser history cache eligibility varies. Real persisted restores were observed in Chromium only. Touch was emulated in Chromium. No physical phone, exhaustive assistive technology review, sustained memory profile or universal visual equivalence claim is included.
- No remote repository restriction was authorized. The website login cannot revoke downloads from GitHub. Named Drive access requires a separately signed-in Google account.

## 11. Final acceptance criteria

| Gate | Evidence | Outcome |
| --- | --- | --- |
| Verified Critical and High functional issues fixed | F01–F03, T2–T4 | Met locally |
| Existing 13 schedule tests and all new regressions pass | 19 Node tests and three browser runs, T1–T5 | Met |
| Zero ESLint and TypeScript errors | T1, original strict scope plus additional checks | Met |
| No observed new regression or console error in exercised flows | T2–T4 and T7 | Met within tested scope |
| Anonymous pages and direct assets denied on deployed site | Section 8, production still returns 200 | Unmet |
| No unresolved confirmed High privacy exposure | F04, public website and repository | Unmet |
| Security blockers explicitly documented | Sections 8–10 | Met |

## 12. Phase completion decision

**FAIL.** Local functional and authentication checks passed. The release gate explicitly requires closure of confirmed High privacy exposure. The live site remains unchanged and the repository remains public by owner decision. Reassess after authorized hosting changes and verification of all distribution paths. Phase 03 has not started.
