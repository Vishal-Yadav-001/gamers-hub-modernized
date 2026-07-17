/**
 * Sticky site header: logo + game search.
 *
 * Submitting the form navigates to /search/:query, which the HomePage
 * reads back out of the route — the URL stays the single source of truth
 * for search state (shareable / back-button friendly).
 */
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-header',
  imports: [RouterLink, FormsModule],
  template: `
    <header class="sticky top-0 z-40 border-b border-line bg-void/85 backdrop-blur">
      <div class="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <!-- Logo -->
        <a routerLink="/" class="group flex shrink-0 items-center gap-2" aria-label="GamersHub home">
          <!-- Gamepad glyph -->
          <svg class="h-7 w-7 text-neon transition-transform group-hover:-rotate-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7.97 4h8.06c3.02 0 5.5 2.36 5.66 5.38l.3 5.62a3.4 3.4 0 0 1-6.06 2.28L14.6 15.6a2 2 0 0 0-1.57-.76h-2.06a2 2 0 0 0-1.57.76l-1.33 1.68A3.4 3.4 0 0 1 2 14.99l.3-5.6A5.67 5.67 0 0 1 7.97 4Zm.03 3.25c-.41 0-.75.34-.75.75v1H6.5a.75.75 0 0 0 0 1.5h.75v1a.75.75 0 0 0 1.5 0v-1h.75a.75.75 0 0 0 0-1.5h-.75V8c0-.41-.34-.75-.75-.75Zm7.25.25a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm2.5 2.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>
          </svg>
          <span class="hidden font-display text-lg font-bold tracking-widest text-ink sm:inline">
            GAMERS<span class="text-neon">HUB</span>
          </span>
        </a>

        <!-- Search -->
        <form class="flex min-w-0 flex-1 items-center gap-2" role="search" (ngSubmit)="onSubmit()">
          <label class="sr-only" for="game-search">Search games</label>
          <input
            id="game-search"
            name="search"
            type="search"
            autocomplete="off"
            [(ngModel)]="query"
            placeholder="Search 500,000+ games…"
            class="hud-panel w-full min-w-0 border border-line bg-surface-2 px-4 py-2 text-sm text-ink placeholder:text-muted focus:border-neon"
          />
          <button
            type="submit"
            class="hud-panel shrink-0 bg-neon px-4 py-2 font-display text-sm font-semibold tracking-wide text-void transition hover:brightness-110"
          >
            Search
          </button>
        </form>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  private readonly router = inject(Router);

  /** Two-way bound search text. */
  protected readonly query = signal('');

  /** Navigate to the search route; empty input returns to browse. */
  protected onSubmit(): void {
    const q = this.query().trim();
    this.router.navigate(q ? ['search', q] : ['/']);
  }
}
