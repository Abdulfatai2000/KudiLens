import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BillForm } from '@/components/bills/BillForm';
import { AppHeader } from '@/components/common/AppHeader';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { ErrorState } from '@/components/common/ErrorState';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { NavigationButton } from '@/components/navigation/NavigationButton';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { useBills } from '@/hooks/useBills';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/useTheme';
import type { BillFormValues } from '@/types';

/**
 * Edit, mark paid, or delete an existing recurring bill.
 */
export default function EditBillScreen() {
  const { theme } = useTheme();
  const { billId } = useLocalSearchParams<{ billId: string }>();
  const { categories } = useCategories();
  const { bills, updateBill, deleteBill, markBillAsPaid } = useBills();

  const bill = bills.find((item) => item.id === billId);
  const [nextDueAt, setNextDueAt] = useState<string | null>(
    bill?.nextDueAt ?? null
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!bill) {
    return (
      <ScreenContainer>
        <AppHeader title="Bill" showBack onBackPress={() => router.back()} />
        <ErrorState
          title="Bill not found"
          message="This recurring bill could not be found."
          retryLabel="Go Back"
          onRetry={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const activeDueAt = nextDueAt ?? bill.nextDueAt;

  const shiftDueDateForward = () => {
    const d = new Date(activeDueAt);
    d.setDate(d.getDate() + 1);
    setNextDueAt(d.toISOString());
  };

  const handleUpdate = async (values: BillFormValues) => {
    setError(null);
    setSaving(true);
    try {
      await updateBill(bill.id, { ...values, nextDueAt: activeDueAt });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update bill.');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaid = async () => {
    setError(null);
    setSaving(true);
    try {
      await markBillAsPaid(bill.id);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark bill as paid.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteBill(bill.id);
      setConfirmDelete(false);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete bill.');
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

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
        title="Edit Bill"
        showBack
        onBackPress={() => router.back()}
        rightSlot={
          <NavigationButton
            iconName="trash-outline"
            accessibilityLabel="Delete bill"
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

      <BillForm
        categories={availableCategories}
        initialValues={{
          name: bill.name,
          amountKobo: bill.amountKobo,
          frequency: bill.frequency,
          nextDueAt: activeDueAt,
          categoryId: bill.categoryId,
          remind: bill.remind,
        }}
        submitLabel="Save Changes"
        loading={saving}
        onPressDueDate={shiftDueDateForward}
        onCancel={() => router.back()}
        onSubmit={(values) => {
          void handleUpdate(values);
        }}
      />

      <View style={[styles.extraActions, { gap: theme.spacing.md, marginTop: theme.spacing.md }]}>
        <SecondaryButton
          label="Mark as Paid Now"
          disabled={saving}
          onPress={() => {
            void handleMarkPaid();
          }}
        />
        <SecondaryButton
          label="Delete Bill"
          variant="danger"
          disabled={saving}
          onPress={() => setConfirmDelete(true)}
        />
      </View>

      <ConfirmationDialog
        visible={confirmDelete}
        title={`Delete "${bill.name}"?`}
        message="This recurring bill reminder will be removed."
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
  extraActions: {
    width: '100%',
  },
});
