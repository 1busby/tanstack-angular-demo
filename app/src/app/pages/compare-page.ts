import { ChangeDetectionStrategy, Component } from '@angular/core';

import { SignalsColumn } from './signals/signals-column';
import { TanstackColumn } from './tanstack/tanstack-column';

@Component({
  selector: 'app-compare-page',
  imports: [TanstackColumn, SignalsColumn],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid h-full grid-cols-1 gap-6 p-6 lg:grid-cols-2">
      <app-tanstack-column />
      <app-signals-column />
    </div>
  `,
})
export class ComparePage {}
