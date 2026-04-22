import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ComparePage } from './pages/compare-page';

@Component({
  selector: 'app-root',
  imports: [ComparePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col">
      <header class="border-b border-slate-200 bg-white">
        <div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 class="text-lg font-semibold text-slate-900">
              TanStack Query vs Signals service
            </h1>
            <p class="text-sm text-slate-500">
              Same backend, same UI, two state-management approaches side by side.
            </p>
          </div>
          <a
            href="https://tanstack.com/query/latest/docs/framework/angular/overview"
            target="_blank"
            rel="noreferrer"
            class="text-xs font-medium text-indigo-600 hover:underline"
          >
            TanStack Angular docs
          </a>
        </div>
      </header>
      <main class="mx-auto w-full max-w-7xl flex-1">
        <app-compare-page />
      </main>
      <footer class="border-t border-slate-200 bg-white">
        <div class="mx-auto max-w-7xl px-6 py-3 text-xs text-slate-500">
          Left column uses
          <code class="rounded bg-slate-100 px-1">@tanstack/angular-query-experimental</code>.
          Right column uses a plain service with <code class="rounded bg-slate-100 px-1">signal()</code>.
          Mutations are scoped to each column's own state.
        </div>
      </footer>
    </div>
  `,
})
export class App {}
