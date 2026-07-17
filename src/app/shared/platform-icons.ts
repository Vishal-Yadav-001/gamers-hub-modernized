/**
 * Row of platform icons (PC, PlayStation, Xbox, …) for a game.
 * Icon SVGs live in /public/assets/platforms and are matched by
 * the platform `slug` from the API. Unknown slugs are filtered out
 * so a new API platform never produces a broken image.
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ParentPlatform } from '../models/game.models';

/** Slugs we ship an SVG for. */
const KNOWN_PLATFORMS = new Set([
  'pc', 'playstation', 'xbox', 'nintendo', 'mac', 'linux',
  'android', 'ios', 'web', 'sega', 'commodore-amiga',
]);

@Component({
  selector: 'app-platform-icons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-2.5">
      @for (p of known(); track p.platform.id) {
        <img
          class="h-4 w-4 opacity-80"
          [src]="'/assets/platforms/' + p.platform.slug + '.svg'"
          [alt]="p.platform.name"
          [title]="p.platform.name"
          loading="lazy"
        />
      }
    </div>
  `,
})
export class PlatformIconsComponent {
  /** parent_platforms array straight from the API. */
  readonly platforms = input<ParentPlatform[] | undefined>([]);

  /** Only platforms we have an icon for. */
  protected readonly known = computed(() =>
    (this.platforms() ?? []).filter(p => KNOWN_PLATFORMS.has(p.platform.slug))
  );
}
