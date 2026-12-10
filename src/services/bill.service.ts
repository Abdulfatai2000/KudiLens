import { billRepository } from '@/repositories/bill.repository';
import { expenseRepository } from '@/repositories/expense.repository';
import type { BillFormValues, BillFrequency, RecurringBill } from '@/types';
import { validatePositiveKobo } from '@/utils/validation';

function computeNextDueAt(currentIso: string, frequency: BillFrequency): string {
  const date = new Date(currentIso);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }
  if (frequency === 'weekly') {
    date.setDate(date.getDate() + 7);
  } else {
    date.setMonth(date.getMonth() + 1);
  }
  return date.toISOString();
}

export const billService = {
  async listBills(): Promise<RecurringBill[]> {
    return billRepository.getAllBills();
  },

  async createBill(values: BillFormValues): Promise<RecurringBill> {
    if (!values.name.trim()) {
      throw new Error('Bill name is required.');
    }
    const amountError = validatePositiveKobo(values.amountKobo, 'Bill amount');
    if (amountError) {
      throw new Error(amountError);
    }
    return billRepository.createBill(values);
  },

  async updateBill(
    id: string,
    patch: Partial<BillFormValues>
  ): Promise<RecurringBill | null> {
    if (patch.amountKobo !== undefined) {
      const amountError = validatePositiveKobo(patch.amountKobo, 'Bill amount');
      if (amountError) {
        throw new Error(amountError);
      }
    }
    return billRepository.updateBill(id, patch);
  },

  async toggleReminder(id: string, remind: boolean): Promise<RecurringBill | null> {
    return billRepository.updateBill(id, { remind });
  },

  async deleteBill(id: string): Promise<void> {
    await billRepository.deleteBill(id);
  },

  /**
   * Marks a bill paid by recording an expense in its category and advancing nextDueAt (FR-CB-05).
   */
  async markBillAsPaid(billId: string): Promise<RecurringBill | null> {
    const bill = await billRepository.getBillById(billId);
    if (!bill) {
      return null;
    }

    await expenseRepository.createExpense({
      amountKobo: bill.amountKobo,
      categoryId: bill.categoryId,
      note: bill.name,
      occurredAt: new Date().toISOString(),
    });

    const nextDueAt = computeNextDueAt(bill.nextDueAt, bill.frequency);
    return billRepository.updateBill(bill.id, { nextDueAt });
  },
};
