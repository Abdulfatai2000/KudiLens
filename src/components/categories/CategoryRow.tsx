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

import { useTheme } from '@/hooks/useTheme';
import type { Category } from '@/types';
import { formatNaira } from '@/utils/currency';
import { getCategoryIconName } from '@/utils/formatters';

export interface CategoryRowProps {
  category: Category;
  onPressEdit?: (category: Category) => void;
  onPressDelete?: (category: Category) => void;
  showDivider?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Category list item for Categories & Bills screen (icon, name, edit/delete actions).
 */
export function CategoryRow({
  category,
  onPressEdit,
  onPressDelete,
  showDivider = true,
  style,
}: CategoryRowProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          minHeight: 56,
          borderBottomColor: theme.colors.line,
          borderBottomWidth: showDivider ? 1 : 0,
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
            borderLeftColor: category.color,
          },
        ]}
      >
        <Ionicons
          name={getCategoryIconName(category.icon)}
          size={18}
          color={category.color}
        />
      </View>

      <View style={styles.meta}>
        <View style={styles.titleRow}>
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.body, styles.name, { color: theme.colors.text }]}
          >
            {category.name}
          </Text>
          <View style={[styles.colorDot, { backgroundColor: category.color }]} />
        </View>
        {category.monthlyBudgetKobo ? (
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.caption, { color: theme.colors.textMuted }]}
          >
            Budget: {formatNaira(category.monthlyBudgetKobo)}/mo
          </Text>
        ) : null}
      </View>

      <View style={styles.actions}>
        {onPressEdit ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${category.name}`}
            onPress={() => onPressEdit(category)}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: theme.colors.soft,
                borderRadius: theme.radius.pill,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Ionicons name="pencil-outline" size={16} color={theme.colors.text} />
          </Pressable>
        ) : null}

        {onPressDelete && !category.isDefault ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${category.name}`}
            onPress={() => onPressDelete(category)}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: theme.colors.dangerBg,
                borderRadius: theme.radius.pill,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Ionicons name="trash-outline" size={16} color={theme.colors.dangerText} />
          </Pressable>
        ) : null}
      </View>
    </View>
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
    borderLeftWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontWeight: '600',
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
