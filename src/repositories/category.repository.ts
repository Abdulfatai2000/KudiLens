import { getDatabase } from '@/database';
import type { Category, CategoryFormValues } from '@/types';
import { createId } from '@/utils/identifiers';

interface CategoryRow {
  id: string;
  name: string;
  icon: string;
  color: string;
  monthly_budget_kobo: number | null;
  is_default: number;
}

function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    color: row.color,
    monthlyBudgetKobo: row.monthly_budget_kobo,
    isDefault: row.is_default === 1,
  };
}

export const categoryRepository = {
  async getAllCategories(): Promise<Category[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<CategoryRow>(
      'SELECT * FROM categories ORDER BY is_default DESC, name COLLATE NOCASE ASC'
    );
    return rows.map(mapCategoryRow);
  },

  async getCategoryById(id: string): Promise<Category | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<CategoryRow>(
      'SELECT * FROM categories WHERE id = ?',
      id
    );
    return row ? mapCategoryRow(row) : null;
  },

  async createCategory(values: CategoryFormValues): Promise<Category> {
    const db = await getDatabase();
    const id = createId('cat');
    await db.runAsync(
      `INSERT INTO categories (id, name, icon, color, monthly_budget_kobo, is_default)
       VALUES (?, ?, ?, ?, ?, 0)`,
      id,
      values.name.trim(),
      values.icon,
      values.color,
      values.monthlyBudgetKobo ?? null
    );

    const created = await this.getCategoryById(id);
    if (!created) {
      throw new Error('Failed to create category.');
    }
    return created;
  },

  async updateCategory(
    id: string,
    patch: Partial<CategoryFormValues>
  ): Promise<Category | null> {
    const existing = await this.getCategoryById(id);
    if (!existing) {
      return null;
    }

    const db = await getDatabase();
    await db.runAsync(
      `UPDATE categories
       SET name = ?, icon = ?, color = ?, monthly_budget_kobo = ?
       WHERE id = ?`,
      (patch.name ?? existing.name).trim(),
      patch.icon ?? existing.icon,
      patch.color ?? existing.color,
      patch.monthlyBudgetKobo !== undefined
        ? patch.monthlyBudgetKobo
        : existing.monthlyBudgetKobo,
      id
    );

    return this.getCategoryById(id);
  },

  async countExpensesByCategory(categoryId: string): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM expenses WHERE category_id = ?',
      categoryId
    );
    return row?.count ?? 0;
  },

  async countBillsByCategory(categoryId: string): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM recurring_bills WHERE category_id = ?',
      categoryId
    );
    return row?.count ?? 0;
  },

  async reassignAndDeleteCategory(
    sourceCategoryId: string,
    targetCategoryId: string
  ): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'UPDATE expenses SET category_id = ? WHERE category_id = ?',
        targetCategoryId,
        sourceCategoryId
      );
      await db.runAsync(
        'UPDATE recurring_bills SET category_id = ? WHERE category_id = ?',
        targetCategoryId,
        sourceCategoryId
      );
      await db.runAsync('DELETE FROM categories WHERE id = ?', sourceCategoryId);
    });
  },

  async deleteCategory(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM categories WHERE id = ?', id);
  },
};
