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
  const items = await db.collection('walkerprofiles').find();
  res.json(items.map(project));
});

// get
router.get('/:id', async (req, res) => {
  const item = await db.collection('walkerprofiles').findById(req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(project(item));
});

// create
router.post('/', async (req, res) => {
  const body = req.body as {
    walkerId?: string;
    bio?: string;
    photoUrl?: string;
    hourlyRate?: number;
    yearsExperience?: number;
    distanceMiles?: number;
    neighborhood?: string;
    tags?: string[];
    availability?: string[];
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
  const id = await db.collection('walkerprofiles').insertOne(doc);
  const created = await db.collection('walkerprofiles').findById(id);
  if (!created) {
    res.status(500).json({ error: 'failed to create' });
    return;
  }
  res.status(201).json(project(created));
});

// update
router.put('/:id', async (req, res) => {
  const body = req.body as {
    walkerId?: string;
    bio?: string;
    photoUrl?: string;
    hourlyRate?: number;
    yearsExperience?: number;
    distanceMiles?: number;
    neighborhood?: string;
    tags?: string[];
    availability?: string[];
  };
  const existing = await db.collection('walkerprofiles').findById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  const updatedAt = new Date().toISOString();
  await db.collection('walkerprofiles').updateOne(req.params.id, { ...body, updatedAt });
  const updated = await db.collection('walkerprofiles').findById(req.params.id);
  if (!updated) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(project(updated));
});

export default router;