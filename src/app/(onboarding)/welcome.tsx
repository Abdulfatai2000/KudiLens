import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  ZoomIn,
  useReducedMotion,
} from 'react-native-reanimated';

import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { APP_TAGLINE, CURRENCY_SYMBOL } from '@/constants/app';
import { useTheme } from '@/hooks/useTheme';

const VALUE_POINTS = [
  'Track spending in seconds',
  'Works fully offline',
  'See where money goes',
] as const;

/**
 * Screen 01 — Welcome Intro (FR-ON-01, DESIGN.md Section 7).
 */
export default function WelcomeScreen() {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  const iconEntering = reducedMotion ? undefined : ZoomIn.duration(400);
  const copyEntering = reducedMotion ? undefined : FadeInDown.delay(100).duration(350);

  return (
    <ScreenContainer
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <View style={styles.topBrand}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.brandWordmark, { color: theme.colors.text }]}
        >
          Kudi<Text style={{ color: theme.colors.primary }}>Lens</Text>
        </Text>
      </View>

      <View style={styles.heroWrap}>
        <Animated.View
          entering={iconEntering}
          style={[
            styles.illustrationCircle,
            {
              backgroundColor: theme.colors.soft,
              borderColor: theme.colors.line,
            },
          ]}
        >
          <View
            style={[
              styles.walletBody,
              {
                backgroundColor: theme.brand.navy900,
                borderColor: theme.colors.primary,
              },
            ]}
          >
            <View
              style={[
                styles.walletFlap,
                { backgroundColor: theme.colors.primary },
              ]}
            />
            <Ionicons
              name="wallet-outline"
              size={38}
              color="#FFFFFF"
              style={styles.walletIcon}
            />
          </View>

          <View
            style={[
              styles.nairaBadge,
              theme.shadows.fab,
              {
                backgroundColor: theme.colors.primary,
                borderColor: theme.colors.card,
              },
            ]}
          >
            <Text style={[styles.nairaText, { color: theme.colors.onPrimary }]}>
              {CURRENCY_SYMBOL}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={copyEntering} style={styles.copyBlock}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.headline, { color: theme.colors.text }]}
          >
            {APP_TAGLINE}
          </Text>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              theme.typography.body,
              styles.subtitle,
              { color: theme.colors.textMuted },
            ]}
          >
            See where every Naira goes — simple, private, and built for everyday spending.
          </Text>
        </Animated.View>

        <View style={[styles.pointsList, { gap: theme.spacing.md }]}>
          {VALUE_POINTS.map((point) => (
            <View
              key={point}
              style={[
                styles.pointPill,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.line,
                  borderRadius: theme.radius.md,
                },
              ]}
            >
              <View
                style={[
                  styles.checkCircle,
                  { backgroundColor: theme.colors.successBg },
                ]}
              >
                <Ionicons
                  name="checkmark"
                  size={15}
                  color={theme.colors.success}
                />
              </View>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[
                  theme.typography.body,
                  styles.pointText,
                  { color: theme.colors.text },
                ]}
              >
                {point}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.privacyRow}>
          <Ionicons
            name="lock-closed-outline"
            size={14}
            color={theme.colors.textMuted}
          />
          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              theme.typography.caption,
              styles.privacyHint,
              { color: theme.colors.textMuted },
            ]}
          >
            100% offline storage · No account needed
          </Text>
        </View>
        <PrimaryButton
          label="Get Started  →"
          onPress={() => router.push('/(onboarding)/profile-setup')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 20,
  },
  topBrand: {
    alignItems: 'center',
  },
  brandWordmark: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  heroWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  illustrationCircle: {
    width: 164,
    height: 164,
    borderRadius: 82,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  walletBody: {
    width: 96,
    height: 76,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  walletFlap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 16,
    opacity: 0.9,
  },
  walletIcon: {
    marginTop: 10,
  },
  nairaBadge: {
    position: 'absolute',
    right: 12,
    bottom: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nairaText: {
    fontSize: 20,
    fontWeight: '800',
  },
  copyBlock: {
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 8,
  },
  headline: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 300,
  },
  pointsList: {
    width: '100%',
  },
  pointPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 12,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointText: {
    fontWeight: '600',
    flex: 1,
  },
  footer: {
    gap: 12,
    paddingTop: 12,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  privacyHint: {
    textAlign: 'center',
  },
});
