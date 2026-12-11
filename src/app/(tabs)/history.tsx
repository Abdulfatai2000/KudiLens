import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/common/AppHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { CategoryChip } from '@/components/expenses/CategoryChip';
import { TransactionList } from '@/components/expenses/TransactionList';
import { TextField } from '@/components/forms/TextField';
import { groupExpensesByDay } from '@/features/history/groupExpensesByDay';
import { useCategories } from '@/hooks/useCategories';
import { useExpenses } from '@/hooks/useExpenses';
import { useTheme } from '@/hooks/useTheme';
import type { ExpenseFilterPeriod, ExpenseWithCategory } from '@/types';

const PERIOD_OPTIONS: { label: string; value: ExpenseFilterPeriod }[] = [
  { label: 'All', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
];

export default function HistoryScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { categories } = useCategories();

  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<ExpenseFilterPeriod>('all');
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const filter = useMemo(
    () => ({
      query: query.trim(),
      period,
      categoryId,
    }),
    [query, period, categoryId]
  );

  const { expenses, loading, error, refresh } = useExpenses(filter);

  const sections = useMemo(
    () => groupExpensesByDay(expenses),
    [expenses]
  );

  const hasActiveFilters =
    query.trim().length > 0 || period !== 'all' || categoryId !== null;

  const handleClearFilters = useCallback(() => {
    setQuery('');
    setPeriod('all');
    setCategoryId(null);
  }, []);

  const handleToggleCategory = useCallback((id: string) => {
    setCategoryId((prev) => (prev === id ? null : id));
  }, []);

  const handlePressExpense = useCallback(
    (expense: ExpenseWithCategory) => {
      router.push(`/expenses/${expense.id}`);
    },
    [router]
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        controls: {
          gap: theme.spacing.sm ?? 12,
          marginBottom: theme.spacing.sm ?? 12,
        },
        chipsScroll: {
          flexGrow: 0,
        },
        chipsContent: {
          alignItems: 'center',
          gap: theme.spacing.xs ?? 8,
          paddingVertical: 2,
        },
        divider: {
          width: 1,
          height: 20,
          backgroundColor: theme.colors.line,
          marginHorizontal: 2,
        },
        adornmentGlyph: {
          fontSize: 15,
          color: theme.colors.textMuted,
        },
        clearButton: {
          minWidth: 36,
          minHeight: 36,
          alignItems: 'center',
          justifyContent: 'center',
        },
        listWrapper: {
          flex: 1,
        },
      }),
    [theme]
  );

  return (
    <ScreenContainer scrollable={false}>
      <AppHeader title="All Expenses" />

      <View style={styles.controls}>
        <TextField
          value={query}
          onChangeText={setQuery}
          placeholder="Search expenses..."
          returnKeyType="search"
          autoCorrect={false}
          leftAdornment={<Text style={styles.adornmentGlyph}>🔍</Text>}
          rightAdornment={
            query.length > 0 ? (
              <Pressable
                onPress={() => setQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={8}
                style={styles.clearButton}
              >
                <Text style={styles.adornmentGlyph}>✕</Text>
              </Pressable>
            ) : undefined
          }
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chipsContent}
        >
          {PERIOD_OPTIONS.map((option) => (
            <CategoryChip
              key={option.value}
              label={option.label}
              variant="filter"
              selected={period === option.value}
              onPress={() => setPeriod(option.value)}
            />
          ))}

          {categories.length > 0 && <View style={styles.divider} />}

          {categories.map((category) => (
            <CategoryChip
              key={category.id}
              label={category.name}
              icon={category.icon}
              color={category.color}
              variant="filter"
              selected={categoryId === category.id}
              onPress={() => handleToggleCategory(category.id)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.listWrapper}>
        {loading && expenses.length === 0 ? (
          <LoadingState message="Loading expenses..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void refresh()} />
        ) : (
          <TransactionList
            sections={sections}
            onPressItem={handlePressExpense}
            emptyTitle={
              hasActiveFilters ? 'No matching expenses' : 'No expenses yet'
            }
            emptyMessage={
              hasActiveFilters
                ? 'No expenses match your search or filter.'
                : 'Nothing here yet.'
            }
            emptyActionLabel={hasActiveFilters ? 'Clear filters' : undefined}
            onEmptyAction={hasActiveFilters ? handleClearFilters : undefined}
          />
        )}
      </View>
    </ScreenContainer>
  );
}