import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

export type ColumnStatus = 'idle' | 'loading' | 'error' | 'ready';

@Component({
  selector: 'app-column-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-sm"
    >
      <header class="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <div>
          <h2 class="text-base font-semibold text-slate-900">{{ title() }}</h2>
          <p class="text-xs text-slate-500">{{ subtitle() }}</p>
        </div>
        <span
          class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
          [class.bg-slate-100]="status() === 'idle'"
          [class.text-slate-600]="status() === 'idle'"
          [class.bg-amber-100]="status() === 'loading'"
          [class.text-amber-700]="status() === 'loading'"
          [class.bg-rose-100]="status() === 'error'"
          [class.text-rose-700]="status() === 'error'"
          [class.bg-emerald-100]="status() === 'ready'"
          [class.text-emerald-700]="status() === 'ready'"
        >
          <span
            class="h-1.5 w-1.5 rounded-full"
            [class.bg-slate-400]="status() === 'idle'"
            [class.bg-amber-500]="status() === 'loading'"
            [class.bg-rose-500]="status() === 'error'"
            [class.bg-emerald-500]="status() === 'ready'"
          ></span>
          {{ statusLabel() }}
        </span>
      </header>
      <div class="flex flex-1 flex-col gap-3 overflow-auto p-4">
        <ng-content></ng-content>
      </div>
    </section>
  `,
})
export class ColumnShell {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly status = input<ColumnStatus>('idle');

  statusLabel() {
    switch (this.status()) {
      case 'loading':
        return 'Loading';
      case 'error':
        return 'Error';
      case 'ready':
        return 'Ready';
      default:
        return 'Idle';
    }
  }
}
