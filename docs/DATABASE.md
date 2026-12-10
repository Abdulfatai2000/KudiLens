# KudiLens: Local Database & Offline Persistence

KudiLens stores 100% of user data locally on the device using **SQLite (`expo-sqlite`)** for relational financial records and **AsyncStorage (`@react-native-async-storage/async-storage`)** for fast startup preferences.

## 1. Storage Architecture

| Store | Technology | Purpose |
| --- | --- | --- |
| Primary database (`kudilens.db`) | `expo-sqlite` | User profile, categories, expenses, recurring bills, and schema migrations. |
| Startup preferences | `@react-native-async-storage/async-storage` | Selected theme (`light` / `dark` / `system`) and onboarding completion flag (`kudilens-onboarding-completed`). |

### Key Guarantees
- **Offline-first**: Zero network calls or remote servers required.
- **Integer kobo storage (`BR-05`)**: All monetary fields (`amount_kobo`, `daily_limit_kobo`, `monthly_budget_kobo`) are stored as integer kobo (`1 ₦ = 100 kobo`) to avoid floating-point rounding drift.
- **Referential integrity**: `PRAGMA foreign_keys = ON` prevents deleting categories that still have linked expenses or bills until those records are reassigned (`FR-CB-02`).
- **Atomic writes (`NFR-RL-02`)**: Category reassignment and full data reset execute inside `db.withTransactionAsync(...)`.

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
  PROFILE {
    TEXT id PK
    TEXT first_name
    INTEGER daily_limit_kobo
    TEXT theme
    INTEGER reminder_enabled
    TEXT reminder_time
    INTEGER biometric_enabled
    TEXT created_at
  }

  CATEGORIES {
    TEXT id PK
    TEXT name UK
    TEXT icon
    TEXT color
    INTEGER monthly_budget_kobo
    INTEGER is_default
  }

  EXPENSES {
    TEXT id PK
    INTEGER amount_kobo
    TEXT category_id FK
    TEXT note
    TEXT occurred_at
    TEXT created_at
    TEXT updated_at
  }

  RECURRING_BILLS {
    TEXT id PK
    TEXT name
    INTEGER amount_kobo
    TEXT frequency
    TEXT next_due_at
    TEXT category_id FK
    INTEGER remind
  }

  CATEGORIES ||--o{ EXPENSES : categorizes
  CATEGORIES ||--o{ RECURRING_BILLS : categorizes
```

---

## 3. Tables & Indexes

### `profile`
Single local user profile record created during onboarding (`Profile Setup`).
- `id TEXT PRIMARY KEY`
- `first_name TEXT NOT NULL`
- `daily_limit_kobo INTEGER NOT NULL CHECK (daily_limit_kobo > 0)`
- `theme TEXT NOT NULL DEFAULT 'system'` (`light` | `dark` | `system`)
- `reminder_enabled INTEGER NOT NULL DEFAULT 0` (`0` or `1`)
- `reminder_time TEXT NOT NULL DEFAULT '20:00'`
- `biometric_enabled INTEGER NOT NULL DEFAULT 0` (`0` or `1`)
- `created_at TEXT NOT NULL` (ISO-8601)

### `categories`
Expense categories, seeded idempotently with `Food`, `Transport`, `Data`, and `Misc`.
- `id TEXT PRIMARY KEY`
- `name TEXT NOT NULL UNIQUE`
- `icon TEXT NOT NULL`
- `color TEXT NOT NULL`
- `monthly_budget_kobo INTEGER` (nullable; null means no monthly cap)
- `is_default INTEGER NOT NULL DEFAULT 0`

### `expenses`
Individual spending transactions.
- `id TEXT PRIMARY KEY`
- `amount_kobo INTEGER NOT NULL CHECK (amount_kobo > 0)`
- `category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT`
- `note TEXT NOT NULL DEFAULT ''`
- `occurred_at TEXT NOT NULL` (ISO-8601)
- `created_at TEXT NOT NULL`
- `updated_at TEXT NOT NULL`
- Indexes: `idx_expenses_occurred_at` on `occurred_at DESC`, `idx_expenses_category_id` on `category_id`

### `recurring_bills`
Scheduled recurring bills (`weekly` or `monthly`).
- `id TEXT PRIMARY KEY`
- `name TEXT NOT NULL`
- `amount_kobo INTEGER NOT NULL CHECK (amount_kobo > 0)`
- `frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly'))`
- `next_due_at TEXT NOT NULL` (ISO-8601)
- `category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT`
- `remind INTEGER NOT NULL DEFAULT 1`
- Index: `idx_bills_next_due_at` on `next_due_at ASC`

### `schema_migrations`
Tracks applied SQLite schema versions (`version INTEGER PRIMARY KEY`, `applied_at TEXT NOT NULL`).

---

## 4. App Bootstrap & Usage for Screen Developers

Wrap the root layout (`src/app/_layout.tsx`) with `<AppProvider>`:

```tsx
import { AppProvider } from '@/context/AppProvider';
```

Then any screen can read and mutate persisted offline data via hooks:
- `useProfile()` — load/save username & daily spending limit
- `useExpenses(filter)` — list, search, filter, add, edit, and delete expenses
- `useCategories()` — list, create, rename, and safely delete/reassign categories
- `useBudgets()` — daily limit progress, monthly category budgets, and limit updates
- `useBills()` — recurring bills list, reminders, and `markBillAsPaid`
- `useAnalytics(period)` — Home totals + Weekly/Monthly breakdown, Highest Day, Daily Average
- `useDatabase()` — readiness state (`isReady`), error recovery (`retry`), and full data wipe (`clearAllData`)
