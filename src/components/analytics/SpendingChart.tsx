import React, { useMemo } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { formatNaira } from '@/utils/currency';
import { formatPercentage } from '@/utils/formatters';

export interface SpendingChartSlice {
  id: string;
  label: string;
  amountKobo: number;
  color: string;
}

export interface SpendingChartProps {
  slices: SpendingChartSlice[];
  variant?: 'donut' | 'pie';
  size?: number;
  showSliceLabels?: boolean;
  centerLabel?: string;
  centerAmountKobo?: number;
  style?: StyleProp<ViewStyle>;
}

interface ArcSegment {
  key: string;
  startDeg: number;
  sweepDeg: number;
  color: string;
}

/**
 * Pure React Native circular Donut (60% inner radius) and Pie chart.
 */
export function SpendingChart({
  slices,
  variant = 'donut',
  size = 160,
  showSliceLabels = false,
  centerLabel,
  centerAmountKobo,
  style,
}: SpendingChartProps) {
  const { theme } = useTheme();
  const radius = size / 2;
  const innerSize = size * 0.6;

  const positiveSlices = useMemo(
    () => slices.filter((item) => item.amountKobo > 0),
    [slices]
  );

  const totalKobo = useMemo(
    () => positiveSlices.reduce((sum, item) => sum + item.amountKobo, 0),
    [positiveSlices]
  );

  const { segments, labels } = useMemo(() => {
    if (totalKobo <= 0) {
      return { segments: [] as ArcSegment[], labels: [] as { key: string; text: string; x: number; y: number }[] };
    }

    const gapDeg = positiveSlices.length > 1 ? 2 : 0;
    const builtSegments: ArcSegment[] = [];
    const builtLabels: { key: string; text: string; x: number; y: number }[] = [];
    let currentDeg = 0;

    positiveSlices.forEach((slice) => {
      const share = slice.amountKobo / totalKobo;
      const pct = Math.round(share * 100);
      const rawSweep = share * 360;
      const visibleSweep = Math.max(1, rawSweep - gapDeg);

      if (visibleSweep <= 180) {
        builtSegments.push({
          key: `${slice.id}-0`,
          startDeg: currentDeg,
          sweepDeg: visibleSweep,
          color: slice.color,
        });
      } else {
        builtSegments.push({
          key: `${slice.id}-0`,
          startDeg: currentDeg,
          sweepDeg: 180,
          color: slice.color,
        });
        builtSegments.push({
          key: `${slice.id}-1`,
          startDeg: currentDeg + 180,
          sweepDeg: visibleSweep - 180,
          color: slice.color,
        });
      }

      if (showSliceLabels && pct >= 10) {
        const midDeg = currentDeg + visibleSweep / 2;
        const rad = ((midDeg - 90) * Math.PI) / 180;
        const labelRadius = variant === 'donut' ? radius * 0.78 : radius * 0.58;
        builtLabels.push({
          key: `${slice.id}-lbl`,
          text: formatPercentage(pct),
          x: radius + labelRadius * Math.cos(rad),
          y: radius + labelRadius * Math.sin(rad),
        });
      }

      currentDeg += rawSweep;
    });

    return { segments: builtSegments, labels: builtLabels };
  }, [positiveSlices, radius, showSliceLabels, totalKobo, variant]);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: theme.colors.soft,
        },
        style,
      ]}
    >
      {segments.map((seg) => (
        <View
          key={seg.key}
          style={[
            styles.fullBox,
            {
              width: size,
              height: size,
              transform: [{ rotate: `${seg.startDeg}deg` }],
            },
          ]}
        >
          <View
            style={[
              styles.rightClip,
              { left: radius, width: radius, height: size },
            ]}
          >
            <View
              style={[
                styles.rotator,
                {
                  left: -radius,
                  width: size,
                  height: size,
                  transform: [{ rotate: `${seg.sweepDeg}deg` }],
                },
              ]}
            >
              <View
                style={[
                  styles.leftSemiCircle,
                  {
                    width: radius,
                    height: size,
                    borderTopLeftRadius: radius,
                    borderBottomLeftRadius: radius,
                    backgroundColor: seg.color,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      ))}

      {labels.map((lbl) => (
        <View
          key={lbl.key}
          style={[
            styles.sliceLabelWrap,
            {
              left: lbl.x - 18,
              top: lbl.y - 10,
              backgroundColor: 'rgba(11, 31, 75, 0.72)',
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text style={styles.sliceLabelText}>{lbl.text}</Text>
        </View>
      ))}

      {variant === 'donut' ? (
        <View
          style={[
            styles.donutHole,
            {
              width: innerSize,
              height: innerSize,
              borderRadius: innerSize / 2,
              backgroundColor: theme.colors.card,
            },
          ]}
        >
          {centerLabel ? (
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={[theme.typography.caption, { color: theme.colors.textMuted }]}
            >
              {centerLabel}
            </Text>
          ) : null}
          {typeof centerAmountKobo === 'number' ? (
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              maxFontSizeMultiplier={1.2}
              style={[
                theme.typography.body,
                styles.centerAmount,
                { color: theme.colors.text },
              ]}
            >
              {formatNaira(centerAmountKobo)}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  fullBox: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  rightClip: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
  },
  rotator: {
    position: 'absolute',
    top: 0,
  },
  leftSemiCircle: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  donutHole: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  centerAmount: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  sliceLabelWrap: {
    position: 'absolute',
    width: 36,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliceLabelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
