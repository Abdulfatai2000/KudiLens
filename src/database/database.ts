import type * as SQLiteNS from 'expo-sqlite';

import { MIGRATIONS as INITIAL_MIGRATIONS } from './migrations/001_initial';
import { migration002AddProfileSecurity } from './migrations/002_add_profile_security';
import { DATABASE_NAME } from './schema';
import { seedDefaultCategories } from './seed/defaultCategories';

let dbInstance: SQLiteNS.SQLiteDatabase | null = null;
let initPromise: Promise<SQLiteNS.SQLiteDatabase> | null = null;

function loadSQLiteModule(): typeof SQLiteNS {
  try {
    // Defer native module lookup so missing native binaries surface cleanly in DatabaseProvider
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-sqlite') as typeof SQLiteNS;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    if (detail.includes('ExpoSQLite')) {
      throw new Error(
        'SQLite native module (ExpoSQLite) is missing in this app binary. Please rebuild your development build (eas build --profile development) or open KudiLens in an SDK 58 compatible Expo Go / Web client.'
      );
    }
    throw error;
  }
}

const ALL_MIGRATIONS = [...INITIAL_MIGRATIONS, migration002AddProfileSecurity];

async function runMigrations(db: SQLiteNS.SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );`
  );

  const appliedRows = await db.getAllAsync<{ version: number }>(
    'SELECT version FROM schema_migrations'
  );
  const applied = new Set(appliedRows.map((row) => row.version));

  for (const migration of ALL_MIGRATIONS) {
    if (!applied.has(migration.version)) {
      await migration.up(db);
      await db.runAsync(
        'INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        migration.version,
        new Date().toISOString()
      );
    }
  }
}

/**
 * Opens and initializes the local SQLite database (idempotent across calls).
 */
export async function initDatabase(): Promise<SQLiteNS.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const SQLite = loadSQLiteModule();
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      try {
        await db.execAsync('PRAGMA journal_mode = WAL;');
      } catch {
        // WAL mode may be unsupported on web/in-memory; safe to continue.
      }
      await runMigrations(db);
      await seedDefaultCategories(db);
      dbInstance = db;
      return db;
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }

  return initPromise;
}

/**
 * Returns the initialized SQLite database instance (initializes lazily if needed).
 */
export async function getDatabase(): Promise<SQLiteNS.SQLiteDatabase> {
  return initDatabase();
}

/**
 * Atomically wipes all user data and re-seeds default categories (FR-SE-07).
 */
export async function resetDatabaseData(): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM expenses;
      DELETE FROM recurring_bills;
      DELETE FROM categories;
      DELETE FROM profile;
    `);
    await seedDefaultCategories(db);
  });
}
