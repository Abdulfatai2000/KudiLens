import { billService } from '@/services/bill.service';
import type { BillFormValues, RecurringBill } from '@/types';
import { ReactiveStore, emitDataChange } from './index';

export interface BillStoreState {
  bills: RecurringBill[];
  loading: boolean;
  error: string | null;
}

export const billStore = new ReactiveStore<BillStoreState>({
  bills: [],
  loading: false,
  error: null,
});

export async function loadBillsStore(): Promise<void> {
  billStore.setState((prev) => ({ ...prev, loading: true, error: null }));
  try {
    const bills = await billService.listBills();
    billStore.setState({ bills, loading: false, error: null });
  } catch (err) {
    billStore.setState((prev) => ({
      ...prev,
      loading: false,
      error: err instanceof Error ? err.message : 'Failed to load bills.',
    }));
  }
}

export async function createBillAction(
  values: BillFormValues
): Promise<RecurringBill> {
  const created = await billService.createBill(values);
  await loadBillsStore();
  emitDataChange();
  return created;
}

export async function updateBillAction(
  id: string,
  patch: Partial<BillFormValues>
): Promise<RecurringBill | null> {
  const updated = await billService.updateBill(id, patch);
  await loadBillsStore();
  emitDataChange();
  return updated;
}

export async function toggleBillReminderAction(
  id: string,
  remind: boolean
): Promise<RecurringBill | null> {
  const updated = await billService.toggleReminder(id, remind);
  await loadBillsStore();
  emitDataChange();
  return updated;
}

export async function deleteBillAction(id: string): Promise<void> {
  await billService.deleteBill(id);
  await loadBillsStore();
  emitDataChange();
}

export async function markBillPaidAction(
  billId: string
): Promise<RecurringBill | null> {
  const updated = await billService.markBillAsPaid(billId);
  await loadBillsStore();
  emitDataChange();
  return updated;
}
