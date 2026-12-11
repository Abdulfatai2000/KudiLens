import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SummaryCard } from '@/components/common/SummaryCard';
import { TextField } from '@/components/forms/TextField';
import { SettingsRow } from '@/components/settings/SettingsRow';
import { SettingsSection } from '@/components/settings/SettingsSection';
import { SECURITY_QUESTIONS } from '@/constants/app';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import {
  normalizeSecurityAnswer,
  securityService,
  type BiometricCapability,
} from '@/services/security.service';
import { updateProfileAction } from '@/store/profile.store';
import { setBiometricSettingAction } from '@/store/settings.store';
import {
  validateConfirmPassword,
  validatePassword,
  validateSecurityAnswer,
  validateSecurityQuestion,
} from '@/utils/validation';

/**
 * Security & Password settings screen — change password, update security question,
 * or toggle fingerprint authentication.
 */
export default function SecurityPreferencesScreen() {
  const { theme } = useTheme();
  const { profile } = useProfile();
  const { runBiometricAuth } = useAuth();

  const [capability, setCapability] = useState<BiometricCapability>({
    isSupported: false,
    isEnrolled: false,
    label: 'Fingerprint',
  });

  useEffect(() => {
    let mounted = true;
    void securityService.getBiometricCapability().then((cap) => {
      if (mounted) {
        setCapability(cap);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const [statusMessage, setStatusMessage] = useState<{
    variant: 'success' | 'danger' | 'warning' | 'info';
    text: string;
  } | null>(null);

  // Password update form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Security question update form
  const [questionCurrentPwd, setQuestionCurrentPwd] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState(
    profile?.securityQuestion ?? SECURITY_QUESTIONS[0]
  );
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [savingQuestion, setSavingQuestion] = useState(false);

  const handleToggleBiometric = async (next: boolean) => {
    setStatusMessage(null);
    if (!next) {
      await setBiometricSettingAction(false, true);
      setStatusMessage({
        variant: 'info',
        text: `${capability.label} unlock turned off. Your password is still required on open.`,
      });
      return;
    }

    const result = await runBiometricAuth(
      `Confirm your ${capability.label.toLowerCase()} to enable biometric lock`
    );
    if (result.success) {
      await setBiometricSettingAction(true, true);
      setStatusMessage({
        variant: 'success',
        text: `${capability.label} unlock is now active.`,
      });
      return;
    }

    setStatusMessage({
      variant: 'warning',
      text:
        result.error ??
        'Biometric authentication could not be activated on this device.',
    });
  };

  const handleChangePassword = async () => {
    setStatusMessage(null);

    if (profile?.hasPassword && !currentPassword) {
      setStatusMessage({
        variant: 'danger',
        text: 'Please enter your current password.',
      });
      return;
    }

    const pwdErr = validatePassword(newPassword);
    if (pwdErr) {
      setStatusMessage({ variant: 'danger', text: pwdErr });
      return;
    }
    const confirmErr = validateConfirmPassword(newPassword, confirmNewPassword);
    if (confirmErr) {
      setStatusMessage({ variant: 'danger', text: confirmErr });
      return;
    }

    setSavingPassword(true);
    try {
      if (profile?.hasPassword) {
        const updated = await securityService.changePassword({
          currentPassword,
          newPassword,
        });
        if (!updated) {
          setStatusMessage({
            variant: 'danger',
            text: 'Current password is incorrect.',
          });
          return;
        }
      } else {
        const passwordHash = await securityService.hashSecret(newPassword);
        await updateProfileAction({ passwordHash });
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setStatusMessage({
        variant: 'success',
        text: 'Your password has been updated.',
      });
    } catch (err) {
      setStatusMessage({
        variant: 'danger',
        text: err instanceof Error ? err.message : 'Unable to change password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleUpdateQuestion = async () => {
    setStatusMessage(null);

    if (profile?.hasPassword) {
      const ok = await securityService.verifyPassword(questionCurrentPwd);
      if (!ok) {
        setStatusMessage({
          variant: 'danger',
          text: 'Enter your current password correctly before changing your security question.',
        });
        return;
      }
    }

    const qErr = validateSecurityQuestion(securityQuestion);
    if (qErr) {
      setStatusMessage({ variant: 'danger', text: qErr });
      return;
    }
    const aErr = validateSecurityAnswer(securityAnswer);
    if (aErr) {
      setStatusMessage({ variant: 'danger', text: aErr });
      return;
    }

    setSavingQuestion(true);
    try {
      const answerHash = await securityService.hashSecret(
        normalizeSecurityAnswer(securityAnswer)
      );
      await updateProfileAction({
        securityQuestion: securityQuestion.trim(),
        securityAnswerHash: answerHash,
      });

      setQuestionCurrentPwd('');
      setSecurityAnswer('');
      setStatusMessage({
        variant: 'success',
        text: 'Security question and recovery answer updated.',
      });
    } catch (err) {
      setStatusMessage({
        variant: 'danger',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to update security question.',
      });
    } finally {
      setSavingQuestion(false);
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
        title="Security & Password"
        showBack
        onBackPress={() => router.back()}
      />

      {statusMessage ? (
        <FeedbackMessage
          variant={statusMessage.variant}
          message={statusMessage.text}
          onDismiss={() => setStatusMessage(null)}
        />
      ) : null}

      <SettingsSection title="BIOMETRIC UNLOCK">
        <SettingsRow
          title={`${capability.label} Lock`}
          subtitle={
            capability.isSupported && capability.isEnrolled
              ? `Ready on this device (${capability.label})`
              : 'Password remains your guaranteed unlock fallback'
          }
          iconName="finger-print-outline"
          switchValue={Boolean(profile?.biometricEnabled)}
          onSwitchChange={(next) => {
            void handleToggleBiometric(next);
          }}
          showDivider={false}
        />
      </SettingsSection>

      <SummaryCard>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
        >
          Change Password
        </Text>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.caption,
            { color: theme.colors.textMuted, marginTop: 4, marginBottom: 14 },
          ]}
        >
          Required whenever you open KudiLens or return to the app.
        </Text>

        <View style={{ gap: theme.spacing.md }}>
          {profile?.hasPassword ? (
            <TextField
              label="Current Password"
              required
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Enter current password"
              secureTextEntry={!showPasswords}
              autoCapitalize="none"
              rightAdornment={
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setShowPasswords((prev) => !prev)}
                  hitSlop={8}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showPasswords ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={theme.colors.textMuted}
                  />
                </Pressable>
              }
            />
          ) : null}

          <TextField
            label="New Password"
            required
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Minimum 4 characters"
            secureTextEntry={!showPasswords}
            autoCapitalize="none"
          />

          <TextField
            label="Confirm New Password"
            required
            value={confirmNewPassword}
            onChangeText={setConfirmNewPassword}
            placeholder="Re-enter new password"
            secureTextEntry={!showPasswords}
            autoCapitalize="none"
          />

          <PrimaryButton
            label="Update Password"
            loading={savingPassword}
            onPress={() => {
              void handleChangePassword();
            }}
          />
        </View>
      </SummaryCard>

      <SummaryCard>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
        >
          Recovery Security Question
        </Text>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.caption,
            { color: theme.colors.textMuted, marginTop: 4, marginBottom: 14 },
          ]}
        >
          Used to verify your identity if you forget your password or fingerprint stops working.
        </Text>

        <View style={{ gap: theme.spacing.md }}>
          {profile?.hasPassword ? (
            <TextField
              label="Current Password"
              required
              value={questionCurrentPwd}
              onChangeText={setQuestionCurrentPwd}
              placeholder="Confirm current password"
              secureTextEntry
              autoCapitalize="none"
            />
          ) : null}

          <TextField
            label="Favourite Security Question"
            required
            value={securityQuestion}
            onChangeText={setSecurityQuestion}
            placeholder="Enter your recovery question"
            maxLength={120}
          />

          <TextField
            label="New Security Answer"
            required
            value={securityAnswer}
            onChangeText={setSecurityAnswer}
            placeholder="Enter your new answer"
            autoCapitalize="none"
            maxLength={80}
          />

          <PrimaryButton
            label="Save Security Question"
            loading={savingQuestion}
            onPress={() => {
              void handleUpdateQuestion();
            }}
          />
        </View>
      </SummaryCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
    gap: 18,
  },
  eyeButton: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
