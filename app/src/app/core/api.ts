import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import type { Contact, ContactPatch, NewContact } from './contact.model';

const BASE = '/api';

@Injectable({ providedIn: 'root' })
export class ContactsApi {
  private http = inject(HttpClient);

  list(): Observable<Contact[]> {
    return this.http.get<Contact[]>(`${BASE}/contacts`);
  }

  create(contact: NewContact): Observable<Contact> {
    return this.http.post<Contact>(`${BASE}/contacts`, contact);
  }

  update(id: string, patch: ContactPatch): Observable<Contact> {
    return this.http.patch<Contact>(`${BASE}/contacts/${id}`, patch);
  }

  remove(id: string): Observable<Contact> {
    return this.http.delete<Contact>(`${BASE}/contacts/${id}`);
  }
}
