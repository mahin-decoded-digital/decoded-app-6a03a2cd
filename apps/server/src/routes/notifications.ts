import { Router } from 'express';
import { db } from '../lib/db.js';

type WithMongoId = { _id: string; [key: string]: unknown };
function project<T extends WithMongoId>(doc: T): Omit<T, '_id'> & { id: string } {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest } as Omit<T, '_id'> & { id: string };
}

const router = Router();

router.get('/', async (req, res) => {
  const items = await db.collection('notifications').find();
  res.json(items.map(project));
});

router.post('/', async (req, res) => {
  const body = req.body as { userId?: string; type?: string; title?: string; body?: string };
  if (!body || !body.title) {
    res.status(400).json({ error: 'title is required' });
    return;
  }
  const now = new Date().toISOString();
  const doc: Record<string, unknown> = {
    userId: body.userId,
    type: body.type,
    title: body.title,
    body: body.body,
    createdAt: now,
    updatedAt: now,
  };
  const id = await db.collection('notifications').insertOne(doc);
  const created = await db.collection('notifications').findById(id);
  if (!created) {
    res.status(500).json({ error: 'failed to create' });
    return;
  }
  res.status(201).json(project(created));
});

router.put('/:id', async (req, res) => {
  const body = req.body as { userId?: string; type?: string; title?: string; body?: string };
  const updatedAt = new Date().toISOString();
  const found = await db.collection('notifications').findById(req.params.id);
  if (!found) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  await db.collection('notifications').updateOne(req.params.id, { ...body, updatedAt });
  const updated = await db.collection('notifications').findById(req.params.id);
  if (!updated) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(project(updated));
});

export default router;