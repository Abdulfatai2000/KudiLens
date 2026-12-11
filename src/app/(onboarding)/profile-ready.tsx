import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  ZoomIn,
  useReducedMotion,
} from 'react-native-reanimated';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SummaryCard } from '@/components/common/SummaryCard';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import { normalizeSecurityAnswer, securityService } from '@/services/security.service';
import { onboardingDraftStore } from '@/store/onboardingDraft.store';
import { formatNaira } from '@/utils/currency';
import { getInitials } from '@/utils/formatters';

/**
 * Screen 02 (Step 2 of 2) — Profile Ready confirmation & local SQLite save.
 */
export default function ProfileReadyScreen() {
  const { theme, mode } = useTheme();
  const { saveProfile } = useProfile();
  const { lockApp } = useAuth();
  const reducedMotion = useReducedMotion();

  const params = useLocalSearchParams<{
    firstName?: string;
    dailyLimitKobo?: string;
  }>();

  const firstName = (params.firstName ?? '').trim() || 'Friend';
  const parsedLimit = Number.parseInt(params.dailyLimitKobo ?? '500000', 10);
  const dailyLimitKobo =
    Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 500000;

  const securityDraft = onboardingDraftStore.getSecurityDraft();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFinish = async () => {
    if (!securityDraft) {
      setError('Please go back and set your password and security question first.');
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const [passwordHash, securityAnswerHash] = await Promise.all([
        securityService.hashSecret(securityDraft.password),
        securityService.hashSecret(
          normalizeSecurityAnswer(securityDraft.securityAnswer)
        ),
      ]);

      await saveProfile({
        firstName,
        dailyLimitKobo,
        theme: mode,
        passwordHash,
        securityQuestion: securityDraft.securityQuestion,
        securityAnswerHash,
        biometricEnabled: false,
        biometricPrompted: false,
      });

      onboardingDraftStore.clear();
      lockApp({ justRegistered: true });
      router.replace('/(tabs)');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save your profile locally. Please try again.'
      );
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
                backgroundColor: theme.colors.primary,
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
          Step 2 of 2
        </Text>

        <View style={styles.centerBlock}>
          <Animated.View
            entering={reducedMotion ? undefined : ZoomIn.duration(350)}
            style={[
              styles.avatarCircle,
              {
                backgroundColor: theme.colors.soft,
                borderColor: theme.colors.primary,
              },
            ]}
          >
            <Text style={[styles.initials, { color: theme.colors.text }]}>
              {getInitials(firstName)}
            </Text>
            <View
              style={[
                styles.readyBadge,
                {
                  backgroundColor: theme.colors.success,
                  borderColor: theme.colors.bg,
                },
              ]}
            >
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
            </View>
          </Animated.View>

          <Animated.View
            entering={reducedMotion ? undefined : FadeInDown.delay(80).duration(300)}
            style={styles.copyBlock}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.title, { color: theme.colors.text }]}
            >
              You&apos;re All Set, {firstName}!
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.body,
                styles.subtitle,
                { color: theme.colors.textMuted },
              ]}
            >
              Your local KudiLens account is ready. Sign in with your password on the next step.
            </Text>
          </Animated.View>
        </View>

        <SummaryCard style={styles.summaryCard}>
          <View
            style={[
              styles.summaryRow,
              {
                borderBottomColor: theme.colors.line,
                borderBottomWidth: 1,
                paddingBottom: theme.spacing.md,
              },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.caption, { color: theme.colors.textMuted }]}
            >
              Profile Name
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.body, styles.bold, { color: theme.colors.text }]}
            >
              {firstName}
            </Text>
          </View>

          <View
            style={[
              styles.summaryRow,
              {
                borderBottomColor: theme.colors.line,
                borderBottomWidth: 1,
                paddingVertical: theme.spacing.md,
              },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.caption, { color: theme.colors.textMuted }]}
            >
              Daily Spending Limit
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.body,
                styles.bold,
                styles.tabular,
                { color: theme.colors.text },
              ]}
            >
              {formatNaira(dailyLimitKobo)}
            </Text>
          </View>

          <View
            style={[
              styles.summaryRow,
              {
                borderBottomColor: theme.colors.line,
                borderBottomWidth: 1,
                paddingVertical: theme.spacing.md,
              },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.caption, { color: theme.colors.textMuted }]}
            >
              App Lock &amp; Recovery
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.caption, styles.bold, { color: theme.colors.success }]}
            >
              {securityDraft ? 'Password + Question Ready' : 'Not configured'}
            </Text>
          </View>

          <View style={[styles.summaryRow, { paddingTop: theme.spacing.md }]}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.caption, { color: theme.colors.textMuted }]}
            >
              Storage
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.caption, styles.bold, { color: theme.colors.success }]}
            >
              100% On-Device (SQLite)
            </Text>
          </View>
        </SummaryCard>

        <FeedbackMessage
          variant="info"
          message="For your financial safety, KudiLens will ask for your password (or fingerprint) whenever you sign in or return to the app."
          style={{ marginTop: theme.spacing.lg }}
        />

        {error ? (
          <FeedbackMessage
            variant="danger"
            message={error}
            style={{ marginTop: theme.spacing.md }}
          />
        ) : null}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label="Save & Continue to Sign In  →"
          loading={saving}
          onPress={() => {
            void handleFinish();
          }}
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
  centerBlock: {
    alignItems: 'center',
    marginTop: 28,
    gap: 16,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  initials: {
    fontSize: 30,
    fontWeight: '800',
  },
  readyBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyBlock: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 300,
  },
  summaryCard: {
    marginTop: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bold: {
    fontWeight: '700',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  footer: {
    paddingTop: 24,
  },
});
