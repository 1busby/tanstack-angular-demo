import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

import { ContactsApi } from '../../core/api';
import type { Contact, ContactPatch, NewContact } from '../../core/contact.model';

/**
 * Hand-rolled signals-based store. Provided at the component level (not root)
 * so the signals column owns its own independent copy of the list — useful
 * for demonstrating that mutations on this side do NOT affect the TanStack
 * column's cache.
 *
 * This store also hand-rolls retry-with-backoff to mirror what TanStack Query
 * gives us for free via `QueryClient` defaults in `app.config.ts`.
 */
@Injectable()
export class ContactsStore {
  private api = inject(ContactsApi);

  readonly contacts = signal<Contact[]>([]);
  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly busyId = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly loaded = signal<boolean>(false);
  /** Current retry attempt for whichever call is in flight (0 = first try). */
  readonly retryAttempt = signal<number>(0);

  readonly hasError = computed(() => this.error() !== null);

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const list = await this.retryWithBackoff(
        () => lastValueFrom(this.api.list()),
        { retries: 3 },
      );
      this.contacts.set(list);
      this.loaded.set(true);
    } catch (err) {
      this.error.set(this.toMessage(err));
    } finally {
      this.loading.set(false);
    }
  }

  async add(contact: NewContact): Promise<void> {
    this.saving.set(true);
    this.error.set(null);
    try {
      const created = await this.retryWithBackoff(
        () => lastValueFrom(this.api.create(contact)),
        { retries: 2 },
      );
      this.contacts.update((list) => [...list, created]);
    } catch (err) {
      this.error.set(this.toMessage(err));
    } finally {
      this.saving.set(false);
    }
  }

  async update(id: string, patch: ContactPatch): Promise<void> {
    this.saving.set(true);
    this.busyId.set(id);
    this.error.set(null);
    try {
      const updated = await this.retryWithBackoff(
        () => lastValueFrom(this.api.update(id, patch)),
        { retries: 2 },
      );
      this.contacts.update((list) =>
        list.map((c) => (c.id === id ? updated : c)),
      );
    } catch (err) {
      this.error.set(this.toMessage(err));
    } finally {
      this.saving.set(false);
      this.busyId.set(null);
    }
  }

  async remove(id: string): Promise<void> {
    this.busyId.set(id);
    this.error.set(null);
    try {
      await this.retryWithBackoff(
        () => lastValueFrom(this.api.remove(id)),
        { retries: 2 },
      );
      this.contacts.update((list) => list.filter((c) => c.id !== id));
    } catch (err) {
      this.error.set(this.toMessage(err));
    } finally {
      this.busyId.set(null);
    }
  }

  /**
   * Run `fn`, retrying transient failures with exponential backoff. Skips
   * retries for 4xx client errors. Mirrors the `retry` + `retryDelay` options
   * TanStack Query exposes declaratively.
   */
  private async retryWithBackoff<T>(
    fn: () => Promise<T>,
    opts: { retries: number; shouldRetry?: (err: unknown) => boolean },
  ): Promise<T> {
    const shouldRetry = opts.shouldRetry ?? ((err) => !isClientError(err));
    this.retryAttempt.set(0);
    for (let attempt = 0; ; attempt++) {
      try {
        const result = await fn();
        this.retryAttempt.set(0);
        return result;
      } catch (err) {
        if (attempt >= opts.retries || !shouldRetry(err)) {
          this.retryAttempt.set(0);
          throw err;
        }
        const nextAttempt = attempt + 1;
        this.retryAttempt.set(nextAttempt);
        await delay(Math.min(1000 * 2 ** attempt, 30_000));
      }
    }
  }

  private toMessage(err: unknown): string {
    if (err instanceof Error) return err.message;
    return String(err);
  }
}

function isClientError(err: unknown): boolean {
  const status =
    err instanceof HttpErrorResponse
      ? err.status
      : (err as { status?: number } | null)?.status;
  return typeof status === 'number' && status >= 400 && status < 500;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
