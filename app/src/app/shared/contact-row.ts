import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import type { Contact } from '../core/contact.model';

@Component({
  selector: 'app-contact-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
      [class.opacity-50]="busy()"
    >
      <div class="min-w-0 flex-1">
        <div class="truncate font-medium text-slate-900">{{ contact().name }}</div>
        <div class="truncate text-xs text-slate-500">
          {{ contact().email }} &middot; {{ contact().phone }}
        </div>
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <button
          type="button"
          class="rounded px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
          [disabled]="busy()"
          (click)="edit.emit(contact())"
        >
          Edit
        </button>
        <button
          type="button"
          class="rounded px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
          [disabled]="busy()"
          (click)="remove.emit(contact())"
        >
          Delete
        </button>
      </div>
    </div>
  `,
})
export class ContactRow {
  readonly contact = input.required<Contact>();
  readonly busy = input<boolean>(false);

  readonly edit = output<Contact>();
  readonly remove = output<Contact>();
}
