export const DATABASE_NAME = 'kudilens.db';
export const CURRENT_SCHEMA_VERSION = 2;

export const TABLE_NAMES = {
  migrations: 'schema_migrations',
  profile: 'profile',
  categories: 'categories',
  expenses: 'expenses',
  recurringBills: 'recurring_bills',
} as const;

export const CREATE_TABLES_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS profile (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  daily_limit_kobo INTEGER NOT NULL CHECK (daily_limit_kobo > 0),
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
  reminder_enabled INTEGER NOT NULL DEFAULT 0,
  reminder_time TEXT NOT NULL DEFAULT '20:00',
  biometric_enabled INTEGER NOT NULL DEFAULT 0,
  password_hash TEXT,
  security_question TEXT,
  security_answer_hash TEXT,
  biometric_prompted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  monthly_budget_kobo INTEGER,
  is_default INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  amount_kobo INTEGER NOT NULL CHECK (amount_kobo > 0),
  category_id TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  occurred_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS recurring_bills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  amount_kobo INTEGER NOT NULL CHECK (amount_kobo > 0),
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly')),
  next_due_at TEXT NOT NULL,
  category_id TEXT NOT NULL,
  remind INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_expenses_occurred_at ON expenses(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_category_id ON expenses(category_id);
CREATE INDEX IF NOT EXISTS idx_bills_next_due_at ON recurring_bills(next_due_at ASC);
`;
