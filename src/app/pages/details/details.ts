/**
 * DetailsPage — full game view: hero banner, score, about / screenshots /
 * trailers tabs. Replaces Angular Material tabs + angular-gauge with a
 * lightweight custom implementation (two fewer dependencies).
 */
import { ChangeDetectionStrategy, Component, DestroyRef, SecurityContext, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, Meta, Title } from '@angular/platform-browser';

import { Game } from '../../models/game.models';
import { GameService } from '../../services/game.service';
import { PlatformIconsComponent } from '../../shared/platform-icons';
import { ScoreBadgeComponent } from '../../shared/score-badge';

type LoadStatus = 'loading' | 'success' | 'error';
type Tab = 'about' | 'screenshots' | 'trailers';

@Component({
  selector: 'app-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, PlatformIconsComponent, ScoreBadgeComponent],
  templateUrl: './details.html',
})
export class DetailsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly gameService = inject(GameService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  // ---- State signals ------------------------------------------------------

  protected readonly status = signal<LoadStatus>('loading');
  protected readonly game = signal<Game | null>(null);
  protected readonly activeTab = signal<Tab>('about');

  /** Game description HTML from the API, sanitized (XSS-safe) once per game. */
  protected readonly descriptionHtml = computed<string | null>(() => {
    const description = this.game()?.description;
    return description ? this.sanitizer.sanitize(SecurityContext.HTML, description) : null;
  });

  /** Community thumbs up ("exceptional") / down ("skip") counts. */
  protected readonly votesUp = computed(
    () => this.game()?.ratings?.find(r => r.title === 'exceptional')?.count ?? 0
  );
  protected readonly votesDown = computed(
    () => this.game()?.ratings?.find(r => r.title === 'skip')?.count ?? 0
  );

  constructor() {
    // React to :id changes (including in-app navigation between games).
    this.route.params
      .pipe(takeUntilDestroyed())
      .subscribe(params => this.fetchDetails(params['id']));
  }

  protected selectTab(tab: Tab): void {
    this.activeTab.set(tab);
  }

  protected retry(): void {
    this.fetchDetails(this.route.snapshot.params['id']);
  }

  private fetchDetails(id: string): void {
    this.status.set('loading');
    this.activeTab.set('about');

    this.gameService
      .getGameDetails(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: game => {
          this.game.set(game);
          this.status.set('success');
          this.updateSeoTags(game);
        },
        error: () => this.status.set('error'),
      });
  }

  /** Title / description / OG image per game — rendered into the SSR HTML. */
  private updateSeoTags(game: Game): void {
    this.title.setTitle(`${game.name} — Ratings, Screenshots & Trailers | GamersHub`);

    const genres = game.genres?.map(g => g.name).join(', ');
    const description = `${game.name}${genres ? ` (${genres})` : ''} — release date, Metacritic score, screenshots and trailers on GamersHub.`;

    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: game.name });
    this.meta.updateTag({ property: 'og:description', content: description });
    if (game.background_image) {
      this.meta.updateTag({ property: 'og:image', content: game.background_image });
    }
  }
}
