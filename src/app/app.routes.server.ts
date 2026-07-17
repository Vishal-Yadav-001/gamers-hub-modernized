/**
 * Server rendering configuration.
 *
 * Every route is rendered on the server per-request (RenderMode.Server),
 * so crawlers and social scrapers receive fully populated HTML — the
 * game grid and details content are in the initial response, not
 * fetched later by JavaScript. This fixes the "empty page for crawlers"
 * problem of the old client-only build.
 */
import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Server,
  },
];
