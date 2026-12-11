import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';
import { NavigationButton } from '@/components/navigation/NavigationButton';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { useCategories } from '@/hooks/useCategories';
import { useExpenses } from '@/hooks/useExpenses';
import { useTheme } from '@/hooks/useTheme';
import type { ExpenseFormValues } from '@/types';

/**
 * Screen 04 — Add Expense (FR-EX-01 to FR-EX-08, DESIGN.md Section 7).
 */
export default function AddExpenseScreen() {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const { categories } = useCategories();
  const { addExpense } = useExpenses();

  const [formResetKey, setFormResetKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitWarning, setLimitWarning] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      setError(null);
      setLimitWarning(null);
      setFormResetKey((prev) => prev + 1);
    }, [])
  );

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleSave = async (values: ExpenseFormValues) => {
    setError(null);
    setSaving(true);
    try {
      const result = await addExpense(values);
      if (result.dailyLimitExceeded || result.categoryBudgetExceeded) {
        const message =
          result.dailyLimitExceeded && result.categoryBudgetExceeded
            ? 'Nice, saved. This puts both your daily limit and category budget over 100%.'
            : result.dailyLimitExceeded
              ? 'Nice, saved. Heads up — this puts your daily spending limit over 100%.'
              : 'Nice, saved. Heads up — this puts your monthly category budget over 100%.';
        setLimitWarning(message);
        return;
      }
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save expense.');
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
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Add Expense"
        rightSlot={
          <NavigationButton
            iconName="close"
            accessibilityLabel="Close add expense"
            onPress={handleClose}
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

      {limitWarning ? (
        <View style={[styles.warningWrap, { gap: theme.spacing.md }]}>
          <FeedbackMessage
            variant="warning"
            title="Saved with budget heads-up"
            message={limitWarning}
          />
          <PrimaryButton
            label="Back to Home"
            onPress={() => router.replace('/(tabs)')}
          />
        </View>
      ) : (
        <Animated.View
          key={formResetKey}
          entering={reducedMotion ? undefined : FadeInDown.duration(260)}
        >
          <ExpenseForm
            categories={availableCategories}
            loading={saving}
            onSubmit={(values) => {
              void handleSave(values);
            }}
          />
        </Animated.View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 24,
  },
  warningWrap: {
    marginTop: 16,
  },
});
