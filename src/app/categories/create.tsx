import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';

import { CategoryForm } from '@/components/categories/CategoryForm';
import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/useTheme';
import type { CategoryFormValues } from '@/types';

/**
 * Create a custom expense category (FR-CB-02).
 */
export default function CreateCategoryScreen() {
  const { theme } = useTheme();
  const { createCategory } = useCategories();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (values: CategoryFormValues) => {
    setError(null);
    setSaving(true);
    try {
      await createCategory(values);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="New Category"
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

      <CategoryForm
        submitLabel="Create Category"
        loading={saving}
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
