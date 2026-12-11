import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Platform, Share, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { LoadingState } from '@/components/common/LoadingState';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SummaryCard } from '@/components/common/SummaryCard';
import { useTheme } from '@/hooks/useTheme';
import { exportService } from '@/services/export.service';

/**
 * Export all expenses to UTF-8 CSV (FR-SE-05, SRS Section 5.3).
 */
export default function ExportDataScreen() {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [csv, setCsv] = useState('');
  const [rowCount, setRowCount] = useState(0);
  const [fileName, setFileName] = useState('kudilens-expenses.csv');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadCsv = async () => {
      try {
        const result = await exportService.generateExpensesCsv();
        if (active) {
          setCsv(result.csv);
          setRowCount(result.rowCount);
          setFileName(result.fileName);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to prepare CSV export.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    void loadCsv();
    return () => {
      active = false;
    };
  }, []);

  const handleExport = async () => {
    setError(null);
    setNotice(null);
    setExporting(true);
    try {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setNotice(`Downloaded ${fileName}`);
      } else {
        await Share.share({
          title: fileName,
          message: csv,
        });
        setNotice(`Ready to save or share ${fileName}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export cancelled or failed.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingState message="Preparing CSV export..." />
      </ScreenContainer>
    );
  }

  const previewLines = csv.split('\n').slice(0, 6).join('\n');

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Export to CSV"
        showBack
        onBackPress={() => router.back()}
      />

      <SummaryCard
        label="Expenses Ready to Export"
        valueText={`${rowCount} ${rowCount === 1 ? 'record' : 'records'}`}
        subtitle={`File: ${fileName} (UTF-8 CSV)`}
      />

      <SummaryCard label="Preview">
        <View
          style={[
            styles.previewBox,
            {
              backgroundColor: theme.colors.soft,
              borderRadius: theme.radius.sm,
              padding: theme.spacing.md,
              marginTop: theme.spacing.sm,
            },
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.2}
            style={[theme.typography.caption, styles.mono, { color: theme.colors.text }]}
          >
            {previewLines}
          </Text>
        </View>
      </SummaryCard>

      {notice ? (
        <FeedbackMessage
          variant="success"
          message={notice}
          onDismiss={() => setNotice(null)}
        />
      ) : null}

      {error ? (
        <FeedbackMessage
          variant="danger"
          message={error}
          onDismiss={() => setError(null)}
        />
      ) : null}

      <PrimaryButton
        label="Export / Share CSV"
        loading={exporting}
        onPress={() => {
          void handleExport();
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
    gap: 16,
  },
  previewBox: {
    width: '100%',
  },
  mono: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    lineHeight: 18,
  },
});
