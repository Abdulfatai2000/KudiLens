import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';

import { BillForm } from '@/components/bills/BillForm';
import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { useBills } from '@/hooks/useBills';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/useTheme';
import type { BillFormValues } from '@/types';

/**
 * Create a new recurring bill (FR-CB-03).
 */
export default function CreateBillScreen() {
  const { theme } = useTheme();
  const { categories } = useCategories();
  const { createBill } = useBills();

  const [dueDateIso, setDueDateIso] = useState(() => new Date().toISOString());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shiftDueDateForward = () => {
    const d = new Date(dueDateIso);
    d.setDate(d.getDate() + 1);
    setDueDateIso(d.toISOString());
  };

  const handleSubmit = async (values: BillFormValues) => {
    setError(null);
    setSaving(true);
    try {
      await createBill({ ...values, nextDueAt: dueDateIso });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save bill.');
    } finally {
      setSaving(false);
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
        title="New Recurring Bill"
        showBack
        onBackPress={() => router.back()}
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
        initialValues={{ nextDueAt: dueDateIso }}
        submitLabel="Save Bill"
        loading={saving}
        onPressDueDate={shiftDueDateForward}
        onCancel={() => router.back()}
        onSubmit={(values) => {
          void handleSubmit(values);
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
  },
});
