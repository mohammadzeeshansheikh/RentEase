import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

type DbRecord = Record<string, unknown>;
type DbStore = Record<string, DbRecord[]>;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, 'db.json');
const DIST_PATH = path.resolve(__dirname, 'dist');
const PORT = Number(process.env.PORT || 3000);

const ALLOWED_COLLECTIONS = new Set([
  'users',
  'categories',
  'properties',
  'rentalRequests',
  'favorites',
  'reviews',
]);

let writeQueue: Promise<void> = Promise.resolve();

function readDbSync(): DbStore {
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw) as DbStore;
}

let dbCache: DbStore = readDbSync();

function persistDb(nextDb: DbStore): Promise<void> {
  dbCache = nextDb;
  const serialized = JSON.stringify(nextDb, null, 2);
  writeQueue = writeQueue.then(() => fsp.writeFile(DB_PATH, serialized, 'utf8'));
  return writeQueue;
}

function createApiRouter() {
  const router = express.Router();

  router.param('collection', (_req: Request, res: Response, next: NextFunction, collection: string) => {
    if (!ALLOWED_COLLECTIONS.has(collection)) {
      res.status(404).json({ message: `Unknown collection: ${collection}` });
      return;
    }
    next();
  });

  router.get('/:collection', (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    const items = Array.isArray(dbCache[collection]) ? dbCache[collection] : [];

    const queryEntries = Object.entries(req.query).filter(
      ([, val]) => val !== undefined && val !== ''
    );
    if (queryEntries.length === 0) {
      res.json(items);
      return;
    }

    const filtered = items.filter((item: DbRecord) =>
      queryEntries.every(([key, val]) => String(item?.[key] ?? '') === String(val))
    );
    res.json(filtered);
  });

  router.get('/:collection/:id', (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    const targetId = String(req.params.id);
    const items = Array.isArray(dbCache[collection]) ? dbCache[collection] : [];
    const found = items.find((item: DbRecord) => String(item?.id) === targetId);
    if (!found) {
      res.status(404).json({ message: 'Record not found.' });
      return;
    }
    res.json(found);
  });

  router.post('/:collection', async (req: Request, res: Response) => {
    try {
      const collection = String(req.params.collection);
      const items = Array.isArray(dbCache[collection]) ? dbCache[collection] : [];
      const body: DbRecord = req.body && typeof req.body === 'object' ? (req.body as DbRecord) : {};
      const newRecord: DbRecord = {
        ...body,
        id: body.id || `${collection}-${Date.now()}`,
      };
      const nextDb: DbStore = {
        ...dbCache,
        [collection]: [...items, newRecord],
      };
      await persistDb(nextDb);
      res.status(201).json(newRecord);
    } catch {
      res.status(500).json({ message: 'Failed to create record.' });
    }
  });

  router.patch('/:collection/:id', async (req: Request, res: Response) => {
    try {
      const collection = String(req.params.collection);
      const targetId = String(req.params.id);
      const items = Array.isArray(dbCache[collection]) ? dbCache[collection] : [];
      const idx = items.findIndex((item: DbRecord) => String(item?.id) === targetId);
      if (idx === -1) {
        res.status(404).json({ message: 'Record not found.' });
        return;
      }
      const updates: DbRecord = req.body && typeof req.body === 'object' ? (req.body as DbRecord) : {};
      const updated: DbRecord = {
        ...items[idx],
        ...updates,
        id: items[idx].id,
      };
      const nextItems = [...items];
      nextItems[idx] = updated;
      await persistDb({ ...dbCache, [collection]: nextItems });
      res.json(updated);
    } catch {
      res.status(500).json({ message: 'Failed to update record.' });
    }
  });

  router.put('/:collection/:id', async (req: Request, res: Response) => {
    try {
      const collection = String(req.params.collection);
      const targetId = String(req.params.id);
      const items = Array.isArray(dbCache[collection]) ? dbCache[collection] : [];
      const idx = items.findIndex((item: DbRecord) => String(item?.id) === targetId);
      if (idx === -1) {
        res.status(404).json({ message: 'Record not found.' });
        return;
      }
      const body: DbRecord = req.body && typeof req.body === 'object' ? (req.body as DbRecord) : {};
      const replaced: DbRecord = {
        ...body,
        id: items[idx].id,
      };
      const nextItems = [...items];
      nextItems[idx] = replaced;
      await persistDb({ ...dbCache, [collection]: nextItems });
      res.json(replaced);
    } catch {
      res.status(500).json({ message: 'Failed to replace record.' });
    }
  });

  router.delete('/:collection/:id', async (req: Request, res: Response) => {
    try {
      const collection = String(req.params.collection);
      const targetId = String(req.params.id);
      const items = Array.isArray(dbCache[collection]) ? dbCache[collection] : [];
      const target = items.find((item: DbRecord) => String(item?.id) === targetId);
      if (!target) {
        res.status(404).json({ message: 'Record not found.' });
        return;
      }
      const nextItems = items.filter((item: DbRecord) => String(item?.id) !== targetId);
      await persistDb({ ...dbCache, [collection]: nextItems });
      res.json(target);
    } catch {
      res.status(500).json({ message: 'Failed to delete record.' });
    }
  });

  return router;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));
  app.use('/api', createApiRouter());

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(DIST_PATH);

  if (isProd) {
    app.use(express.static(DIST_PATH));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_PATH, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RentEase full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
