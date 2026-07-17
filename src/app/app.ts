/**
 * Root application shell: sticky header + routed page content.
 * Standalone component (the app has no NgModules).
 */
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './layout/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent],
  template: `
    <app-header />
    <main class="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
      <router-outlet />
    </main>
    <footer class="border-t border-line py-6 text-center text-xs text-muted">
      Game data by
      <a class="text-neon hover:underline" href="https://rawg.io" target="_blank" rel="noopener">RAWG</a>
      · Built with Angular
    </footer>
  `,
})
export class App {}
