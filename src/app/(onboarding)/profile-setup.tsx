import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { AmountInput } from '@/components/forms/AmountInput';
import { TextField } from '@/components/forms/TextField';
import { OFFLINE_PRIVACY_STATEMENT } from '@/constants/app';
import { useTheme } from '@/hooks/useTheme';
import { validateFirstName, validatePositiveKobo } from '@/utils/validation';

/**
 * Screen 02 (Step 1 of 2) — Profile Setup (FR-ON-02 to FR-ON-05, DESIGN.md Section 7).
 */
export default function ProfileSetupScreen() {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  const [firstName, setFirstName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [dailyLimitKobo, setDailyLimitKobo] = useState(500000); // Default ₦5,000
  const [limitTouched, setLimitTouched] = useState(false);

  const nameError = useMemo(
    () => (nameTouched ? validateFirstName(firstName) : null),
    [firstName, nameTouched]
  );
  const limitError = useMemo(
    () => (limitTouched ? validatePositiveKobo(dailyLimitKobo, 'Daily limit') : null),
    [dailyLimitKobo, limitTouched]
  );

  const isValid =
    validateFirstName(firstName) === null &&
    validatePositiveKobo(dailyLimitKobo, 'Daily limit') === null;

  const handleContinue = () => {
    setNameTouched(true);
    setLimitTouched(true);
    if (!isValid) {
      return;
    }

    router.push({
      pathname: '/(onboarding)/profile-ready',
      params: {
        firstName: firstName.trim(),
        dailyLimitKobo: String(dailyLimitKobo),
      },
    });
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <View>
        <AppHeader
          title=""
          showBack
          onBackPress={() => router.back()}
        />

        <View style={[styles.progressRow, { gap: theme.spacing.sm }]}>
          <View
            style={[
              styles.progressSegment,
              {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.radius.progress,
              },
            ]}
          />
          <View
            style={[
              styles.progressSegment,
              {
                backgroundColor: theme.colors.line,
                borderRadius: theme.radius.progress,
              },
            ]}
          />
        </View>

        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.overline,
            { color: theme.colors.textMuted, marginTop: theme.spacing.md },
          ]}
        >
          Step 1 of 2
        </Text>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(300)}
          style={styles.headerCopy}
        >
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.screenTitle, styles.title, { color: theme.colors.text }]}
          >
            Set Up Your Profile
          </Text>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              theme.typography.body,
              { color: theme.colors.textMuted, marginTop: theme.spacing.xs },
            ]}
          >
            Personalize your tracker and choose a comfortable daily spending limit.
          </Text>
        </Animated.View>

        <View style={[styles.formFields, { gap: theme.spacing.lg }]}>
          <TextField
            label="Your First Name"
            required
            value={firstName}
            onChangeText={(text) => {
              if (!nameTouched) {
                setNameTouched(true);
              }
              setFirstName(text);
            }}
            onBlur={() => setNameTouched(true)}
            placeholder="e.g. Tunde"
            autoCapitalize="words"
            maxLength={40}
            error={nameError}
          />

          <View>
            <AmountInput
              label="Daily Spending Limit"
              required
              amountKobo={dailyLimitKobo}
              onChangeKobo={(kobo) => {
                if (!limitTouched) {
                  setLimitTouched(true);
                }
                setDailyLimitKobo(kobo);
              }}
              placeholder="5,000"
              error={limitError}
            />
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.caption,
                { color: theme.colors.textMuted, marginTop: 6 },
              ]}
            >
              You can change this limit anytime in Budgets or Settings.
            </Text>
          </View>

          <FeedbackMessage
            variant="info"
            message={OFFLINE_PRIVACY_STATEMENT}
          />
        </View>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label="Continue  →"
          disabled={!isValid}
          onPress={handleContinue}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  progressRow: {
    flexDirection: 'row',
    height: 6,
  },
  progressSegment: {
    flex: 1,
    height: 6,
  },
  headerCopy: {
    marginTop: 12,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
  },
  formFields: {
    marginTop: 24,
  },
  footer: {
    paddingTop: 24,
  },
});
