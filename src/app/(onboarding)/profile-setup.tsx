import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { AmountInput } from '@/components/forms/AmountInput';
import { TextField } from '@/components/forms/TextField';
import { OFFLINE_PRIVACY_STATEMENT, SECURITY_QUESTIONS } from '@/constants/app';
import { useTheme } from '@/hooks/useTheme';
import { onboardingDraftStore } from '@/store/onboardingDraft.store';
import {
  validateConfirmPassword,
  validateFirstName,
  validatePassword,
  validatePositiveKobo,
  validateSecurityAnswer,
  validateSecurityQuestion,
} from '@/utils/validation';

/**
 * Screen 02 (Step 1 of 2) — Profile & Security Setup (FR-ON-02 to FR-ON-05).
 */
export default function ProfileSetupScreen() {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  const [firstName, setFirstName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);

  const [dailyLimitKobo, setDailyLimitKobo] = useState(500000); // Default ₦5,000
  const [limitTouched, setLimitTouched] = useState(false);

  const [password, setPassword] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [selectedQuestion, setSelectedQuestion] = useState<string>(SECURITY_QUESTIONS[0]);
  const [useCustomQuestion, setUseCustomQuestion] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');
  const [questionTouched, setQuestionTouched] = useState(false);

  const [securityAnswer, setSecurityAnswer] = useState('');
  const [answerTouched, setAnswerTouched] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const activeQuestion = useCustomQuestion ? customQuestion : selectedQuestion;

  const nameError = useMemo(
    () => (nameTouched ? validateFirstName(firstName) : null),
    [firstName, nameTouched]
  );
  const limitError = useMemo(
    () => (limitTouched ? validatePositiveKobo(dailyLimitKobo, 'Daily limit') : null),
    [dailyLimitKobo, limitTouched]
  );
  const passwordError = useMemo(
    () => (passwordTouched ? validatePassword(password) : null),
    [password, passwordTouched]
  );
  const confirmError = useMemo(
    () =>
      confirmTouched ? validateConfirmPassword(password, confirmPassword) : null,
    [password, confirmPassword, confirmTouched]
  );
  const questionError = useMemo(
    () => (questionTouched ? validateSecurityQuestion(activeQuestion) : null),
    [activeQuestion, questionTouched]
  );
  const answerError = useMemo(
    () => (answerTouched ? validateSecurityAnswer(securityAnswer) : null),
    [securityAnswer, answerTouched]
  );

  const isValid =
    validateFirstName(firstName) === null &&
    validatePositiveKobo(dailyLimitKobo, 'Daily limit') === null &&
    validatePassword(password) === null &&
    validateConfirmPassword(password, confirmPassword) === null &&
    validateSecurityQuestion(activeQuestion) === null &&
    validateSecurityAnswer(securityAnswer) === null;

  const handleContinue = () => {
    setNameTouched(true);
    setLimitTouched(true);
    setPasswordTouched(true);
    setConfirmTouched(true);
    setQuestionTouched(true);
    setAnswerTouched(true);

    if (!isValid) {
      return;
    }

    onboardingDraftStore.setSecurityDraft({
      password,
      securityQuestion: activeQuestion.trim(),
      securityAnswer: securityAnswer.trim(),
    });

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
            Personalize your tracker, daily spending limit, and offline password protection.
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

          <View
            style={[
              styles.sectionDivider,
              { borderTopColor: theme.colors.line, paddingTop: theme.spacing.md },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View
                style={[
                  styles.sectionIconChip,
                  {
                    backgroundColor: theme.colors.soft,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={theme.colors.primary}
                />
              </View>
              <View style={styles.sectionHeaderCopy}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
                >
                  Protect Your Finances
                </Text>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[theme.typography.caption, { color: theme.colors.textMuted }]}
                >
                  Required every time you open or return to KudiLens.
                </Text>
              </View>
            </View>
          </View>

          <View>
            <TextField
              label="Create Password"
              required
              value={password}
              onChangeText={(text) => {
                if (!passwordTouched) {
                  setPasswordTouched(true);
                }
                setPassword(text);
              }}
              onBlur={() => setPasswordTouched(true)}
              placeholder="Minimum 4 characters"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={64}
              error={passwordError}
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
          </View>

          <TextField
            label="Confirm Password"
            required
            value={confirmPassword}
            onChangeText={(text) => {
              if (!confirmTouched) {
                setConfirmTouched(true);
              }
              setConfirmPassword(text);
            }}
            onBlur={() => setConfirmTouched(true)}
            placeholder="Re-enter your password"
            secureTextEntry={!showConfirmPassword}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={64}
            error={confirmError}
            leftAdornment={
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={theme.colors.textMuted}
              />
            }
            rightAdornment={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                }
                onPress={() => setShowConfirmPassword((prev) => !prev)}
                hitSlop={8}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.colors.textMuted}
                />
              </Pressable>
            }
          />

          <View style={styles.questionBlock}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.caption,
                styles.questionLabel,
                { color: theme.colors.text },
              ]}
            >
              Favourite Security Question <Text style={{ color: theme.colors.danger }}>*</Text>
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.caption,
                { color: theme.colors.textMuted, marginBottom: theme.spacing.sm },
              ]}
            >
              Pick one or write your own so you can reset your password if you ever forget it.
            </Text>

            <View style={styles.questionChips}>
              {SECURITY_QUESTIONS.map((question) => {
                const isSelected = !useCustomQuestion && selectedQuestion === question;
                return (
                  <Pressable
                    key={question}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      setUseCustomQuestion(false);
                      setSelectedQuestion(question);
                      setQuestionTouched(true);
                    }}
                    style={[
                      styles.questionChip,
                      {
                        backgroundColor: isSelected
                          ? theme.colors.warningBg
                          : theme.colors.card,
                        borderColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.line,
                        borderRadius: theme.radius.md,
                      },
                    ]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={[
                        theme.typography.caption,
                        {
                          color: isSelected
                            ? theme.colors.text
                            : theme.colors.textMuted,
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {question}
                    </Text>
                  </Pressable>
                );
              })}

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: useCustomQuestion }}
                onPress={() => {
                  setUseCustomQuestion(true);
                  setQuestionTouched(true);
                }}
                style={[
                  styles.questionChip,
                  {
                    backgroundColor: useCustomQuestion
                      ? theme.colors.warningBg
                      : theme.colors.card,
                    borderColor: useCustomQuestion
                      ? theme.colors.primary
                      : theme.colors.line,
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    theme.typography.caption,
                    {
                      color: useCustomQuestion
                        ? theme.colors.text
                        : theme.colors.textMuted,
                      fontWeight: useCustomQuestion ? '700' : '500',
                    },
                  ]}
                >
                  Write my own question...
                </Text>
              </Pressable>
            </View>

            {useCustomQuestion ? (
              <TextField
                label="Custom Security Question"
                required
                value={customQuestion}
                onChangeText={(text) => {
                  setQuestionTouched(true);
                  setCustomQuestion(text);
                }}
                onBlur={() => setQuestionTouched(true)}
                placeholder="e.g. What is my favourite football club?"
                maxLength={120}
                error={questionError}
                containerStyle={{ marginTop: theme.spacing.md }}
              />
            ) : null}
          </View>

          <View>
            <TextField
              label="Your Security Answer"
              required
              value={securityAnswer}
              onChangeText={(text) => {
                if (!answerTouched) {
                  setAnswerTouched(true);
                }
                setSecurityAnswer(text);
              }}
              onBlur={() => setAnswerTouched(true)}
              placeholder="Enter an answer you'll remember"
              secureTextEntry={!showAnswer}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={80}
              error={answerError}
              leftAdornment={
                <Ionicons
                  name="help-circle-outline"
                  size={18}
                  color={theme.colors.textMuted}
                />
              }
              rightAdornment={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showAnswer ? 'Hide answer' : 'Show answer'}
                  onPress={() => setShowAnswer((prev) => !prev)}
                  hitSlop={8}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showAnswer ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={theme.colors.textMuted}
                  />
                </Pressable>
              }
            />
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.caption,
                { color: theme.colors.textMuted, marginTop: 6 },
              ]}
            >
              Not case-sensitive. Use this anytime to recover access or reset your password.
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
    paddingBottom: 24,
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
  sectionDivider: {
    borderTopWidth: 1,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionIconChip: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeaderCopy: {
    flex: 1,
    gap: 2,
  },
  eyeButton: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionBlock: {
    width: '100%',
  },
  questionLabel: {
    fontWeight: '600',
    marginBottom: 4,
  },
  questionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  questionChip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  footer: {
    paddingTop: 24,
  },
});
