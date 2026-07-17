/**
 * Client routes. Both pages are lazy-loaded standalone components,
 * so the initial bundle stays small.
 */
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then(m => m.HomePage),
    title: 'GamersHub — Discover 500,000+ Video Games',
  },
  {
    // Kept the original URL shape (/search/:query) so old links still work.
    path: 'search/:query',
    loadComponent: () => import('./pages/home/home').then(m => m.HomePage),
  },
  {
    path: 'details/:id',
    loadComponent: () => import('./pages/details/details').then(m => m.DetailsPage),
  },
  // Anything unknown falls back to the browse page.
  { path: '**', redirectTo: '' },
];
