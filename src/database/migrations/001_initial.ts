import type { SQLiteDatabase } from 'expo-sqlite';

import { CREATE_TABLES_SQL } from '../schema';

export interface Migration {
  version: number;
  name: string;
  up: (db: SQLiteDatabase) => Promise<void>;
}

export const migration001Initial: Migration = {
  version: 1,
  name: 'initial_kudilens_schema',
  up: async (db) => {
    await db.execAsync(CREATE_TABLES_SQL);
  },
};

export const MIGRATIONS: Migration[] = [migration001Initial];
