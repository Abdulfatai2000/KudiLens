import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { ProfileCard } from '@/components/settings/ProfileCard';
import { SettingsRow } from '@/components/settings/SettingsRow';
import { SettingsSection } from '@/components/settings/SettingsSection';
import { ThemeSelector } from '@/components/settings/ThemeSelector';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import {
  setBiometricSettingAction,
  settingsStore,
  type SettingsStoreState,
} from '@/store/settings.store';
import { formatNaira } from '@/utils/currency';

/**
 * Screen 09 — Settings (FR-SE-01 to FR-SE-07, DESIGN.md Section 7).
 */
export default function SettingsScreen() {
  const { theme } = useTheme();
  const { profile } = useProfile();
  const [settings, setSettings] = useState<SettingsStoreState>(() =>
    settingsStore.getState()
  );

  useEffect(() => {
    return settingsStore.subscribe(() => {
      setSettings(settingsStore.getState());
    });
  }, []);

  const reminderEnabled = profile?.reminderEnabled ?? settings.reminderEnabled;
  const reminderTime = profile?.reminderTime ?? settings.reminderTime;
  const biometricEnabled = profile?.biometricEnabled ?? settings.biometricEnabled;

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.page}>
      <AppHeader title="Settings" />

      <ProfileCard
        firstName={profile?.firstName ?? 'KudiLens User'}
        dailyLimitKobo={profile?.dailyLimitKobo ?? 0}
        onPress={() => router.push('/profile/edit')}
      />

      <View style={styles.appearanceBlock}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.overline,
            {
              color: theme.colors.textMuted,
              marginBottom: theme.spacing.sm,
              paddingHorizontal: 4,
            },
          ]}
        >
          APPEARANCE
        </Text>
        <ThemeSelector />
      </View>

      <SettingsSection title="PREFERENCES">
        <SettingsRow
          title="Edit Profile & Daily Limit"
          iconName="person-outline"
          valueText={
            profile?.dailyLimitKobo ? formatNaira(profile.dailyLimitKobo) : undefined
          }
          showChevron
          onPress={() => router.push('/profile/edit')}
        />
        <SettingsRow
          title="Daily Reminder"
          subtitle="Evening check-in to log expenses"
          iconName="alarm-outline"
          valueText={reminderEnabled ? reminderTime : 'Off'}
          showChevron
          onPress={() => router.push('/preferences/reminders')}
        />
        <SettingsRow
          title="Categories & Bills"
          subtitle="Manage categories and recurring bills"
          iconName="pricetags-outline"
          showChevron
          onPress={() => router.push('/categories')}
        />
        <SettingsRow
          title="Biometric Lock"
          subtitle="Require device unlock on open"
          iconName="finger-print-outline"
          switchValue={biometricEnabled}
          onSwitchChange={(next) => {
            void setBiometricSettingAction(next);
          }}
          showDivider={false}
        />
      </SettingsSection>

      <SettingsSection title="DATA & PRIVACY">
        <SettingsRow
          title="Export Data to CSV"
          subtitle="Save or share your expense history"
          iconName="download-outline"
          showChevron
          onPress={() => router.push('/data/export')}
        />
        <SettingsRow
          title="Delete All Data"
          subtitle="Erase profile, expenses, and bills"
          iconName="trash-outline"
          destructive
          showChevron
          showDivider={false}
          onPress={() => router.push('/data/clear-data')}
        />
      </SettingsSection>

      <FeedbackMessage
        variant="info"
        title="100% Offline Storage"
        message="All your financial records are saved locally on this device. Nothing is uploaded."
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
    gap: 18,
  },
  appearanceBlock: {
    width: '100%',
  },
});
