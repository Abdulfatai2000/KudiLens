import type { Migration } from './001_initial';

interface TableColumnInfo {
  name: string;
}

const PROFILE_SECURITY_COLUMNS: Array<{ name: string; definition: string }> = [
  { name: 'password_hash', definition: 'TEXT' },
  { name: 'security_question', definition: 'TEXT' },
  { name: 'security_answer_hash', definition: 'TEXT' },
  { name: 'biometric_prompted', definition: 'INTEGER NOT NULL DEFAULT 0' },
];

export const migration002AddProfileSecurity: Migration = {
  version: 2,
  name: 'add_profile_security_columns',
  up: async (db) => {
    const columns = await db.getAllAsync<TableColumnInfo>(
      'PRAGMA table_info(profile);'
    );
    const existingNames = new Set(columns.map((col) => col.name));

    for (const column of PROFILE_SECURITY_COLUMNS) {
      if (!existingNames.has(column.name)) {
        await db.execAsync(
          `ALTER TABLE profile ADD COLUMN ${column.name} ${column.definition};`
        );
      }
    }
  },
};
