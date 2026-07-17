# GamersHub

Browse and search 500,000+ video games (ratings, screenshots, trailers, platforms) — powered by the [RAWG](https://rawg.io) API.

Rebuilt on the latest Angular: standalone components, signals, zoneless change detection, built-in control flow, SSR + hydration, and a custom Tailwind CSS v4 "HUD" design.

## Requirements
- Node.js 24 (or ≥ 22.22.3)

## Run locally
```bash
npm install
npm start          # dev server with SSR at http://localhost:4200
```

## Production build & serve
```bash
npm run build
node dist/gamers-hub/server/server.mjs   # SSR server at http://localhost:4000
```

## Deploy (Netlify)
Push to Git and connect the repo — Netlify auto-detects Angular SSR (see `netlify.toml`).
`angular.json → security.allowedHosts` already allows `*.netlify.app`; add your custom domain there if you attach one.

## API key
The public RAWG key lives in `src/app/core/api.config.ts`. Swap in your own from https://rawg.io/apidocs.

See `CHANGES.md` for the full list of changes from the original Angular 13 version.
