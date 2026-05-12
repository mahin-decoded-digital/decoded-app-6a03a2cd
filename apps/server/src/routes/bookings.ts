import { Router } from 'express';
import { db } from '../lib/db.js';

type WithMongoId = { _id: string; [key: string]: unknown };
function project<T extends WithMongoId>(doc: T): Omit<T, '_id'> & { id: string } {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest } as Omit<T, '_id'> & { id: string };
}

const router = Router();

// list
router.get('/', async (req, res) => {
  const items = await db.collection('bookings').find();
  res.json(items.map(project));
});

// get
router.get('/:id', async (req, res) => {
  const item = await db.collection('bookings').findById(req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(project(item));
});

// create
router.post('/', async (req, res) => {
  const body = req.body as Partial<{
    ownerId: string;
    walkerId: string;
    ownerName: string;
    walkerName: string;
    dogName: string;
    date: string;
    startTime: string;
    durationHours: number;
    totalAmount: number;
    notes?: string;
  }>;

  if (!body || !body.ownerId) {
    res.status(400).json({ error: 'ownerId is required' });
    return;
  }

  const now = new Date().toISOString();
  const doc: Record<string, unknown> = {
    ...body,
    status: (body as Record<string, unknown>).status ?? 'pending',
    createdAt: now,
    updatedAt: now,
  };
  delete (doc as { id?: unknown }).id;

  const id = await db.collection('bookings').insertOne(doc);
  const created = await db.collection('bookings').findById(id);
  if (!created) {
    res.status(500).json({ error: 'failed to create' });
    return;
  }
  res.status(201).json(project(created));
});

// update
router.put('/:id', async (req, res) => {
  const body = req.body as Partial<{
    ownerId: string;
    walkerId: string;
    ownerName: string;
    walkerName: string;
    dogName: string;
    date: string;
    startTime: string;
    durationHours: number;
    totalAmount: number;
    notes?: string;
    status?: string;
  }>;

  const existing = await db.collection('bookings').findById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  const now = new Date().toISOString();
  const updateDoc: Record<string, unknown> = {
    ...body,
    updatedAt: now,
  };
  delete (updateDoc as { id?: unknown }).id;

  await db.collection('bookings').updateOne(req.params.id, updateDoc);
  const updated = await db.collection('bookings').findById(req.params.id);
  if (!updated) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(project(updated));
});

export default router;