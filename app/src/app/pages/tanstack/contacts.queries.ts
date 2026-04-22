import { inject } from '@angular/core';
import {
  injectMutation,
  injectQuery,
  QueryClient,
} from '@tanstack/angular-query-experimental';
import { lastValueFrom } from 'rxjs';

import { ContactsApi } from '../../core/api';
import type { Contact, ContactPatch, NewContact } from '../../core/contact.model';

export const contactsKey = ['contacts'] as const;

export function injectContactsQuery() {
  const api = inject(ContactsApi);
  return injectQuery(() => ({
    queryKey: contactsKey,
    queryFn: () => lastValueFrom(api.list()),
  }));
}

export function injectCreateContactMutation() {
  const api = inject(ContactsApi);
  const qc = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (contact: NewContact) => lastValueFrom(api.create(contact)),
    onSuccess: () => qc.invalidateQueries({ queryKey: contactsKey }),
  }));
}

export function injectUpdateContactMutation() {
  const api = inject(ContactsApi);
  const qc = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (vars: { id: string; patch: ContactPatch }) =>
      lastValueFrom(api.update(vars.id, vars.patch)),
    onSuccess: () => qc.invalidateQueries({ queryKey: contactsKey }),
  }));
}

/**
 * Delete mutation with optimistic update: immediately removes the row from
 * the cached list, rolls back on error, and reconciles via invalidation.
 */
export function injectDeleteContactMutation() {
  const api = inject(ContactsApi);
  const qc = inject(QueryClient);

  return injectMutation(() => ({
    mutationFn: (id: string) => lastValueFrom(api.remove(id)),
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: contactsKey });
      const previous = qc.getQueryData<Contact[]>(contactsKey);
      qc.setQueryData<Contact[]>(contactsKey, (old) =>
        (old ?? []).filter((c) => c.id !== id),
      );
      return { previous };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) {
        qc.setQueryData(contactsKey, ctx.previous);
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: contactsKey }),
  }));
}
