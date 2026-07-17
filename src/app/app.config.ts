/**
 * Application-wide providers (standalone bootstrap — no NgModules).
 */
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration, withHttpTransferCacheOptions } from '@angular/platform-browser';

import { routes } from './app.routes';
import { apiKeyInterceptor, httpErrorInterceptor } from './core/http.interceptors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideRouter(
      routes,
      // Restore scroll to top when navigating between list and details.
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      // Smooth cross-fade between routes on browsers that support the
      // View Transitions API (progressive enhancement, no-op elsewhere).
      withViewTransitions()
    ),

    // fetch-based HttpClient (required for SSR) + functional interceptors.
    provideHttpClient(withFetch(), withInterceptors([apiKeyInterceptor, httpErrorInterceptor])),

    // Hydration: reuse the server-rendered DOM instead of re-rendering,
    // and transfer server-side HTTP responses to the browser so the same
    // API calls are not repeated on startup.
    provideClientHydration(withHttpTransferCacheOptions({ includePostRequests: false })),
  ],
};
