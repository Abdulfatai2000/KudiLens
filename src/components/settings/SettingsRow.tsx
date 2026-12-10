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

export interface SettingsRowProps {
  title: string;
  subtitle?: string;
  valueText?: string;
  icon?: React.ReactNode;
  glyph?: string;
  showChevron?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (next: boolean) => void;
  onPress?: () => void;
  destructive?: boolean;
  showDivider?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Settings row supporting navigation chevrons, value labels, destructive actions,
 * and a 44x26 gold/navy toggle switch (docs/DESIGN.md Section 6.9).
 */
export function SettingsRow({
  title,
  subtitle,
  valueText,
  icon,
  glyph,
  showChevron = false,
  switchValue,
  onSwitchChange,
  onPress,
  destructive = false,
  showDivider = true,
  style,
}: SettingsRowProps) {
  const { theme } = useTheme();
  const hasSwitch = typeof switchValue === 'boolean' && Boolean(onSwitchChange);

  const handleRowPress = () => {
    if (hasSwitch && onSwitchChange) {
      onSwitchChange(!switchValue);
      return;
    }
    onPress?.();
  };

  const isInteractive = hasSwitch || Boolean(onPress);

  return (
    <Pressable
      accessibilityRole={hasSwitch ? 'switch' : onPress ? 'button' : undefined}
      accessibilityState={hasSwitch ? { checked: switchValue } : undefined}
      accessibilityLabel={title}
      disabled={!isInteractive}
      onPress={handleRowPress}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: 54,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.md,
          borderBottomColor: theme.colors.line,
          borderBottomWidth: showDivider ? 1 : 0,
          backgroundColor: pressed && isInteractive ? theme.colors.soft : 'transparent',
        },
        style,
      ]}
    >
      {(icon || glyph) ? (
        <View
          style={[
            styles.iconChip,
            {
              backgroundColor: destructive ? theme.colors.dangerBg : theme.colors.soft,
              borderRadius: theme.radius.sm,
            },
          ]}
        >
          {icon ?? <Text style={styles.glyph}>{glyph}</Text>}
        </View>
      ) : null}

      <View style={styles.meta}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.body,
            styles.title,
            { color: destructive ? theme.colors.dangerText : theme.colors.text },
          ]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={2}
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.caption, { color: theme.colors.textMuted }]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {valueText ? (
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.caption, { color: theme.colors.textMuted }]}
        >
          {valueText}
        </Text>
      ) : null}

      {hasSwitch ? (
        <View
          style={[
            styles.switchTrack,
            {
              backgroundColor: switchValue ? theme.colors.primary : theme.colors.line,
              justifyContent: switchValue ? 'flex-end' : 'flex-start',
            },
          ]}
        >
          <View
            style={[
              styles.switchKnob,
              {
                backgroundColor: switchValue
                  ? theme.colors.onPrimary
                  : theme.colors.card,
              },
            ]}
          />
        </View>
      ) : showChevron ? (
        <Text style={[styles.chevron, { color: theme.colors.textMuted }]}>›</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconChip: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    fontSize: 15,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontWeight: '600',
  },
  chevron: {
    fontSize: 20,
    fontWeight: '600',
  },
  switchTrack: {
    width: 44,
    height: 26,
    borderRadius: 13,
    padding: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});
