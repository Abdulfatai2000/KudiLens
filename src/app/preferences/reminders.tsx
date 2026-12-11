import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { FormLabel } from '@/components/forms/FormLabel';
import { SettingsRow } from '@/components/settings/SettingsRow';
import { SettingsSection } from '@/components/settings/SettingsSection';
import { DEFAULT_REMINDER_TIME } from '@/constants/app';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import { updateReminderSettingAction } from '@/store/settings.store';

const REMINDER_TIMES = ['18:00', '19:00', '20:00', '21:00', '22:00'] as const;

/**
 * Daily reminder preferences screen (FR-SE-03, default 20:00).
 */
export default function ReminderPreferencesScreen() {
  const { theme } = useTheme();
  const { profile } = useProfile();

  const [enabled, setEnabled] = useState(profile?.reminderEnabled ?? false);
  const [time, setTime] = useState(profile?.reminderTime ?? DEFAULT_REMINDER_TIME);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(null);
    try {
      await updateReminderSettingAction(enabled, time);
      setSavedNotice('Reminder preference saved locally.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Daily Reminder"
        showBack
        onBackPress={() => router.back()}
      />

      <SettingsSection title="CHECK-IN REMINDER">
        <SettingsRow
          title="Enable Daily Reminder"
          subtitle="Gentle nudge to log any expenses for the day"
          iconName="alarm-outline"
          switchValue={enabled}
          onSwitchChange={setEnabled}
          showDivider={false}
        />
      </SettingsSection>

      <View style={{ opacity: enabled ? 1 : 0.5 }}>
        <FormLabel label="Reminder Time" />
        <View style={[styles.timeRow, { gap: theme.spacing.sm }]}>
          {REMINDER_TIMES.map((preset) => {
            const active = preset === time;
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                disabled={!enabled}
                onPress={() => setTime(preset)}
                style={[
                  styles.timeChip,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.card,
                    borderColor: active ? theme.colors.primary : theme.colors.line,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    theme.typography.caption,
                    styles.bold,
                    {
                      color: active ? theme.colors.onPrimary : theme.colors.text,
                    },
                  ]}
                >
                  {preset}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {savedNotice ? (
        <FeedbackMessage variant="success" message={savedNotice} />
      ) : null}

      <PrimaryButton
        label="Save Reminder Settings"
        loading={saving}
        onPress={() => {
          void handleSave();
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
    gap: 18,
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  timeChip: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
