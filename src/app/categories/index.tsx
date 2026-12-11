import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { BillRow } from '@/components/bills/BillRow';
import { CategoryRow } from '@/components/categories/CategoryRow';
import { AppHeader } from '@/components/common/AppHeader';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { LoadingState } from '@/components/common/LoadingState';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { TextButton } from '@/components/common/TextButton';
import { CategorySelector } from '@/components/expenses/CategorySelector';
import { NavigationButton } from '@/components/navigation/NavigationButton';
import { useBills } from '@/hooks/useBills';
import { useCategories } from '@/hooks/useCategories';
import { useTheme } from '@/hooks/useTheme';
import { categoryRepository } from '@/repositories/category.repository';
import type { Category } from '@/types';

/**
 * Screen 08 — Categories & Recurring Bills (FR-CB-01 to FR-CB-05, DESIGN.md Section 7).
 */
export default function CategoriesAndBillsScreen() {
  const { theme } = useTheme();
  const { categories, loading: catsLoading, deleteCategory } = useCategories();
  const { bills, loading: billsLoading, toggleReminder } = useBills();

  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [reassignTargetId, setReassignTargetId] = useState<string | null>(null);
  const [needsReassign, setNeedsReassign] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fallbackCategories = useMemo(
    () => categories.filter((c) => c.id !== deleteTarget?.id),
    [categories, deleteTarget]
  );

  const handleRequestDelete = async (category: Category) => {
    setError(null);
    try {
      const [expCount, billCount] = await Promise.all([
        categoryRepository.countExpensesByCategory(category.id),
        categoryRepository.countBillsByCategory(category.id),
      ]);
      const hasLinked = expCount > 0 || billCount > 0;
      setNeedsReassign(hasLinked);
      if (hasLinked) {
        const firstOther = categories.find((c) => c.id !== category.id);
        setReassignTargetId(firstOther?.id ?? null);
      } else {
        setReassignTargetId(null);
      }
      setDeleteTarget(category);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check category usage.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      await deleteCategory(
        deleteTarget.id,
        needsReassign ? (reassignTargetId ?? undefined) : undefined
      );
      setDeleteTarget(null);
      setNeedsReassign(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete category.');
    } finally {
      setDeleting(false);
    }
  };

  if (catsLoading && categories.length === 0) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading categories & bills..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Categories & Bills"
        showBack
        onBackPress={() => router.back()}
        rightSlot={
          <NavigationButton
            iconName="add"
            accessibilityLabel="Add category"
            onPress={() => router.push('/categories/create')}
          />
        }
      />

      {error ? (
        <FeedbackMessage
          variant="danger"
          message={error}
          onDismiss={() => setError(null)}
        />
      ) : null}

      <View style={styles.sectionHeader}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.overline, { color: theme.colors.textMuted }]}
        >
          MY CATEGORIES
        </Text>
        <TextButton
          label="+ Add Category"
          tone="accent"
          onPress={() => router.push('/categories/create')}
        />
      </View>

      <View
        style={[
          styles.card,
          theme.shadows.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.line,
            borderRadius: theme.radius.card,
            paddingHorizontal: theme.spacing.lg,
          },
        ]}
      >
        {categories.map((cat, index) => (
          <CategoryRow
            key={cat.id}
            category={cat}
            showDivider={index < categories.length - 1}
            onPressEdit={(item) => router.push(`/categories/${item.id}`)}
            onPressDelete={(item) => {
              void handleRequestDelete(item);
            }}
          />
        ))}
      </View>

      <View style={[styles.sectionHeader, { marginTop: theme.spacing.lg }]}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.overline, { color: theme.colors.textMuted }]}
        >
          RECURRING BILLS
        </Text>
        <View style={styles.billsHeaderActions}>
          {bills.length > 0 ? (
            <TextButton
              label="Manage"
              onPress={() => router.push('/bills')}
            />
          ) : null}
          <TextButton
            label="+ Add Bill"
            tone="accent"
            onPress={() => router.push('/bills/create')}
          />
        </View>
      </View>

      {billsLoading && bills.length === 0 ? (
        <LoadingState message="Loading bills..." size="small" />
      ) : bills.length === 0 ? (
        <View
          style={[
            styles.card,
            theme.shadows.card,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.line,
              borderRadius: theme.radius.card,
            },
          ]}
        >
          <EmptyState
            iconName="notifications-outline"
            message="No bills yet. Add your data plan or electricity token."
            actionLabel="Add Recurring Bill"
            onAction={() => router.push('/bills/create')}
          />
        </View>
      ) : (
        <View
          style={[
            styles.card,
            theme.shadows.card,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.line,
              borderRadius: theme.radius.card,
              paddingHorizontal: theme.spacing.lg,
            },
          ]}
        >
          {bills.map((bill, index) => (
            <BillRow
              key={bill.id}
              bill={bill}
              showDivider={index < bills.length - 1}
              onPress={(item) => router.push(`/bills/${item.id}`)}
              onToggleRemind={(item, nextValue) => {
                void toggleReminder(item.id, nextValue);
              }}
            />
          ))}
        </View>
      )}

      {deleteTarget && !needsReassign ? (
        <ConfirmationDialog
          visible
          title={`Delete "${deleteTarget.name}"?`}
          message="This custom category has no expenses or bills and will be removed."
          confirmLabel="Delete"
          destructive
          loading={deleting}
          onConfirm={() => {
            void handleConfirmDelete();
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      ) : null}

      <Modal
        visible={Boolean(deleteTarget && needsReassign)}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: theme.colors.overlay }]}
          onPress={deleting ? undefined : () => setDeleteTarget(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              theme.shadows.sheet,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.line,
                borderRadius: theme.radius.lg,
                padding: theme.spacing.xl,
              },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
            >
              Reassign Before Deleting
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.body,
                { color: theme.colors.textMuted, marginTop: theme.spacing.xs },
              ]}
            >
              &ldquo;{deleteTarget?.name}&rdquo; has saved expenses or bills. Choose where to move them first:
            </Text>

            <View style={{ marginTop: theme.spacing.lg }}>
              <CategorySelector
                categories={fallbackCategories}
                selectedCategoryId={reassignTargetId}
                onSelectCategory={setReassignTargetId}
                layout="wrap"
              />
            </View>

            <View style={[styles.modalActions, { marginTop: theme.spacing.xl, gap: theme.spacing.md }]}>
              <View style={styles.flex}>
                <SecondaryButton
                  label="Cancel"
                  disabled={deleting}
                  onPress={() => setDeleteTarget(null)}
                />
              </View>
              <View style={styles.flex}>
                <PrimaryButton
                  label="Move & Delete"
                  disabled={!reassignTargetId}
                  loading={deleting}
                  onPress={() => {
                    void handleConfirmDelete();
                  }}
                />
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billsHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
  },
  modalActions: {
    flexDirection: 'row',
  },
  flex: {
    flex: 1,
  },
});
