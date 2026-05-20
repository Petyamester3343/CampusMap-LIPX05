import { computed, effect, inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState
} from '@ngrx/signals';
import { catchError, EMPTY, finalize, tap } from 'rxjs';
import { LoginCredentials } from '../models/auth.models';
import { AuthApiService } from '../services/auth-api.service';
import { NotificationService } from '../services/notification.service';

const AUTH_STORAGE_KEY = 'campus-map-auth';

type AuthState = {
  token: string | null;
  user: { id: string; username: string; displayName: string } | null;
  loading: boolean;
};

const readInitialState = (): AuthState => {
  const persisted = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!persisted) {
    return { token: null, user: null, loading: false };
  }

  try {
    return JSON.parse(persisted) as AuthState;
  } catch {
    return { token: null, user: null, loading: false };
  }
};

const AuthSignalStore = signalStore(
  { providedIn: 'root' },
  withState<AuthState>(readInitialState()),
  withComputed((store) => ({
    isAuthenticated: computed(() => Boolean(store.token()))
  })),
  withMethods((
    store,
    authApi = inject(AuthApiService),
    router = inject(Router),
    notification = inject(NotificationService)
  ) => ({
    login(credentials: LoginCredentials) {
      patchState(store, { loading: true });

      authApi
        .login(credentials)
        .pipe(
          tap((session) => {
            patchState(store, {
              token: session.token,
              user: session.user,
              loading: false
            });
            notification.success(`Sikeres bejelentkezes: ${session.user.displayName}`);
            void router.navigateByUrl('/');
          }),
          catchError((error) => {
            const message =
              error?.status === 0
                ? 'A mock API nem erheto el. Inditsd el a json-server szolgaltatast.'
                : error?.error?.message ?? 'A bejelentkezes sikertelen.';
            notification.error(message);
            return EMPTY;
          }),
          finalize(() => patchState(store, { loading: false }))
        )
        .subscribe();
    },
    logout(showMessage = true) {
      patchState(store, { token: null, user: null, loading: false });
      if (showMessage) {
        notification.success('Sikeres kijelentkezes.');
      }
      void router.navigateByUrl('/login');
    }
  }))
);

@Injectable({ providedIn: 'root' })
export class AuthStore extends AuthSignalStore {
  constructor() {
    super();

    effect(() => {
      const state = {
        token: this.token(),
        user: this.user(),
        loading: false
      };

      if (state.token && state.user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    });
  }
}
