import { Router } from 'express';
import { db } from '../lib/db.js';

type WithMongoId = { _id: string; [key: string]: unknown };
function project<T extends WithMongoId>(doc: T): Omit<T, '_id'> & { id: string } {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest } as Omit<T, '_id'> & { id: string };
}

const router = Router();

router.get('/', async (req, res) => {
  const items = await db.collection('reviews').find();
  res.json(items.map(project));
});

router.post('/', async (req, res) => {
  const body = req.body as {
    walkerId?: string;
    ownerId?: string;
    ownerName?: string;
    ownerAvatar?: string;
    rating?: number;
    comment?: string;
  };

  if (!body || !body.walkerId) {
    res.status(400).json({ error: 'walkerId is required' });
    return;
  }

  const now = new Date().toISOString();
  const doc: Record<string, unknown> = {
    ...body,
    createdAt: now,
    updatedAt: now,
  };
  delete (doc as { id?: unknown }).id;

  const id = await db.collection('reviews').insertOne(doc);
  const created = await db.collection('reviews').findById(id);
  if (!created) {
    res.status(500).json({ error: 'failed to create' });
    return;
  }
  res.status(201).json(project(created));
});

export default router;