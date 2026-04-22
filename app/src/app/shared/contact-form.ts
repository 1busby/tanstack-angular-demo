import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import type { Contact, NewContact } from '../core/contact.model';

@Component({
  selector: 'app-contact-form',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      (submit)="$event.preventDefault(); submit()"
      class="flex flex-col gap-2 rounded-md border border-slate-200 bg-white p-3"
    >
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <input
          type="text"
          placeholder="Name"
          class="rounded border border-slate-300 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
          [ngModel]="name()"
          (ngModelChange)="name.set($event)"
          name="name"
          required
        />
        <input
          type="email"
          placeholder="Email"
          class="rounded border border-slate-300 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
          [ngModel]="email()"
          (ngModelChange)="email.set($event)"
          name="email"
          required
        />
        <input
          type="tel"
          placeholder="Phone"
          class="rounded border border-slate-300 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
          [ngModel]="phone()"
          (ngModelChange)="phone.set($event)"
          name="phone"
          required
        />
      </div>
      <div class="flex items-center justify-end gap-2">
        @if (editing()) {
          <button
            type="button"
            class="rounded px-3 py-1 text-sm text-slate-600 hover:bg-slate-100"
            [disabled]="pending()"
            (click)="cancel.emit()"
          >
            Cancel
          </button>
        }
        <button
          type="submit"
          class="rounded bg-indigo-600 px-3 py-1 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          [disabled]="!canSubmit() || pending()"
        >
          {{ pending() ? 'Saving...' : editing() ? 'Update' : 'Add contact' }}
        </button>
      </div>
    </form>
  `,
})
export class ContactForm {
  readonly editingContact = input<Contact | null>(null);
  readonly pending = input<boolean>(false);

  readonly save = output<NewContact>();
  readonly cancel = output<void>();

  readonly name = signal('');
  readonly email = signal('');
  readonly phone = signal('');

  readonly editing = computed(() => this.editingContact() !== null);

  readonly canSubmit = computed(
    () =>
      this.name().trim().length > 0 &&
      this.email().trim().length > 0 &&
      this.phone().trim().length > 0,
  );

  constructor() {
    effect(() => {
      const c = this.editingContact();
      if (c) {
        this.name.set(c.name);
        this.email.set(c.email);
        this.phone.set(c.phone);
      } else {
        this.name.set('');
        this.email.set('');
        this.phone.set('');
      }
    });
  }

  submit() {
    if (!this.canSubmit()) return;
    this.save.emit({
      name: this.name().trim(),
      email: this.email().trim(),
      phone: this.phone().trim(),
    });
    if (!this.editing()) {
      this.name.set('');
      this.email.set('');
      this.phone.set('');
    }
  }
}
