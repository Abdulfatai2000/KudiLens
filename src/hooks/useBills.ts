import { useCallback, useEffect, useState } from 'react';

import {
  billStore,
  createBillAction,
  deleteBillAction,
  loadBillsStore,
  markBillPaidAction,
  toggleBillReminderAction,
  updateBillAction,
  type BillStoreState,
} from '@/store/bill.store';
import type { BillFormValues } from '@/types';

export function useBills() {
  const [state, setState] = useState<BillStoreState>(() => billStore.getState());

  useEffect(() => {
    return billStore.subscribe(() => {
      setState(billStore.getState());
    });
  }, []);

  const refresh = useCallback(async () => {
    await loadBillsStore();
  }, []);

  const createBill = useCallback(async (values: BillFormValues) => {
    return createBillAction(values);
  }, []);

  const updateBill = useCallback(
    async (id: string, patch: Partial<BillFormValues>) => {
      return updateBillAction(id, patch);
    },
    []
  );

  const toggleReminder = useCallback(async (id: string, remind: boolean) => {
    return toggleBillReminderAction(id, remind);
  }, []);

  const deleteBill = useCallback(async (id: string) => {
    await deleteBillAction(id);
  }, []);

  const markBillAsPaid = useCallback(async (billId: string) => {
    return markBillPaidAction(billId);
  }, []);

  return {
    ...state,
    refresh,
    createBill,
    updateBill,
    toggleReminder,
    deleteBill,
    markBillAsPaid,
  };
}
