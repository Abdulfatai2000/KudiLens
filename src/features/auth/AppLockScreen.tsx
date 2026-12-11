import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn, useReducedMotion } from 'react-native-reanimated';

import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { SummaryCard } from '@/components/common/SummaryCard';
import { TextButton } from '@/components/common/TextButton';
import { TextField } from '@/components/forms/TextField';
import { SECURITY_QUESTIONS } from '@/constants/app';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import { securityService, type BiometricCapability } from '@/services/security.service';
import {
  markBiometricPromptedAction,
  setBiometricSettingAction,
} from '@/store/settings.store';
import { getInitials } from '@/utils/formatters';
import {
  validateConfirmPassword,
  validatePassword,
  validateSecurityAnswer,
  validateSecurityQuestion,
} from '@/utils/validation';

type LockMode = 'unlock' | 'forgot-password' | 'legacy-setup';

export function AppLockScreen() {
  const { theme } = useTheme();
  const { profile } = useProfile();
  const { justRegistered, unlockApp, runBiometricAuth } = useAuth();
  const reducedMotion = useReducedMotion();

  const needsLegacySetup = Boolean(profile && !profile.hasPassword);
  const [mode, setMode] = useState<LockMode>(
    needsLegacySetup ? 'legacy-setup' : 'unlock'
  );

  useEffect(() => {
    setMode(needsLegacySetup ? 'legacy-setup' : 'unlock');
  }, [needsLegacySetup]);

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

  // Unlock state
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlockNotice, setUnlockNotice] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  // Activate Fingerprint modal after password login
  const [showBiometricOffer, setShowBiometricOffer] = useState(false);
  const [activatingBiometric, setActivatingBiometric] = useState(false);
  const [biometricOfferError, setBiometricOfferError] = useState<string | null>(null);

  // Forgot password recovery state
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [showRecoveryAnswer, setShowRecoveryAnswer] = useState(false);
  const [answerVerified, setAnswerVerified] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoverySaving, setRecoverySaving] = useState(false);

  // Legacy setup state (if an existing v1 profile has no password yet)
  const [legacyPassword, setLegacyPassword] = useState('');
  const [legacyConfirm, setLegacyConfirm] = useState('');
  const [legacyQuestion, setLegacyQuestion] = useState<string>(SECURITY_QUESTIONS[0]);
  const [legacyAnswer, setLegacyAnswer] = useState('');
  const [legacyTouched, setLegacyTouched] = useState(false);
  const [legacySaving, setLegacySaving] = useState(false);
  const [legacyError, setLegacyError] = useState<string | null>(null);

  const autoPromptedRef = useRef(false);

  const handleBiometricUnlock = useCallback(async () => {
    setUnlockError(null);
    setUnlockNotice(null);
    setVerifying(true);
    try {
      const result = await runBiometricAuth(
        `Unlock KudiLens with ${capability.label}`
      );
      if (result.success) {
        setPassword('');
        unlockApp();
        return;
      }
      if (result.error) {
        setUnlockNotice(result.error);
      }
    } finally {
      setVerifying(false);
    }
  }, [capability.label, runBiometricAuth, unlockApp]);

  // Automatically offer device biometric once when locked & biometric is active
  useEffect(() => {
    if (
      mode !== 'unlock' ||
      !profile?.biometricEnabled ||
      !capability.isSupported ||
      !capability.isEnrolled ||
      autoPromptedRef.current
    ) {
      return;
    }
    autoPromptedRef.current = true;
    void handleBiometricUnlock();
  }, [
    mode,
    profile?.biometricEnabled,
    capability.isSupported,
    capability.isEnrolled,
    handleBiometricUnlock,
  ]);

  const handlePasswordUnlock = async () => {
    if (!password) {
      setUnlockError('Please enter your password.');
      return;
    }

    setUnlockError(null);
    setUnlockNotice(null);
    setVerifying(true);
    try {
      const ok = await securityService.verifyPassword(password);
      if (!ok) {
        setUnlockError(
          'Incorrect password. Try again or tap Forgot Password to recover access.'
        );
        return;
      }

      setPassword('');

      // Ask whether to activate fingerprint when logging in if not yet enabled & not already decided
      if (profile && !profile.biometricEnabled && !profile.biometricPrompted) {
        setBiometricOfferError(null);
        setShowBiometricOffer(true);
        return;
      }

      unlockApp();
    } catch (err) {
      setUnlockError(
        err instanceof Error ? err.message : 'Unable to verify password.'
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleConfirmActivateFingerprint = async () => {
    setBiometricOfferError(null);
    setActivatingBiometric(true);
    try {
      const result = await runBiometricAuth(
        `Confirm your ${capability.label.toLowerCase()} to activate biometric sign-in`
      );
      if (result.success) {
        await setBiometricSettingAction(true, true);
        setShowBiometricOffer(false);
        unlockApp();
        return;
      }
      setBiometricOfferError(
        result.error ??
          'Biometric verification did not complete. You can enable it later in Settings.'
      );
    } finally {
      setActivatingBiometric(false);
    }
  };

  const handleDeclineFingerprint = async () => {
    setActivatingBiometric(true);
    try {
      await markBiometricPromptedAction();
      setShowBiometricOffer(false);
      unlockApp();
    } finally {
      setActivatingBiometric(false);
    }
  };

  const handleVerifySecurityAnswer = async () => {
    const answerValidation = validateSecurityAnswer(recoveryAnswer);
    if (answerValidation) {
      setRecoveryError(answerValidation);
      return;
    }

    setRecoveryError(null);
    setRecoverySaving(true);
    try {
      const valid = await securityService.verifySecurityAnswer(recoveryAnswer);
      if (!valid) {
        setRecoveryError(
          'That answer does not match your saved security answer. Please check and try again.'
        );
        return;
      }
      setAnswerVerified(true);
    } catch (err) {
      setRecoveryError(
        err instanceof Error ? err.message : 'Could not verify security answer.'
      );
    } finally {
      setRecoverySaving(false);
    }
  };

  const handleResetPassword = async () => {
    const pwdErr = validatePassword(newPassword);
    if (pwdErr) {
      setRecoveryError(pwdErr);
      return;
    }
    const confirmErr = validateConfirmPassword(newPassword, confirmNewPassword);
    if (confirmErr) {
      setRecoveryError(confirmErr);
      return;
    }

    setRecoveryError(null);
    setRecoverySaving(true);
    try {
      const updated = await securityService.resetPasswordWithAnswer({
        securityAnswer: recoveryAnswer,
        newPassword,
      });
      if (!updated) {
        setRecoveryError('Could not verify your security answer.');
        setAnswerVerified(false);
        return;
      }

      setRecoveryAnswer('');
      setNewPassword('');
      setConfirmNewPassword('');
      setAnswerVerified(false);
      setMode('unlock');

      if (profile && !profile.biometricEnabled && !profile.biometricPrompted) {
        setBiometricOfferError(null);
        setShowBiometricOffer(true);
        return;
      }

      unlockApp();
    } catch (err) {
      setRecoveryError(
        err instanceof Error ? err.message : 'Failed to update your password.'
      );
    } finally {
      setRecoverySaving(false);
    }
  };

  const legacyPwdError = useMemo(
    () => (legacyTouched ? validatePassword(legacyPassword) : null),
    [legacyPassword, legacyTouched]
  );
  const legacyConfirmError = useMemo(
    () =>
      legacyTouched ? validateConfirmPassword(legacyPassword, legacyConfirm) : null,
    [legacyPassword, legacyConfirm, legacyTouched]
  );
  const legacyQuestionError = useMemo(
    () => (legacyTouched ? validateSecurityQuestion(legacyQuestion) : null),
    [legacyQuestion, legacyTouched]
  );
  const legacyAnswerError = useMemo(
    () => (legacyTouched ? validateSecurityAnswer(legacyAnswer) : null),
    [legacyAnswer, legacyTouched]
  );

  const handleLegacySecuritySave = async () => {
    setLegacyTouched(true);
    if (
      validatePassword(legacyPassword) ||
      validateConfirmPassword(legacyPassword, legacyConfirm) ||
      validateSecurityQuestion(legacyQuestion) ||
      validateSecurityAnswer(legacyAnswer)
    ) {
      return;
    }

    setLegacyError(null);
    setLegacySaving(true);
    try {
      await securityService.setupSecurityCredentials({
        password: legacyPassword,
        securityQuestion: legacyQuestion,
        securityAnswer: legacyAnswer,
      });

      if (profile && !profile.biometricEnabled && !profile.biometricPrompted) {
        setBiometricOfferError(null);
        setShowBiometricOffer(true);
        return;
      }

      unlockApp();
    } catch (err) {
      setLegacyError(
        err instanceof Error ? err.message : 'Could not save password locally.'
      );
    } finally {
      setLegacySaving(false);
    }
  };

  const firstName = profile?.firstName?.trim() || 'Friend';

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <View style={styles.brandTop}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.brandWordmark, { color: theme.colors.text }]}
        >
          Kudi<Text style={{ color: theme.colors.primary }}>Lens</Text>
        </Text>
        <View
          style={[
            styles.offlinePill,
            {
              backgroundColor: theme.colors.soft,
              borderColor: theme.colors.line,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Ionicons name="shield-checkmark" size={14} color={theme.colors.success} />
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.caption, { color: theme.colors.textMuted }]}
          >
            Protected Finance Vault
          </Text>
        </View>
      </View>

      {mode === 'unlock' ? (
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(260)}
          style={styles.centerCardWrap}
        >
          <View style={styles.avatarHeader}>
            <Animated.View
              entering={reducedMotion ? undefined : ZoomIn.duration(280)}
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
                  styles.lockBadge,
                  {
                    backgroundColor: theme.brand.navy900,
                    borderColor: theme.colors.bg,
                  },
                ]}
              >
                <Ionicons name="lock-closed" size={13} color={theme.colors.primary} />
              </View>
            </Animated.View>

            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.greeting, { color: theme.colors.text }]}
            >
              {justRegistered
                ? `Welcome, ${firstName}!`
                : `Welcome back, ${firstName}`}
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.body,
                styles.subtitle,
                { color: theme.colors.textMuted },
              ]}
            >
              {justRegistered
                ? 'Your account is set up. Enter your password to sign in.'
                : 'Enter your password or use your fingerprint to view your finances.'}
            </Text>
          </View>

          <SummaryCard style={{ marginTop: theme.spacing.xl }}>
            <View style={{ gap: theme.spacing.md }}>
              <TextField
                label="Password"
                required
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (unlockError) {
                    setUnlockError(null);
                  }
                }}
                placeholder="Enter your KudiLens password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => {
                  void handlePasswordUnlock();
                }}
                error={unlockError}
                leftAdornment={
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={theme.colors.textMuted}
                  />
                }
                rightAdornment={
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={8}
                    style={styles.eyeButton}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={theme.colors.textMuted}
                    />
                  </Pressable>
                }
              />

              {unlockNotice ? (
                <FeedbackMessage
                  variant="warning"
                  message={unlockNotice}
                  onDismiss={() => setUnlockNotice(null)}
                />
              ) : null}

              <PrimaryButton
                label="Sign In"
                loading={verifying}
                onPress={() => {
                  void handlePasswordUnlock();
                }}
              />

              {profile?.biometricEnabled ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Unlock with ${capability.label}`}
                  onPress={() => {
                    void handleBiometricUnlock();
                  }}
                  style={({ pressed }) => [
                    styles.biometricButton,
                    {
                      backgroundColor: pressed ? theme.colors.soft : 'transparent',
                      borderColor: theme.colors.line,
                      borderRadius: theme.radius.md,
                    },
                  ]}
                >
                  <Ionicons
                    name="finger-print"
                    size={24}
                    color={theme.colors.primary}
                  />
                  <Text
                    maxFontSizeMultiplier={1.3}
                    style={[
                      theme.typography.body,
                      styles.biometricLabel,
                      { color: theme.colors.text },
                    ]}
                  >
                    Unlock with {capability.label}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </SummaryCard>

          <View style={styles.recoveryRow}>
            <TextButton
              label="Forgot Password? Use Security Question"
              tone="accent"
              underline
              onPress={() => {
                setRecoveryAnswer('');
                setNewPassword('');
                setConfirmNewPassword('');
                setAnswerVerified(false);
                setRecoveryError(null);
                setMode('forgot-password');
              }}
            />
          </View>
        </Animated.View>
      ) : null}

      {mode === 'forgot-password' ? (
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(260)}
          style={styles.centerCardWrap}
        >
          <View style={styles.avatarHeader}>
            <View
              style={[
                styles.recoveryIconCircle,
                {
                  backgroundColor: theme.colors.warningBg,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <Ionicons name="key-outline" size={28} color={theme.colors.primary} />
            </View>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.greeting, { color: theme.colors.text }]}
            >
              Recover Password
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.body,
                styles.subtitle,
                { color: theme.colors.textMuted },
              ]}
            >
              Answer your saved security question to set a new password and regain access.
            </Text>
          </View>

          <SummaryCard style={{ marginTop: theme.spacing.xl }}>
            <View style={{ gap: theme.spacing.md }}>
              {profile?.securityQuestion ? (
                <>
                  <View
                    style={[
                      styles.questionPreview,
                      {
                        backgroundColor: theme.colors.soft,
                        borderColor: theme.colors.line,
                        borderRadius: theme.radius.md,
                      },
                    ]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={[
                        theme.typography.overline,
                        { color: theme.colors.textMuted },
                      ]}
                    >
                      YOUR SECURITY QUESTION
                    </Text>
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={[
                        theme.typography.body,
                        { color: theme.colors.text, fontWeight: '700', marginTop: 4 },
                      ]}
                    >
                      {profile.securityQuestion}
                    </Text>
                  </View>

                  {!answerVerified ? (
                    <>
                      <TextField
                        label="Your Security Answer"
                        required
                        value={recoveryAnswer}
                        onChangeText={(text) => {
                          setRecoveryAnswer(text);
                          if (recoveryError) {
                            setRecoveryError(null);
                          }
                        }}
                        placeholder="Type your saved answer"
                        secureTextEntry={!showRecoveryAnswer}
                        autoCapitalize="none"
                        autoCorrect={false}
                        error={recoveryError}
                        rightAdornment={
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => setShowRecoveryAnswer((prev) => !prev)}
                            hitSlop={8}
                            style={styles.eyeButton}
                          >
                            <Ionicons
                              name={
                                showRecoveryAnswer ? 'eye-off-outline' : 'eye-outline'
                              }
                              size={20}
                              color={theme.colors.textMuted}
                            />
                          </Pressable>
                        }
                      />

                      <PrimaryButton
                        label="Verify Answer"
                        loading={recoverySaving}
                        onPress={() => {
                          void handleVerifySecurityAnswer();
                        }}
                      />
                    </>
                  ) : (
                    <>
                      <FeedbackMessage
                        variant="success"
                        message="Answer verified! Create your new password below."
                      />

                      <TextField
                        label="New Password"
                        required
                        value={newPassword}
                        onChangeText={(text) => {
                          setNewPassword(text);
                          if (recoveryError) {
                            setRecoveryError(null);
                          }
                        }}
                        placeholder="Minimum 4 characters"
                        secureTextEntry={!showNewPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        rightAdornment={
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => setShowNewPassword((prev) => !prev)}
                            hitSlop={8}
                            style={styles.eyeButton}
                          >
                            <Ionicons
                              name={
                                showNewPassword ? 'eye-off-outline' : 'eye-outline'
                              }
                              size={20}
                              color={theme.colors.textMuted}
                            />
                          </Pressable>
                        }
                      />

                      <TextField
                        label="Confirm New Password"
                        required
                        value={confirmNewPassword}
                        onChangeText={(text) => {
                          setConfirmNewPassword(text);
                          if (recoveryError) {
                            setRecoveryError(null);
                          }
                        }}
                        placeholder="Re-enter your new password"
                        secureTextEntry={!showNewPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        error={recoveryError}
                      />

                      <PrimaryButton
                        label="Save New Password & Sign In"
                        loading={recoverySaving}
                        onPress={() => {
                          void handleResetPassword();
                        }}
                      />
                    </>
                  )}
                </>
              ) : (
                <FeedbackMessage
                  variant="warning"
                  message="No security question was found for this profile."
                />
              )}

              <SecondaryButton
                label="Back to Sign In"
                onPress={() => {
                  setRecoveryError(null);
                  setMode('unlock');
                }}
              />
            </View>
          </SummaryCard>
        </Animated.View>
      ) : null}

      {mode === 'legacy-setup' ? (
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(260)}
          style={styles.centerCardWrap}
        >
          <View style={styles.avatarHeader}>
            <View
              style={[
                styles.recoveryIconCircle,
                {
                  backgroundColor: theme.colors.warningBg,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={28}
                color={theme.colors.primary}
              />
            </View>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.greeting, { color: theme.colors.text }]}
            >
              Protect Your Account, {firstName}
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.body,
                styles.subtitle,
                { color: theme.colors.textMuted },
              ]}
            >
              Set an offline password and favourite security question to protect your finances.
            </Text>
          </View>

          <SummaryCard style={{ marginTop: theme.spacing.lg }}>
            <View style={{ gap: theme.spacing.md }}>
              {legacyError ? (
                <FeedbackMessage variant="danger" message={legacyError} />
              ) : null}

              <TextField
                label="Create Password"
                required
                value={legacyPassword}
                onChangeText={(text) => {
                  setLegacyTouched(true);
                  setLegacyPassword(text);
                }}
                placeholder="Minimum 4 characters"
                secureTextEntry
                autoCapitalize="none"
                error={legacyPwdError}
              />

              <TextField
                label="Confirm Password"
                required
                value={legacyConfirm}
                onChangeText={(text) => {
                  setLegacyTouched(true);
                  setLegacyConfirm(text);
                }}
                placeholder="Re-enter password"
                secureTextEntry
                autoCapitalize="none"
                error={legacyConfirmError}
              />

              <TextField
                label="Favourite Security Question"
                required
                value={legacyQuestion}
                onChangeText={(text) => {
                  setLegacyTouched(true);
                  setLegacyQuestion(text);
                }}
                placeholder="Enter a recovery question"
                error={legacyQuestionError}
              />

              <TextField
                label="Your Security Answer"
                required
                value={legacyAnswer}
                onChangeText={(text) => {
                  setLegacyTouched(true);
                  setLegacyAnswer(text);
                }}
                placeholder="Enter your answer"
                autoCapitalize="none"
                error={legacyAnswerError}
              />

              <PrimaryButton
                label="Save Password & Continue"
                loading={legacySaving}
                onPress={() => {
                  void handleLegacySecuritySave();
                }}
              />
            </View>
          </SummaryCard>
        </Animated.View>
      ) : null}

      <ConfirmationDialog
        visible={showBiometricOffer}
        title={`Activate ${capability.label} Unlock?`}
        message={
          biometricOfferError
            ? biometricOfferError
            : `Would you like to activate ${capability.label.toLowerCase()} for faster sign-in next time? You can always enter your password if ${capability.label.toLowerCase()} doesn't work.`
        }
        confirmLabel={
          biometricOfferError ? 'Try Again' : `Yes, Activate ${capability.label}`
        }
        cancelLabel="Not Now"
        loading={activatingBiometric}
        onConfirm={() => {
          void handleConfirmActivateFingerprint();
        }}
        onCancel={() => {
          void handleDeclineFingerprint();
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  brandTop: {
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
  },
  brandWordmark: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  centerCardWrap: {
    width: '100%',
  },
  avatarHeader: {
    alignItems: 'center',
    gap: 8,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 4,
  },
  recoveryIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  initials: {
    fontSize: 26,
    fontWeight: '800',
  },
  lockBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 320,
  },
  eyeButton: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  biometricButton: {
    minHeight: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  biometricLabel: {
    fontWeight: '700',
  },
  recoveryRow: {
    marginTop: 12,
    alignItems: 'center',
  },
  questionPreview: {
    borderWidth: 1,
    padding: 12,
  },
});
