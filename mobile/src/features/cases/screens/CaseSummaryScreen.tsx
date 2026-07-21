import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { ErrorState } from '../../../components/ui/ErrorState';
import { apiClient, getErrorMessage } from '../../../services/apiClient';
import { colors, spacing, typography } from '../../../theme';
import type { SuspectProfile, ResolutionResult } from '@detective/shared';

type Props = NativeStackScreenProps<MainStackParamList, 'CaseSummary'>;

export function CaseSummaryScreen({ navigation, route }: Props) {
  const { caseId } = route.params;
  const [suspects, setSuspects] = useState<SuspectProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState('');
  const [result, setResult] = useState<ResolutionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      try {
        const { data: resolveData } = await apiClient.get(`/cases/${caseId}/resolve`);
        setResult(resolveData.data);
      } catch {
        const { data } = await apiClient.get(`/cases/${caseId}/suspects`);
        setSuspects(data.data);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submitAccusation = async () => {
    if (!selectedId) return;
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await apiClient.post(`/cases/${caseId}/resolve`, {
        accusedSuspectId: selectedId,
        reasoning,
      });
      setResult(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error && !result) return <ErrorState message={error} onRetry={loadData} />;

  if (result) {
    const breakdown = result.breakdown ?? {
      evidenceScore: 0,
      logicScore: 0,
      culpritScore: result.isCorrect ? 100 : 0,
    };

    return (
      <ScreenContainer title="Case Closed" showBack onBack={() => navigation.navigate('Home')}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultIcon}>{result.isCorrect ? '✅' : '❌'}</Text>
          <Text style={[styles.resultTitle, { color: result.isCorrect ? colors.success : colors.error }]}>
            {result.isCorrect ? 'Case Solved!' : 'Wrong Accusation'}
          </Text>
          <Text style={styles.score}>Score: {result.score}/100</Text>
        </View>

        <Card style={styles.scoreBreakdown}>
          <Text style={styles.breakdownItem}>Evidence: {breakdown.evidenceScore}%</Text>
          <Text style={styles.breakdownItem}>Logic: {breakdown.logicScore}%</Text>
          <Text style={styles.breakdownItem}>Culprit: {breakdown.culpritScore}%</Text>
        </Card>

        <Text style={styles.sectionTitle}>Final Report</Text>
        <Card>
          <Text style={styles.report}>{result.report}</Text>
        </Card>

        <Button
          title="Back to Cases"
          onPress={() => navigation.navigate('Home')}
          style={styles.homeButton}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer title="Submit Accusation" showBack onBack={() => navigation.goBack()}>
      <Text style={styles.instruction}>Select the suspect you believe is guilty:</Text>

      <FlatList
        data={suspects}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setSelectedId(item.id)}>
            <Card style={[styles.suspectCard, selectedId === item.id && styles.selected]}>
              <Text style={styles.suspectName}>{item.name}</Text>
              <Text style={styles.suspectOcc}>{item.occupation}</Text>
            </Card>
          </TouchableOpacity>
        )}
      />

      <Input
        label="Your Reasoning (optional)"
        value={reasoning}
        onChangeText={setReasoning}
        multiline
        numberOfLines={3}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Button
        title="Submit Accusation"
        onPress={submitAccusation}
        loading={submitting}
        disabled={!selectedId}
        variant="danger"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  instruction: { ...typography.body, marginBottom: spacing.md, color: colors.textMuted },
  suspectCard: { marginBottom: spacing.sm },
  selected: { borderColor: colors.accent, borderWidth: 2 },
  suspectName: { ...typography.h3 },
  suspectOcc: { ...typography.caption, color: colors.primary },
  error: { ...typography.caption, color: colors.error, marginBottom: spacing.md, textAlign: 'center' },
  resultHeader: { alignItems: 'center', marginBottom: spacing.lg },
  resultIcon: { fontSize: 64, marginBottom: spacing.md },
  resultTitle: { ...typography.h1, marginBottom: spacing.sm },
  score: { ...typography.h2, color: colors.primary },
  scoreBreakdown: { marginBottom: spacing.lg },
  breakdownItem: { ...typography.body, marginBottom: spacing.xs },
  sectionTitle: { ...typography.h3, marginBottom: spacing.md },
  report: { ...typography.body, lineHeight: 24, color: colors.textMuted },
  homeButton: { marginTop: spacing.lg },
});
