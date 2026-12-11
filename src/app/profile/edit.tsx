import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { AmountInput } from '@/components/forms/AmountInput';
import { TextField } from '@/components/forms/TextField';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import { validateFirstName, validatePositiveKobo } from '@/utils/validation';

/**
 * Edit profile name and daily spending limit (FR-SE-01).
 */
export default function EditProfileScreen() {
  const { theme, mode } = useTheme();
  const { profile, updateProfile, saveProfile } = useProfile();

  const [firstName, setFirstName] = useState(profile?.firstName ?? '');
  const [dailyLimitKobo, setDailyLimitKobo] = useState(
    profile?.dailyLimitKobo ?? 500000
  );
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameError = useMemo(
    () => (touched ? validateFirstName(firstName) : null),
    [firstName, touched]
  );
  const limitError = useMemo(
    () => (touched ? validatePositiveKobo(dailyLimitKobo, 'Daily limit') : null),
    [dailyLimitKobo, touched]
  );

  const isValid =
    validateFirstName(firstName) === null &&
    validatePositiveKobo(dailyLimitKobo, 'Daily limit') === null;

  const handleSave = async () => {
    setTouched(true);
    if (!isValid) {
      return;
    }
    setError(null);
    setSaving(true);
    try {
      if (profile) {
        await updateProfile({
          firstName: firstName.trim(),
          dailyLimitKobo,
        });
      } else {
        await saveProfile({
          firstName: firstName.trim(),
          dailyLimitKobo,
          theme: mode,
        });
      }
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Edit Profile"
        showBack
        onBackPress={() => router.back()}
      />

      {error ? (
        <FeedbackMessage
          variant="danger"
          message={error}
          onDismiss={() => setError(null)}
          style={{ marginBottom: theme.spacing.md }}
        />
      ) : null}

      <View style={[styles.form, { gap: theme.spacing.lg }]}>
        <TextField
          label="Your First Name"
          required
          value={firstName}
          onChangeText={(text) => {
            setTouched(true);
            setFirstName(text);
          }}
          placeholder="e.g. Tunde"
          autoCapitalize="words"
          maxLength={40}
          error={nameError}
        />

        <AmountInput
          label="Daily Spending Limit"
          required
          amountKobo={dailyLimitKobo}
          onChangeKobo={(kobo) => {
            setTouched(true);
            setDailyLimitKobo(kobo);
          }}
          error={limitError}
        />

        <View style={[styles.actions, { gap: theme.spacing.md }]}>
          <View style={styles.flex}>
            <SecondaryButton
              label="Cancel"
              disabled={saving}
              onPress={() => router.back()}
            />
          </View>
          <View style={styles.flex}>
            <PrimaryButton
              label="Save Changes"
              disabled={!isValid}
              loading={saving}
              onPress={() => {
                void handleSave();
              }}
            />
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
  },
  form: {
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 8,
  },
  flex: {
    flex: 1,
  },
});
