import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { ChildQuestionRecord } from '../types/models';

const DB_NAME = 'bolganit-db';
const DB_VERSION = 1;
const STORE_NAME = 'records';

interface BolGanitDB extends DBSchema {
  records: {
    key: string;
    value: ChildQuestionRecord;
  };
}

const memoryStore = new Map<string, ChildQuestionRecord>();
let dbPromise: Promise<IDBPDatabase<BolGanitDB>> | null = null;
let useMemoryFallback = false;

async function getDatabase(): Promise<IDBPDatabase<BolGanitDB> | null> {
  if (useMemoryFallback || typeof indexedDB === 'undefined') {
    useMemoryFallback = true;
    return null;
  }

  if (!dbPromise) {
    dbPromise = openDB<BolGanitDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      },
    });
  }

  try {
    return await dbPromise;
  } catch {
    useMemoryFallback = true;
    dbPromise = null;
    return null;
  }
}

function sortRecords(records: ChildQuestionRecord[]): ChildQuestionRecord[] {
  return records.sort((a, b) => a.timestamp - b.timestamp || a.id.localeCompare(b.id));
}

/**
 * Persists or updates a child's question record locally in IndexedDB,
 * falling back to an in-memory Map if IndexedDB is unavailable.
 */
export async function saveRecord(record: ChildQuestionRecord): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    memoryStore.set(record.id, record);
    return;
  }

  try {
    await db.put(STORE_NAME, record);
  } catch {
    useMemoryFallback = true;
    memoryStore.set(record.id, record);
  }
}

/**
 * Retrieves all locally persisted records ordered chronologically.
 */
export async function getAllRecords(): Promise<ChildQuestionRecord[]> {
  const db = await getDatabase();
  if (!db) {
    return sortRecords(Array.from(memoryStore.values()));
  }

  try {
    const records = await db.getAll(STORE_NAME);
    return sortRecords(records);
  } catch {
    useMemoryFallback = true;
    return sortRecords(Array.from(memoryStore.values()));
  }
}

/**
 * Deletes every record from local storage (DPDP "Delete all" action).
 */
export async function deleteAllRecords(): Promise<void> {
  memoryStore.clear();
  const db = await getDatabase();
  if (!db) {
    return;
  }

  try {
    await db.clear(STORE_NAME);
  } catch {
    useMemoryFallback = true;
  }
}

/**
 * Deletes only preloaded demo records (`isDemo === true`), leaving live classroom records intact.
 */
export async function deleteDemoRecords(): Promise<void> {
  for (const [id, record] of memoryStore.entries()) {
    if (record.isDemo) {
      memoryStore.delete(id);
    }
  }

  const db = await getDatabase();
  if (!db) {
    return;
  }

  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    let cursor = await tx.store.openCursor();
    while (cursor) {
      if (cursor.value.isDemo === true) {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }
    await tx.done;
  } catch {
    useMemoryFallback = true;
  }
}
