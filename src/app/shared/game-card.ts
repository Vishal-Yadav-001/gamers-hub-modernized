/**
 * A single game card in the browse grid: cover art, title,
 * platforms and Metacritic badge. The whole card is a router link
 * (real <a> tag → crawlable, middle-click friendly).
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Game } from '../models/game.models';
import { PlatformIconsComponent } from './platform-icons';
import { ScoreBadgeComponent } from './score-badge';

@Component({
  selector: 'app-game-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, PlatformIconsComponent, ScoreBadgeComponent],
  template: `
    <a
      [routerLink]="['/details', game().id]"
      class="hud-panel group block h-full border border-line bg-surface transition
             hover:-translate-y-1 hover:border-neon/60 hover:shadow-[0_0_24px_-6px_var(--color-neon)]"
    >
      <!-- Cover art (fixed ratio so the grid never jumps while loading) -->
      <div class="relative aspect-video overflow-hidden bg-surface-2">
        @if (game().background_image) {
          <img
            [src]="game().background_image"
            [alt]="game().name + ' cover art'"
            class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        } @else {
          <div class="flex h-full items-center justify-center font-display text-xs tracking-widest text-muted">
            NO IMAGE
          </div>
        }
      </div>

      <!-- Meta -->
      <div class="flex items-start justify-between gap-3 p-4">
        <div class="min-w-0">
          <h2 class="truncate font-display text-base font-semibold text-ink group-hover:text-neon">
            {{ game().name }}
          </h2>
          <div class="mt-2.5">
            <app-platform-icons [platforms]="game().parent_platforms" />
          </div>
        </div>
        <app-score-badge [score]="game().metacritic" />
      </div>
    </a>
  `,
})
export class GameCardComponent {
  /** The game to render (required signal input). */
  readonly game = input.required<Game>();
}
