import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { ErrorState } from '@/components/common/ErrorState';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { LoadingState } from '@/components/common/LoadingState';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';
import { NavigationButton } from '@/components/navigation/NavigationButton';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { useCategories } from '@/hooks/useCategories';
import { useExpenses } from '@/hooks/useExpenses';
import { useTheme } from '@/hooks/useTheme';
import type { ExpenseFormValues, ExpenseWithCategory } from '@/types';

/**
 * Screen 04b — Expense Detail / Edit / Delete (FR-EX-07).
 */
export default function ExpenseDetailScreen() {
  const { theme } = useTheme();
  const { expenseId } = useLocalSearchParams<{ expenseId: string }>();
  const { categories } = useCategories();
  const { getById, updateExpense, deleteExpense } = useExpenses();

  const [expense, setExpense] = useState<ExpenseWithCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOccurredAt, setSelectedOccurredAt] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!expenseId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const record = await getById(expenseId);
        if (active) {
          setExpense(record);
          setSelectedOccurredAt(record?.occurredAt ?? null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load expense.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [expenseId, getById]);

  const handleUpdate = async (values: ExpenseFormValues) => {
    if (!expense) {
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await updateExpense(expense.id, {
        ...values,
        occurredAt: selectedOccurredAt ?? values.occurredAt,
      });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update expense.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!expense) {
      return;
    }
    setDeleting(true);
    try {
      await deleteExpense(expense.id);
      setConfirmDelete(false);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete expense.');
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  const shiftDateBackOneDay = () => {
    const base = new Date(selectedOccurredAt ?? expense?.occurredAt ?? new Date());
    base.setDate(base.getDate() - 1);
    setSelectedOccurredAt(base.toISOString());
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading expense..." />
      </ScreenContainer>
    );
  }

  if (!expense) {
    return (
      <ScreenContainer>
        <AppHeader
          title="Expense"
          showBack
          onBackPress={() => router.back()}
        />
        <ErrorState
          title="Expense not found"
          message="This expense may have already been deleted."
          retryLabel="Go Back"
          onRetry={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const availableCategories =
    categories.length > 0 ? categories : DEFAULT_CATEGORIES;

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Edit Expense"
        showBack
        onBackPress={() => router.back()}
        rightSlot={
          <NavigationButton
            iconName="trash-outline"
            accessibilityLabel="Delete expense"
            onPress={() => setConfirmDelete(true)}
          />
        }
      />

      {error ? (
        <FeedbackMessage
          variant="danger"
          message={error}
          onDismiss={() => setError(null)}
          style={{ marginBottom: theme.spacing.md }}
        />
      ) : null}

      <ExpenseForm
        categories={availableCategories}
        initialValues={{
          amountKobo: expense.amountKobo,
          categoryId: expense.categoryId,
          note: expense.note,
          occurredAt: selectedOccurredAt ?? expense.occurredAt,
        }}
        submitLabel="Update Expense"
        loading={saving}
        showDateField
        onPressDateField={shiftDateBackOneDay}
        onSubmit={(values) => {
          void handleUpdate(values);
        }}
      />

      <View style={{ marginTop: theme.spacing.md }}>
        <SecondaryButton
          label="Delete Expense"
          variant="danger"
          onPress={() => setConfirmDelete(true)}
        />
      </View>

      <ConfirmationDialog
        visible={confirmDelete}
        title="Delete Expense?"
        message="This will permanently remove this expense from your device."
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={() => {
          void handleDelete();
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
  },
});
