import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AmountText } from '@/components/common/AmountText';
import { useTheme } from '@/hooks/useTheme';
import type { ExpenseWithCategory } from '@/types';
import { formatTime } from '@/utils/date';
import { getCategoryIconName } from '@/utils/formatters';

export interface TransactionRowProps {
  expense: ExpenseWithCategory;
  onPress?: (expense: ExpenseWithCategory) => void;
  showDivider?: boolean;
  rightActions?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Expense list item matching docs/DESIGN.md Section 6.5:
 * [icon chip] Title + time (muted) ... -₦X,XXX (danger, bold).
 */
export function TransactionRow({
  expense,
  onPress,
  showDivider = true,
  rightActions,
  style,
}: TransactionRowProps) {
  const { theme } = useTheme();
  const title = expense.note.trim() || expense.category?.name || 'Expense';
  const timeText = formatTime(expense.occurredAt);
  const categoryName = expense.category?.name;
  const subtitle = categoryName && expense.note.trim()
    ? `${categoryName} · ${timeText}`
    : timeText;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${title}, ${subtitle}`}
      disabled={!onPress}
      onPress={onPress ? () => onPress(expense) : undefined}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: 56,
          borderBottomColor: theme.colors.line,
          borderBottomWidth: showDivider ? 1 : 0,
          opacity: pressed && onPress ? 0.75 : 1,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconChip,
          {
            backgroundColor: theme.colors.soft,
            borderRadius: theme.radius.sm,
          },
        ]}
      >
        <Ionicons
          name={getCategoryIconName(expense.category?.icon)}
          size={18}
          color={expense.category?.color ?? theme.colors.text}
        />
      </View>

      <View style={styles.meta}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.body, styles.title, { color: theme.colors.text }]}
        >
          {title}
        </Text>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.caption, { color: theme.colors.textMuted }]}
        >
          {subtitle}
        </Text>
      </View>

      <View style={styles.rightWrap}>
        <AmountText
          amountKobo={expense.amountKobo}
          signed
          tone="danger"
          size="body"
        />
        {rightActions}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  iconChip: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontWeight: '600',
  },
  rightWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
