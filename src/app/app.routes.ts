import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login-page.component').then((m) => m.LoginPageComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shell/app-shell.component').then((m) => m.AppShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./features/home/home-page.component').then((m) => m.HomePageComponent)
      },
      {
        path: 'buildings',
        loadComponent: () =>
          import('./features/buildings/buildings-page.component').then(
            (m) => m.BuildingsPageComponent
          )
      },
      {
        path: 'buildings/new',
        loadComponent: () =>
          import('./features/building-form/building-form-page.component').then(
            (m) => m.BuildingFormPageComponent
          )
      },
      {
        path: 'buildings/:id/edit',
        loadComponent: () =>
          import('./features/building-form/building-form-page.component').then(
            (m) => m.BuildingFormPageComponent
          )
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
