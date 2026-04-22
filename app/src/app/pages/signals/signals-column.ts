import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';

import { ColumnShell, type ColumnStatus } from '../../shared/column-shell';
import { ContactForm } from '../../shared/contact-form';
import { ContactRow } from '../../shared/contact-row';
import type { Contact, NewContact } from '../../core/contact.model';
import { ContactsStore } from './contacts.store';

@Component({
  selector: 'app-signals-column',
  imports: [ColumnShell, ContactForm, ContactRow],
  providers: [ContactsStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-column-shell
      title="Signals service"
      subtitle="Hand-rolled store with signal() + manual load/add/update/remove"
      [status]="status()"
    >
      <app-contact-form
        [editingContact]="editing()"
        [pending]="store.saving()"
        (save)="onSave($event)"
        (cancel)="editing.set(null)"
      />

      @if (store.loading() && !store.loaded()) {
        <p class="text-sm text-slate-500">Loading contacts...</p>
      } @else if (store.hasError() && !store.loaded()) {
        <p class="text-sm text-rose-600">Failed to load: {{ store.error() }}</p>
      } @else {
        <div class="flex flex-col gap-2">
          @for (contact of store.contacts(); track contact.id) {
            <app-contact-row
              [contact]="contact"
              [busy]="store.busyId() === contact.id"
              (edit)="editing.set($event)"
              (remove)="store.remove($event.id)"
            />
          } @empty {
            <p class="text-sm italic text-slate-500">No contacts yet.</p>
          }
        </div>
      }

      @if (store.hasError() && store.loaded()) {
        <p class="text-xs text-rose-600">Last error: {{ store.error() }}</p>
      }

      <footer class="mt-auto pt-3 text-xs text-slate-500">
        <div>
          loading: {{ store.loading() }} &middot; saving: {{ store.saving() }}
          &middot; busyId: {{ store.busyId() ?? '—' }}
        </div>
        @if (store.retryAttempt() > 0) {
          <div class="text-amber-600">
            Retrying... attempt {{ store.retryAttempt() }}
          </div>
        }
      </footer>
    </app-column-shell>
  `,
})
export class SignalsColumn implements OnInit {
  protected readonly store = inject(ContactsStore);
  protected readonly editing = signal<Contact | null>(null);

  protected readonly status = computed<ColumnStatus>(() => {
    if (this.store.loading() && !this.store.loaded()) return 'loading';
    if (this.store.hasError() && !this.store.loaded()) return 'error';
    if (this.store.loaded()) return 'ready';
    return 'idle';
  });

  ngOnInit(): void {
    void this.store.load();
  }

  protected async onSave(values: NewContact) {
    const current = this.editing();
    if (current) {
      await this.store.update(current.id, values);
      if (!this.store.hasError()) this.editing.set(null);
    } else {
      await this.store.add(values);
    }
  }
}
