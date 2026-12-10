import { getDatabase } from '@/database';
import type { BillFormValues, BillFrequency, RecurringBill } from '@/types';
import { createId } from '@/utils/identifiers';

interface BillJoinedRow {
  id: string;
  name: string;
  amount_kobo: number;
  frequency: BillFrequency;
  next_due_at: string;
  category_id: string;
  remind: number;
  cat_id: string | null;
  cat_name: string | null;
  cat_icon: string | null;
  cat_color: string | null;
  cat_budget: number | null;
  cat_is_default: number | null;
}

const BILL_SELECT_SQL = `
  SELECT
    b.id,
    b.name,
    b.amount_kobo,
    b.frequency,
    b.next_due_at,
    b.category_id,
    b.remind,
    c.id AS cat_id,
    c.name AS cat_name,
    c.icon AS cat_icon,
    c.color AS cat_color,
    c.monthly_budget_kobo AS cat_budget,
    c.is_default AS cat_is_default
  FROM recurring_bills b
  LEFT JOIN categories c ON c.id = b.category_id
`;

function mapBillRow(row: BillJoinedRow): RecurringBill {
  return {
    id: row.id,
    name: row.name,
    amountKobo: row.amount_kobo,
    frequency: row.frequency,
    nextDueAt: row.next_due_at,
    categoryId: row.category_id,
    remind: row.remind === 1,
    category: row.cat_id
      ? {
          id: row.cat_id,
          name: row.cat_name ?? 'Misc',
          icon: row.cat_icon ?? 'bolt',
          color: row.cat_color ?? '#8D9AB8',
          monthlyBudgetKobo: row.cat_budget,
          isDefault: row.cat_is_default === 1,
        }
      : undefined,
  };
}

export const billRepository = {
  async getAllBills(): Promise<RecurringBill[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<BillJoinedRow>(
      `${BILL_SELECT_SQL} ORDER BY b.next_due_at ASC`
    );
    return rows.map(mapBillRow);
  },

  async getBillById(id: string): Promise<RecurringBill | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<BillJoinedRow>(
      `${BILL_SELECT_SQL} WHERE b.id = ?`,
      id
    );
    return row ? mapBillRow(row) : null;
  },

  async createBill(values: BillFormValues): Promise<RecurringBill> {
    const db = await getDatabase();
    const id = createId('bill');

    await db.runAsync(
      `INSERT INTO recurring_bills (
        id, name, amount_kobo, frequency, next_due_at, category_id, remind
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      values.name.trim(),
      Math.round(values.amountKobo),
      values.frequency,
      values.nextDueAt,
      values.categoryId,
      values.remind ? 1 : 0
    );

    const created = await this.getBillById(id);
    if (!created) {
      throw new Error('Failed to create recurring bill.');
    }
    return created;
  },

  async updateBill(
    id: string,
    patch: Partial<BillFormValues>
  ): Promise<RecurringBill | null> {
    const existing = await this.getBillById(id);
    if (!existing) {
      return null;
    }

    const db = await getDatabase();
    await db.runAsync(
      `UPDATE recurring_bills
       SET name = ?, amount_kobo = ?, frequency = ?, next_due_at = ?, category_id = ?, remind = ?
       WHERE id = ?`,
      (patch.name ?? existing.name).trim(),
      Math.round(patch.amountKobo ?? existing.amountKobo),
      patch.frequency ?? existing.frequency,
      patch.nextDueAt ?? existing.nextDueAt,
      patch.categoryId ?? existing.categoryId,
      (patch.remind ?? existing.remind) ? 1 : 0,
      id
    );

    return this.getBillById(id);
  },

  async deleteBill(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM recurring_bills WHERE id = ?', id);
  },
};
