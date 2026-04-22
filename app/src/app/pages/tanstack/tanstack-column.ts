import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';

import { ColumnShell, type ColumnStatus } from '../../shared/column-shell';
import { ContactForm } from '../../shared/contact-form';
import { ContactRow } from '../../shared/contact-row';
import type { Contact, NewContact } from '../../core/contact.model';
import {
  injectContactsQuery,
  injectCreateContactMutation,
  injectDeleteContactMutation,
  injectUpdateContactMutation,
} from './contacts.queries';

@Component({
  selector: 'app-tanstack-column',
  imports: [ColumnShell, ContactForm, ContactRow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-column-shell
      title="TanStack Query"
      subtitle="injectQuery + injectMutation (with cache invalidation)"
      [status]="status()"
    >
      <app-contact-form
        [editingContact]="editing()"
        [pending]="isSaving()"
        (save)="onSave($event)"
        (cancel)="editing.set(null)"
      />

      @if (query.isPending()) {
        <p class="text-sm text-slate-500">Loading contacts...</p>
      } @else if (query.isError()) {
        <p class="text-sm text-rose-600">
          Failed to load: {{ query.error().message }}
        </p>
      } @else {
        <div class="flex flex-col gap-2">
          @for (contact of query.data(); track contact.id) {
            <app-contact-row
              [contact]="contact"
              [busy]="isBusy(contact.id)"
              (edit)="editing.set($event)"
              (remove)="remove.mutate($event.id)"
            />
          } @empty {
            <p class="text-sm italic text-slate-500">No contacts yet.</p>
          }
        </div>
      }

      <footer class="mt-auto pt-3 text-xs text-slate-500">
        <div>Fetch status: {{ query.fetchStatus() }}</div>
        @if (create.isPending()) {
          <div>Creating...</div>
        }
        @if (update.isPending()) {
          <div>Updating...</div>
        }
        @if (query.failureCount() > 0) {
          <div class="text-amber-600">
            Query retrying... attempt {{ query.failureCount() }}
          </div>
        }
        @if (create.failureCount() > 0) {
          <div class="text-amber-600">
            Create retrying... attempt {{ create.failureCount() }}
          </div>
        }
        @if (update.failureCount() > 0) {
          <div class="text-amber-600">
            Update retrying... attempt {{ update.failureCount() }}
          </div>
        }
        @if (remove.failureCount() > 0) {
          <div class="text-amber-600">
            Delete retrying... attempt {{ remove.failureCount() }}
          </div>
        }
      </footer>
    </app-column-shell>
  `,
})
export class TanstackColumn {
  protected readonly editing = signal<Contact | null>(null);

  protected readonly query = injectContactsQuery();
  protected readonly create = injectCreateContactMutation();
  protected readonly update = injectUpdateContactMutation();
  protected readonly remove = injectDeleteContactMutation();

  protected readonly isSaving = computed(
    () => this.create.isPending() || this.update.isPending(),
  );

  protected readonly status = computed<ColumnStatus>(() => {
    if (this.query.isPending()) return 'loading';
    if (this.query.isError()) return 'error';
    return 'ready';
  });

  protected isBusy(id: string) {
    const del = this.remove;
    return del.isPending() && del.variables() === id;
  }

  protected onSave(values: NewContact) {
    const current = this.editing();
    if (current) {
      this.update.mutate(
        { id: current.id, patch: values },
        { onSuccess: () => this.editing.set(null) },
      );
    } else {
      this.create.mutate(values);
    }
  }
}
