import { getDatabase } from '@/database';
import type { ExpenseFormValues, ExpenseWithCategory } from '@/types';
import { createId } from '@/utils/identifiers';

interface ExpenseJoinedRow {
  id: string;
  amount_kobo: number;
  category_id: string;
  note: string;
  occurred_at: string;
  created_at: string;
  updated_at: string;
  cat_id: string | null;
  cat_name: string | null;
  cat_icon: string | null;
  cat_color: string | null;
  cat_budget: number | null;
  cat_is_default: number | null;
}

const EXPENSE_SELECT_SQL = `
  SELECT
    e.id,
    e.amount_kobo,
    e.category_id,
    e.note,
    e.occurred_at,
    e.created_at,
    e.updated_at,
    c.id AS cat_id,
    c.name AS cat_name,
    c.icon AS cat_icon,
    c.color AS cat_color,
    c.monthly_budget_kobo AS cat_budget,
    c.is_default AS cat_is_default
  FROM expenses e
  LEFT JOIN categories c ON c.id = e.category_id
`;

function mapExpenseRow(row: ExpenseJoinedRow): ExpenseWithCategory {
  return {
    id: row.id,
    amountKobo: row.amount_kobo,
    categoryId: row.category_id,
    note: row.note,
    occurredAt: row.occurred_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category: row.cat_id
      ? {
          id: row.cat_id,
          name: row.cat_name ?? 'Misc',
          icon: row.cat_icon ?? 'tag',
          color: row.cat_color ?? '#8D9AB8',
          monthlyBudgetKobo: row.cat_budget,
          isDefault: row.cat_is_default === 1,
        }
      : undefined,
  };
}

export const expenseRepository = {
  async getAllExpenses(): Promise<ExpenseWithCategory[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ExpenseJoinedRow>(
      `${EXPENSE_SELECT_SQL} ORDER BY e.occurred_at DESC, e.created_at DESC`
    );
    return rows.map(mapExpenseRow);
  },

  async getRecentExpenses(limit = 5): Promise<ExpenseWithCategory[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ExpenseJoinedRow>(
      `${EXPENSE_SELECT_SQL} ORDER BY e.occurred_at DESC, e.created_at DESC LIMIT ?`,
      limit
    );
    return rows.map(mapExpenseRow);
  },

  async getExpenseById(id: string): Promise<ExpenseWithCategory | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ExpenseJoinedRow>(
      `${EXPENSE_SELECT_SQL} WHERE e.id = ?`,
      id
    );
    return row ? mapExpenseRow(row) : null;
  },

  async getExpensesBetween(
    startIso: string,
    endIso: string
  ): Promise<ExpenseWithCategory[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ExpenseJoinedRow>(
      `${EXPENSE_SELECT_SQL}
       WHERE e.occurred_at >= ? AND e.occurred_at <= ?
       ORDER BY e.occurred_at DESC, e.created_at DESC`,
      startIso,
      endIso
    );
    return rows.map(mapExpenseRow);
  },

  async createExpense(values: ExpenseFormValues): Promise<ExpenseWithCategory> {
    const db = await getDatabase();
    const id = createId('exp');
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO expenses (
        id, amount_kobo, category_id, note, occurred_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      Math.round(values.amountKobo),
      values.categoryId,
      values.note.trim(),
      values.occurredAt,
      now,
      now
    );

    const created = await this.getExpenseById(id);
    if (!created) {
      throw new Error('Failed to save expense.');
    }
    return created;
  },

  async updateExpense(
    id: string,
    patch: Partial<ExpenseFormValues>
  ): Promise<ExpenseWithCategory | null> {
    const existing = await this.getExpenseById(id);
    if (!existing) {
      return null;
    }

    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
      `UPDATE expenses
       SET amount_kobo = ?, category_id = ?, note = ?, occurred_at = ?, updated_at = ?
       WHERE id = ?`,
      Math.round(patch.amountKobo ?? existing.amountKobo),
      patch.categoryId ?? existing.categoryId,
      (patch.note ?? existing.note).trim(),
      patch.occurredAt ?? existing.occurredAt,
      now,
      id
    );

    return this.getExpenseById(id);
  },

  async deleteExpense(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM expenses WHERE id = ?', id);
  },

  async getTotalSpentBetween(startIso: string, endIso: string): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ total: number }>(
      `SELECT COALESCE(SUM(amount_kobo), 0) AS total
       FROM expenses
       WHERE occurred_at >= ? AND occurred_at <= ?`,
      startIso,
      endIso
    );
    return row?.total ?? 0;
  },

  async getCategoryTotalsBetween(
    startIso: string,
    endIso: string
  ): Promise<{ categoryId: string; totalKobo: number }[]> {
    const db = await getDatabase();
    return db.getAllAsync<{ categoryId: string; totalKobo: number }>(
      `SELECT category_id AS categoryId, COALESCE(SUM(amount_kobo), 0) AS totalKobo
       FROM expenses
       WHERE occurred_at >= ? AND occurred_at <= ?
       GROUP BY category_id`,
      startIso,
      endIso
    );
  },
};
