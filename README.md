# TanStack Query vs Signals service — Angular demo

A small demo that puts two implementations of the same contacts CRUD UI
side-by-side in a single Angular page. Both columns talk to the same tiny
Express API, but they manage server state very differently:

- **Left column — TanStack Query for Angular**
  `@tanstack/angular-query-experimental` with `injectQuery` for the list and
  `injectMutation` for add / update / delete. Mutations invalidate the
  `['contacts']` query key so the list re-fetches automatically. Delete is
  implemented with an optimistic update (`onMutate` / rollback in `onError`).

- **Right column — Signals service**
  A plain `@Injectable()` class exposing `signal`s for `contacts`,
  `loading`, `saving`, `busyId`, and `error`, with hand-written async methods
  that call the same HTTP API and then manually patch the list signal.

The columns are fully independent, so mutating in one side does NOT update
the other. That is on purpose — it makes it obvious that caches are scoped
per implementation.

## Stack

- Angular 21 (standalone components, signals, new control flow)
- Tailwind CSS v4 (via `@tailwindcss/postcss`)
- Express 4 + TypeScript for the API, with a 300ms artificial delay so the
  loading states are visible
- `concurrently` to run both processes from the repo root

## Project layout

```
tanstack-angular-demo/
├── package.json        # root scripts (dev, install:all)
├── server/             # Express API (port 3000)
│   └── src/index.ts
└── app/                # Angular app (port 4200, proxies /api -> :3000)
    └── src/app/
        ├── core/       # Contact model + ContactsApi (HttpClient wrapper)
        ├── shared/     # ContactForm, ContactRow, ColumnShell
        └── pages/
            ├── tanstack/  # contacts.queries.ts + tanstack-column.ts
            └── signals/   # contacts.store.ts   + signals-column.ts
```

## Getting started

```bash
# From the repo root
npm run install:all   # installs root + server + app deps
npm run dev           # runs Express on :3000 and Angular on :4200
```

Then open http://localhost:4200.

The Angular dev server proxies `/api/*` to `http://localhost:3000` via
`app/proxy.conf.json`, so both columns simply call relative `/api/contacts`.

## API

The Express server exposes:

| Method | Path                 | Description              |
| ------ | -------------------- | ------------------------ |
| GET    | `/api/contacts`      | List all contacts        |
| POST   | `/api/contacts`      | Create `{name,email,phone}` |
| PATCH  | `/api/contacts/:id`  | Partial update           |
| DELETE | `/api/contacts/:id`  | Delete by id             |

Every handler sleeps 300ms to make spinners visible.

## What the demo highlights

**TanStack column** — roughly what you write per mutation:

```ts
const create = injectMutation(() => ({
  mutationFn: (c: NewContact) => lastValueFrom(api.create(c)),
  onSuccess: () => qc.invalidateQueries({ queryKey: ['contacts'] }),
}));
```

You get for free: request de-dup, caching, `isPending`/`isError`, refetch
on invalidation, optimistic updates via `onMutate`, and devtools.

**Signals column** — what you typically hand-roll:

```ts
async add(c: NewContact) {
  this.saving.set(true);
  try {
    const created = await lastValueFrom(this.api.create(c));
    this.contacts.update(list => [...list, created]);
  } catch (e) {
    this.error.set(String(e));
  } finally {
    this.saving.set(false);
  }
}
```

Zero extra deps and fully transparent, but you pay the boilerplate tax for
every resource: explicit loading/error flags, manual list patching after
each mutation, no shared cache across components.

## Scripts

- `npm run dev` — run server + Angular together
- `npm run dev:server` / `npm run dev:app` — run one at a time
- `npm run build` — production build of the Angular app
- `npm run install:all` — install deps in all three locations
