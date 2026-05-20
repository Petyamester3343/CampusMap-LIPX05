import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { map } from 'rxjs';

const API_BASE_URL = 'http://localhost:3000';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api')) {
    return next(req);
  }

  if (req.url === '/api/login' && req.method === 'POST') {
    const credentials = req.body as { username: string; password: string };
    const query = new URLSearchParams({
      username: credentials.username,
      password: credentials.password
    });

    return next(
      req.clone({
        method: 'GET',
        url: `${API_BASE_URL}/users?${query.toString()}`,
        body: undefined
      })
    ).pipe(
      map((event) => {
        if (!(event instanceof HttpResponse)) {
          return event;
        }

        const users = (event.body ?? []) as Array<{
          id: string;
          username: string;
          displayName: string;
        }>;

        if (!users.length) {
          throw new HttpErrorResponse({
            status: 401,
            statusText: 'Unauthorized',
            error: { message: 'Hibás felhasználónév vagy jelszó.' }
          });
        }

        const user = users[0];

        return new HttpResponse({
          status: 200,
          body: {
            token: `mock-token-${user.id}`,
            user
          }
        });
      })
    );
  }

  const backendUrl = `${API_BASE_URL}${req.url.replace('/api', '')}`;
  return next(req.clone({ url: backendUrl }));
};
