import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import {
  provideTanStackQuery,
  QueryClient,
} from '@tanstack/angular-query-experimental';

import { routes } from './app.routes';

const retryDelay = (attempt: number) =>
  Math.min(1000 * 2 ** attempt, 30_000);

function isClientError(error: unknown): boolean {
  const status =
    error instanceof HttpErrorResponse
      ? error.status
      : (error as { status?: number } | null)?.status;
  return typeof status === 'number' && status >= 400 && status < 500;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    provideTanStackQuery(
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 10_000,
            refetchOnWindowFocus: false,
            retry: (failureCount, error) => {
              if (isClientError(error)) return false;
              return failureCount < 3;
            },
            retryDelay,
          },
          mutations: {
            retry: (failureCount, error) => {
              if (isClientError(error)) return false;
              return failureCount < 2;
            },
            retryDelay,
          },
        },
      }),
    ),
  ],
};
