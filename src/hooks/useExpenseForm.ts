import { useCallback, useMemo, useState } from 'react';

import { DEFAULT_CATEGORIES } from '@/constants/categories';
import type { ExpenseFormValues } from '@/types';
import { koboToNaira, parseNairaInput } from '@/utils/currency';
import { validateNote } from '@/utils/validation';

export function useExpenseForm(initialValues?: Partial<ExpenseFormValues>) {
  const [rawAmount, setRawAmount] = useState<string>(() =>
    initialValues?.amountKobo && initialValues.amountKobo > 0
      ? String(koboToNaira(initialValues.amountKobo))
      : ''
  );
  const [categoryId, setCategoryId] = useState<string>(
    initialValues?.categoryId ?? DEFAULT_CATEGORIES[0].id
  );
  const [note, setNote] = useState<string>(initialValues?.note ?? '');
  const [occurredAt, setOccurredAt] = useState<string>(
    initialValues?.occurredAt ?? new Date().toISOString()
  );

  const amountKobo = useMemo(() => parseNairaInput(rawAmount), [rawAmount]);
  const noteError = useMemo(() => validateNote(note), [note]);
  const canSubmit = amountKobo > 0 && Boolean(categoryId) && !noteError;

  const handleKeyPress = useCallback((key: string) => {
    if (key === 'backspace') {
      setRawAmount((prev) => prev.slice(0, -1));
      return;
    }
    setRawAmount((prev) => {
      if (key === '.') {
        if (prev.includes('.')) {
          return prev;
        }
        return prev === '' ? '0.' : `${prev}.`;
      }
      const [, dec] = prev.split('.');
      if (dec !== undefined && dec.length >= 2) {
        return prev;
      }
      if (prev === '0' && key !== '.') {
        return key;
      }
      if (prev.length >= 10) {
        return prev;
      }
      return `${prev}${key}`;
    });
  }, []);

  const reset = useCallback(() => {
    setRawAmount('');
    setCategoryId(DEFAULT_CATEGORIES[0].id);
    setNote('');
    setOccurredAt(new Date().toISOString());
  }, []);

  const getValues = useCallback(
    (): ExpenseFormValues => ({
      amountKobo,
      categoryId,
      note: note.trim(),
      occurredAt,
    }),
    [amountKobo, categoryId, note, occurredAt]
  );

  return {
    rawAmount,
    amountKobo,
    categoryId,
    note,
    occurredAt,
    noteError,
    canSubmit,
    setRawAmount,
    setCategoryId,
    setNote,
    setOccurredAt,
    handleKeyPress,
    reset,
    getValues,
  };
}
