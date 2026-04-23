import express, { type Request, type Response } from 'express';
import cors from 'cors';
import { randomBytes } from 'node:crypto';

const genId = (size = 8) => randomBytes(size).toString('base64url').slice(0, size);

type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

const DELAY_MS = 300;
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Probability (0–1) that any request returns a 500. Lets the demo show
 * TanStack Query / signals-store retry logic in action.
 *
 * Override per-request with `?fail=0.8`, or globally via `FAIL_RATE=0.5` env.
 */
const DEFAULT_FAIL_RATE = clampRate(Number(process.env.FAIL_RATE ?? 0));

function clampRate(n: number): number {
  if (!Number.isFinite(n)) return 0;
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

function shouldFail(req: Request): boolean {
  const override = req.query.fail;
  const rate =
    typeof override === 'string' ? clampRate(Number(override)) : DEFAULT_FAIL_RATE;
  return rate > 0 && Math.random() < rate;
}

const contacts: Contact[] = [
  { id: genId(8), name: 'Ada Lovelace', email: 'ada@analytic.dev', phone: '555-0101' },
  { id: genId(8), name: 'Alan Turing', email: 'alan@enigma.dev', phone: '555-0102' },
  { id: genId(8), name: 'Grace Hopper', email: 'grace@cobol.dev', phone: '555-0103' },
  { id: genId(8), name: 'Linus Torvalds', email: 'linus@kernel.dev', phone: '555-0104' },
];

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/contacts', async (req: Request, res: Response) => {
  await delay(DELAY_MS);
  if (shouldFail(req)) {
    return res.status(500).json({ error: 'simulated failure' });
  }
  res.json(contacts);
});

app.post('/api/contacts', async (req: Request, res: Response) => {
  await delay(DELAY_MS);
  const { name, email, phone } = req.body ?? {};
  if (typeof name !== 'string' || typeof email !== 'string' || typeof phone !== 'string') {
    return res.status(400).json({ error: 'name, email, phone are required strings' });
  }
  if (shouldFail(req)) {
    return res.status(500).json({ error: 'simulated failure' });
  }
  const contact: Contact = { id: genId(8), name, email, phone };
  contacts.push(contact);
  res.status(201).json(contact);
});

app.patch('/api/contacts/:id', async (req: Request, res: Response) => {
  await delay(DELAY_MS);
  const { id } = req.params;
  const idx = contacts.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  if (shouldFail(req)) {
    return res.status(500).json({ error: 'simulated failure' });
  }

  const patch = req.body ?? {};
  const next: Contact = {
    ...contacts[idx],
    ...(typeof patch.name === 'string' ? { name: patch.name } : {}),
    ...(typeof patch.email === 'string' ? { email: patch.email } : {}),
    ...(typeof patch.phone === 'string' ? { phone: patch.phone } : {}),
  };
  contacts[idx] = next;
  res.json(next);
});

app.delete('/api/contacts/:id', async (req: Request, res: Response) => {
  await delay(DELAY_MS);
  const { id } = req.params;
  const idx = contacts.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  if (shouldFail(req)) {
    return res.status(500).json({ error: 'simulated failure' });
  }
  const [removed] = contacts.splice(idx, 1);
  res.json(removed);
});

const PORT = Number(process.env.PORT ?? 3000);
app.listen(PORT, () => {
  console.log(`[server] contacts API listening on http://localhost:${PORT}`);
  if (DEFAULT_FAIL_RATE > 0) {
    console.log(`[server] FAIL_RATE=${DEFAULT_FAIL_RATE} (requests will randomly 500)`);
  }
});
