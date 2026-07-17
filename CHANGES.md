# GamersHub — Modernization Changelog

A complete record of the rebuild from the original **Angular 13 (2022)** app to **Angular 22 (latest)**, including every step taken, what was removed, what was added, and why.

---

## 1. Approach: fresh scaffold instead of chained upgrades

Angular only supports upgrading one major version at a time. Going 13 → 14 → 15 → … → 22 would have meant nine sequential `ng update` runs, each with its own breaking changes (standalone migration, new control flow migration, builder migration, zoneless migration…). Since the app is small (4 components, 1 service, 2 interceptors), it was faster and far cleaner to:

1. Scaffold a fresh **Angular 22** project with `ng new` (SSR enabled, SCSS, zoneless by default).
2. Port every feature over, rewriting each file in modern idiomatic Angular.
3. Keep the same URLs (`/`, `/search/:query`, `/details/:id`) so existing links keep working.

The result has **zero legacy code** — no NgModules, no zone.js, no class-based interceptors, no `*ngIf`/`*ngFor`.

---

## 2. Framework & architecture changes

| Area | Before (Angular 13) | After (Angular 22) |
|---|---|---|
| Bootstrap | `AppModule` + `platformBrowserDynamic` | `bootstrapApplication` (standalone, no NgModules) |
| Change detection | zone.js | **Zoneless** — driven entirely by signals |
| Component state | class fields + manual `Subscription` + `ngOnDestroy` | **Signals** (`signal`, `computed`, `input`, `toSignal`) + `takeUntilDestroyed` |
| Templates | `*ngIf`, `*ngFor`, `ngSwitch` | Built-in control flow: `@if`, `@for`, `@switch` |
| HTTP setup | `HttpClientModule` + class-based `HttpInterceptor`s | `provideHttpClient(withFetch(), withInterceptors([...]))` with **functional interceptors** |
| Routing | eagerly declared components in `AppModule` | **Lazy-loaded** standalone pages via `loadComponent` |
| Rendering | Client-side only (blank HTML for crawlers) | **SSR per request + client hydration + HTTP transfer cache** |
| Change detection strategy | Default | `OnPush` everywhere |
| Inputs | `@Input() game: any` | `input.required<Game>()` (typed signal inputs) |
| DI | constructor injection | `inject()` function |

### File-by-file mapping

| Old file | New file | Notes |
|---|---|---|
| `app.module.ts`, `app-routing.module.ts` | `app.config.ts`, `app.routes.ts` | providers + lazy routes |
| — | `app.routes.server.ts` | SSR render modes (new) |
| `app.component.*` | `app.ts` | shell: header + `<router-outlet>` + footer |
| `search-bar.component.*` | `layout/header/header.ts` | logo + search, single-file component |
| `home.component.*` | `pages/home/home.ts` + `home.html` | signal state machine, pagination |
| `details.component.*` + `game-tabs.component.*` | `pages/details/details.ts` + `details.html` | merged; custom tabs |
| `models/gameModels.ts` | `models/game.models.ts` | fully typed, documented |
| `services/data.service.ts` | `services/game.service.ts` | typed responses, pagination param |
| `interceptors/*.ts` (2 classes) | `core/http.interceptors.ts` (2 functions) | functional style |
| `environments/*` | `core/api.config.ts` | single constants file (URL never differed between envs) |

---

## 3. SEO & crawler fix (your main complaint)

The old app was client-side rendered only: crawlers and social scrapers received an empty `<app-root></app-root>`, and users stared at a blank dark page while the API loaded.

Fixed with several layers:

1. **Server-Side Rendering (`@angular/ssr`)** — every route uses `RenderMode.Server`, so each request returns fully populated HTML: the game grid, game names, details content, everything. Verified with `curl` against the built server.
2. **Client hydration + HTTP transfer cache** — the browser reuses the server-rendered DOM and the server's API responses instead of re-rendering/re-fetching (no flicker, no duplicate RAWG calls).
3. **Per-route `<title>` and meta description** via Angular's `Title`/`Meta` services — e.g. `"The Witcher 3 — Ratings, Screenshots & Trailers | GamersHub"`, rendered into the SSR HTML.
4. **Open Graph / Twitter card tags** — shared game links now unfurl with the game's name, description and cover image.
5. **Real `<a>` links for game cards** (`routerLink` on an anchor) instead of `(click)` on a `<div>` — crawlable and middle-click/ctrl-click friendly.
6. **`index.html` upgrades** — default description, `theme-color`, and `preconnect` hints for Google Fonts, `api.rawg.io` and `media.rawg.io` (faster first paint).

> Note: Angular 22 ships SSRF protection for the SSR server. `angular.json → security.allowedHosts` is set to `localhost`, `127.0.0.1` and `*.netlify.app`. **If you attach a custom domain, add it to that list.**

---

## 4. Loading, error and empty states (previously none)

- **Home page:** shimmering skeleton cards (same size as real cards → no layout shift) while loading; a "Connection lost" panel with a **Retry** button on failure; a friendly "No games found" panel for empty searches.
- **Details page:** skeleton hero + text blocks; "Game not found" + Retry on failure. The old version actually referenced `game.background_image` before data arrived (it only worked because of undefined-safe template chains and a hard-coded `setTimeout(…, 1000)` for the gauge — both gone).
- Skeletons include screen-reader status text and the shimmer respects `prefers-reduced-motion`.

---

## 5. UI redesign (Tailwind CSS v4, no component library)

Removed **Angular Material** and **angular-gauge** entirely and rebuilt the UI with **Tailwind CSS v4** and a small custom design system defined in `src/styles.scss` (`@theme` tokens):

- **Theme:** dark "HUD" look — deep navy-black background with a faint fixed grid + top cyan glow (pure CSS, no images), cyan `#38e1ff` primary accent, panel surfaces with hairline borders.
- **Signature element:** `.hud-panel` — cards/buttons/inputs with one clipped corner (sci-fi HUD notch), used consistently across the app.
- **Typography:** *Chakra Petch* (technical, gaming voice) for display text, *Inter* for body.
- **Game cards:** 16:9 cover art, hover lift + cyan glow, platform icon row, and a **Metacritic score badge** color-coded green/yellow/red (replaces the angular-gauge dial — no score animation hacks needed).
- **Details page:** full-width hero with artwork, gradient scrim, genre eyebrow, release date, platforms and score; custom accessible tab bar (About / Screenshots / Trailers) with counts, replacing `mat-tab-group`.
- **Header:** sticky, blurred, with a gamepad logo mark and the search form.
- **Accessibility floor:** visible `:focus-visible` outlines, `aria` roles on tabs/status, alt text on images, reduced-motion support, responsive down to mobile.
- **Performance:** initial bundle is now **~100 KB transferred** (Material + gauge + Roboto/Material Icons are gone); images `loading="lazy"`; trailers `preload="none"` with poster frames.

---

## 6. Functional improvements

- **"Load more" pagination** — the old app showed only the first API page (20 games) with no way to see more. The service now takes a `page` param and the home page appends pages until the API reports no `next`.
- **Sort options cleaned up** — added a "Relevance" default; removed the duplicate/undocumented `-created`/`-updated` options; fixed the bug where the initial load sorted by the misspelled `'metacrit'` (an invalid value the API silently ignored).
- **Search state lives in the URL** (`/search/:query`) — shareable and back-button friendly, same as before, but the header now also returns you to browse when submitting an empty search.
- **Details data** (info + screenshots + trailers) still fetched in parallel with `forkJoin`, now fully typed, with trailer poster images used as video posters.
- **Description HTML sanitized** explicitly (`SecurityContext.HTML`) before `[innerHTML]`.
- **Community votes** (thumbs up "exceptional" / down "skip") kept, computed with `computed()` and rendered with inline SVGs instead of Material icons.
- **Central error interceptor** logs once and re-throws so components can show error UI (the old one wrapped errors in `new Error(err)`, destroying the original `HttpErrorResponse`).
- **API key interceptor** now only attaches the key to RAWG requests instead of every outgoing request.

---

## 7. Code quality

- **TypeScript strict-friendly, no `any`** — `Game`, `ApiResponse<T>`, `Screenshot`, `Trailer`, `Rating`, etc. are all typed; the old `game: any` and `@Input() game: any` are gone.
- **JSDoc/comments on every file, class, method and non-obvious template block** — including *why* choices were made (transfer cache, SSRF allow-list, sanitization…).
- **No manual subscription bookkeeping** — `takeUntilDestroyed` everywhere; the old pattern of initializing subs with `of(null).subscribe()` and unsubscribing in a non-declared `ngOnDestroy` is gone.
- Removed dead code: unused `SecurityContext` gauge color helper with the broken `'#ffa50'` hex (5-digit color), the `setTimeout` rating hack, empty `ngOnInit`s.

---

## 8. Build & deployment

- **Node 24 / ≥ 22.22.3 required** (Angular 22 minimum). `netlify.toml` pins `NODE_VERSION = "24"`.
- `npm run build` produces both `dist/gamers-hub/browser` (static assets) and `dist/gamers-hub/server` (SSR server). Run locally with `node dist/gamers-hub/server/server.mjs`.
- **Netlify:** connect the repo and deploy — Netlify auto-detects Angular SSR and serves the server bundle through its functions, so crawlers get rendered HTML. The old `_redirects` SPA fallback file is no longer needed and was removed.
- Build-time Google Fonts inlining is disabled (`optimization.fonts: false`) because it requires network access at build time; fonts load via `<link>` with preconnect instead. Feel free to flip it back on if your CI has internet access.
- Unit test specs from the scaffold/old app were not ported (the originals were auto-generated stubs); the project is test-ready (Karma/Jasmine config included) if you want to add real specs.

---

## 9. Known notes

- The RAWG API key is the same public client key the old app shipped; rotate it at https://rawg.io/apidocs if you like (edit `src/app/core/api.config.ts`).
- SSR waits for the RAWG response before responding, so TTFB depends on RAWG latency. The HTTP transfer cache prevents a second fetch in the browser.
- `GTA6-Mobile`-style community entries come straight from the RAWG database — content is whatever the API returns.
