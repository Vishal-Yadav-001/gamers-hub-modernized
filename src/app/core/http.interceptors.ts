/**
 * Functional HTTP interceptors (modern replacement for the old
 * class-based `HttpInterceptor` implementations from Angular 13).
 *
 * Registered in `app.config.ts` via `provideHttpClient(withInterceptors([...]))`.
 */
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL, API_KEY } from './api.config';

/**
 * Appends the RAWG API key to every request that targets the games API.
 * Requests to other hosts (fonts, media, etc.) pass through untouched.
 */
export const apiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_BASE_URL)) {
    return next(req);
  }
  return next(req.clone({ setParams: { key: API_KEY } }));
};

/**
 * Central error logging. Errors are logged once here and re-thrown as
 * `HttpErrorResponse` so components can react (e.g. show an error state)
 * without duplicating logging logic.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error(`[HTTP ${error.status}] ${req.method} ${req.url}`, error.message);
      return throwError(() => error);
    })
  );
