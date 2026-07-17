/**
 * Metacritic-style score badge. Color follows the familiar convention:
 * green ≥ 75, yellow ≥ 50, red below. Renders nothing when no score exists.
 *
 * Uses signal inputs + OnPush — the whole app is zoneless.
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-score-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (score() !== null && score() !== undefined) {
      <span
        class="inline-flex h-9 w-9 items-center justify-center border font-display text-sm font-bold"
        [class]="colorClasses()"
        [attr.aria-label]="'Metacritic score ' + score()"
        title="Metacritic score"
      >
        {{ score() }}
      </span>
    }
  `,
})
export class ScoreBadgeComponent {
  /** Metacritic score 0–100, or null when the game has none. */
  readonly score = input<number | null | undefined>(null);

  /** Tailwind classes derived from the score bucket. */
  protected readonly colorClasses = computed(() => {
    const s = this.score() ?? 0;
    if (s >= 75) return 'border-score-high/60 bg-score-high/10 text-score-high';
    if (s >= 50) return 'border-score-mid/60 bg-score-mid/10 text-score-mid';
    return 'border-score-low/60 bg-score-low/10 text-score-low';
  });
}
