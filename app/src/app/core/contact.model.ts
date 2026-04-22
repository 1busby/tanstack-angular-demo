export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export type NewContact = Omit<Contact, 'id'>;

export type ContactPatch = Partial<NewContact>;
