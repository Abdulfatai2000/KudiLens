import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';

import { CategoryForm } from '@/components/categories/CategoryForm';
import { AppHeader } from '@/components/common/AppHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/useTheme';
import type { CategoryFormValues } from '@/types';

/**
 * Edit an existing category (name, icon, color, monthly budget).
 */
export default function EditCategoryScreen() {
  const { theme } = useTheme();
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const { categories, updateCategory } = useCategories();

  const category = categories.find((item) => item.id === categoryId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!category) {
    return (
      <ScreenContainer>
        <AppHeader title="Edit Category" showBack onBackPress={() => router.back()} />
        <ErrorState
          title="Category not found"
          message="This category could not be found."
          retryLabel="Go Back"
          onRetry={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const handleSubmit = async (values: CategoryFormValues) => {
    setError(null);
    setSaving(true);
    try {
      await updateCategory(category.id, values);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update category.');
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
        title={`Edit ${category.name}`}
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
        initialValues={{
          name: category.name,
          icon: category.icon,
          color: category.color,
          monthlyBudgetKobo: category.monthlyBudgetKobo,
        }}
        submitLabel="Save Changes"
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
