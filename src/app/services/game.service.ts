/**
 * GameService — the single gateway to the RAWG API.
 *
 * Kept as thin Observables; components convert responses into signals.
 * With SSR + hydration enabled, responses fetched on the server are
 * transferred to the browser automatically (no duplicate requests).
 */
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { API_BASE_URL } from '../core/api.config';
import { ApiResponse, Game, Screenshot, Trailer } from '../models/game.models';

/** Number of games fetched per page on the browse grid. */
export const PAGE_SIZE = 20;

@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly http = inject(HttpClient);

  /**
   * Fetches a page of games.
   *
   * @param ordering RAWG `ordering` value ('' lets the API decide relevance)
   * @param search   optional free-text query
   * @param page     1-based page index for pagination / "load more"
   */
  getGames(ordering: string, search?: string, page = 1): Observable<ApiResponse<Game>> {
    let params = new HttpParams()
      .set('page', page)
      .set('page_size', PAGE_SIZE);

    if (ordering) params = params.set('ordering', ordering);
    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<Game>>(API_BASE_URL, { params });
  }

  /**
   * Fetches full game details plus screenshots and trailers in parallel,
   * merged into a single `Game` object for the details page.
   */
  getGameDetails(id: string): Observable<Game> {
    return forkJoin({
      info: this.http.get<Game>(`${API_BASE_URL}/${id}`),
      screenshots: this.http.get<ApiResponse<Screenshot>>(`${API_BASE_URL}/${id}/screenshots`),
      trailers: this.http.get<ApiResponse<Trailer>>(`${API_BASE_URL}/${id}/movies`),
    }).pipe(
      map(({ info, screenshots, trailers }) => ({
        ...info,
        screenshots: screenshots?.results ?? [],
        trailers: trailers?.results ?? [],
      }))
    );
  }
}
