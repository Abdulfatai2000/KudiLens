import React from 'react';
import {
  FlatList,
  SectionList,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { EmptyState } from '@/components/common/EmptyState';
import { useTheme } from '@/hooks/useTheme';
import type { ExpenseWithCategory } from '@/types';
import { TransactionRow } from './TransactionRow';

export interface TransactionSection {
  title: string;
  data: ExpenseWithCategory[];
}

export interface TransactionListProps {
  expenses?: ExpenseWithCategory[];
  sections?: TransactionSection[];
  onPressItem?: (expense: ExpenseWithCategory) => void;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  scrollEnabled?: boolean;
  ListHeaderComponent?: React.ReactElement | React.ComponentType<unknown>;
  ListFooterComponent?: React.ReactElement | React.ComponentType<unknown>;
  style?: StyleProp<ViewStyle>;
}

/**
 * Renders either a flat list of recent expenses or day-grouped sections with sticky headings.
 */
export function TransactionList({
  expenses = [],
  sections,
  onPressItem,
  emptyTitle,
  emptyMessage = 'Nothing here yet.',
  emptyActionLabel,
  onEmptyAction,
  scrollEnabled = true,
  ListHeaderComponent,
  ListFooterComponent,
  style,
}: TransactionListProps) {
  const { theme } = useTheme();

  const emptyComponent = (
    <EmptyState
      title={emptyTitle}
      message={emptyMessage}
      actionLabel={emptyActionLabel}
      onAction={onEmptyAction}
    />
  );

  if (sections) {
    return (
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        scrollEnabled={scrollEnabled}
        stickySectionHeadersEnabled
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={ListHeaderComponent}
        ListFooterComponent={ListFooterComponent}
        ListEmptyComponent={emptyComponent}
        renderSectionHeader={({ section }) => (
          <View
            style={[
              styles.sectionHeader,
              {
                backgroundColor: theme.colors.bg,
                paddingVertical: theme.spacing.sm,
              },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.overline, { color: theme.colors.textMuted }]}
            >
              {section.title}
            </Text>
          </View>
        )}
        renderItem={({ item, index, section }) => (
          <TransactionRow
            expense={item}
            onPress={onPressItem}
            showDivider={index < section.data.length - 1}
          />
        )}
        style={style}
      />
    );
  }

  return (
    <FlatList
      data={expenses}
      keyExtractor={(item) => item.id}
      scrollEnabled={scrollEnabled}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={ListFooterComponent}
      ListEmptyComponent={emptyComponent}
      renderItem={({ item, index }) => (
        <TransactionRow
          expense={item}
          onPress={onPressItem}
          showDivider={index < expenses.length - 1}
        />
      )}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    justifyContent: 'center',
  },
});
