/**
 * HomePage — the browse/search grid.
 *
 * State is signal-based and driven entirely by the URL:
 *   /               → browse (Relevance order by default)
 *   /search/:query  → search results
 *
 * UX states covered (all missing in the original app):
 *   loading  → shimmering skeleton cards (no more blank screen)
 *   error    → message + retry button
 *   empty    → friendly "no results" panel
 *   success  → game grid + "Load more" pagination
 */
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { map } from 'rxjs';

import { Game, SORT_OPTIONS } from '../../models/game.models';
import { GameService, PAGE_SIZE } from '../../services/game.service';
import { GameCardComponent } from '../../shared/game-card';

type LoadStatus = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, GameCardComponent],
  templateUrl: './home.html',
})
export class HomePage {
  private readonly gameService = inject(GameService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  /** Sort options rendered in the <select>. */
  protected readonly sortOptions = SORT_OPTIONS;

  // ---- State signals ------------------------------------------------------

  /** Current sort ('' = API relevance order). */
  protected readonly sort = signal('');

  /** Search term taken from the route (null on plain browse). */
  protected readonly searchQuery = toSignal(
    this.route.params.pipe(map(p => (p['query'] as string) ?? null)),
    { initialValue: null }
  );

  /** Accumulated list of games across pages. */
  protected readonly games = signal<Game[]>([]);

  /** Request status of the *initial* page load. */
  protected readonly status = signal<LoadStatus>('loading');

  /** True while an additional page is being appended. */
  protected readonly loadingMore = signal(false);

  /** True when the API still has more pages to serve. */
  protected readonly hasMore = signal(false);

  private page = 1;

  /** Skeleton placeholders shown during the initial load. */
  protected readonly skeletons = Array.from({ length: PAGE_SIZE }, (_, i) => i);

  /** Heading text: "Search: zelda" vs "Top games". */
  protected readonly heading = computed(() =>
    this.searchQuery() ? `Search: ${this.searchQuery()}` : 'Discover games'
  );

  constructor() {
    // Re-fetch (and reset pagination) whenever the search route param changes.
    this.route.params
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.updateSeoTags();
        this.fetchGames({ reset: true });
      });
  }

  /** Handles the sort <select> change. */
  protected onSortChange(): void {
    this.fetchGames({ reset: true });
  }

  /** "Load more" button handler — appends the next page. */
  protected loadMore(): void {
    if (this.loadingMore() || !this.hasMore()) return;
    this.page += 1;
    this.fetchGames({ reset: false });
  }

  /** Retry after an error. */
  protected retry(): void {
    this.fetchGames({ reset: true });
  }

  /**
   * Central fetch routine.
   * @param reset true → replace the list (new search/sort), false → append page.
   */
  private fetchGames({ reset }: { reset: boolean }): void {
    if (reset) {
      this.page = 1;
      this.status.set('loading');
      this.games.set([]);
    } else {
      this.loadingMore.set(true);
    }

    this.gameService
      .getGames(this.sort(), this.searchQuery() ?? undefined, this.page)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: resp => {
          this.games.update(list => (reset ? resp.results : [...list, ...resp.results]));
          this.hasMore.set(resp.next !== null);
          this.status.set('success');
          this.loadingMore.set(false);
        },
        error: () => {
          // Appending failed → keep what we have; initial load failed → error state.
          if (reset) this.status.set('error');
          this.loadingMore.set(false);
        },
      });
  }

  /** Page <title> + description for SEO; runs on the server too. */
  private updateSeoTags(): void {
    const q = this.searchQuery();
    const title = q
      ? `${q} — Game Search | GamersHub`
      : 'GamersHub — Discover 500,000+ Video Games';
    this.title.setTitle(title);
    this.meta.updateTag({
      name: 'description',
      content: q
        ? `Search results for "${q}" — ratings, platforms and release dates on GamersHub.`
        : 'Browse and search 500,000+ video games with ratings, screenshots, trailers and platform info.',
    });
  }
}
