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
import type { RecurringBill } from '@/types';
import { formatFrequencyLabel, getCategoryGlyph } from '@/utils/formatters';

export interface BillRowProps {
  bill: RecurringBill;
  onPress?: (bill: RecurringBill) => void;
  onToggleRemind?: (bill: RecurringBill, nextValue: boolean) => void;
  showDivider?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Compact recurring bill row (icon, name, frequency, ₦ amount, reminder bell toggle).
 */
export function BillRow({
  bill,
  onPress,
  onToggleRemind,
  showDivider = true,
  style,
}: BillRowProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress ? () => onPress(bill) : undefined}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: 60,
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
          { backgroundColor: theme.colors.soft, borderRadius: theme.radius.sm },
        ]}
      >
        <Text style={styles.glyph}>{getCategoryGlyph(bill.category?.icon ?? 'bolt')}</Text>
      </View>

      <View style={styles.meta}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.body, styles.name, { color: theme.colors.text }]}
        >
          {bill.name}
        </Text>
        <View style={styles.subRow}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.caption, { color: theme.colors.textMuted }]}
          >
            {formatFrequencyLabel(bill.frequency)} ·{' '}
          </Text>
          <AmountText amountKobo={bill.amountKobo} size="caption" tone="muted" />
        </View>
      </View>

      {onToggleRemind ? (
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: bill.remind }}
          accessibilityLabel={`Toggle reminder for ${bill.name}`}
          onPress={() => onToggleRemind(bill, !bill.remind)}
          style={[
            styles.bellButton,
            {
              backgroundColor: bill.remind ? theme.colors.warningBg : theme.colors.soft,
              borderColor: bill.remind ? theme.colors.primary : theme.colors.line,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text style={styles.bellGlyph}>{bill.remind ? '🔔' : '🔕'}</Text>
        </Pressable>
      ) : null}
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
  glyph: {
    fontSize: 16,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontWeight: '600',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bellButton: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellGlyph: {
    fontSize: 16,
  },
});
