import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Card } from '../../../components/ui/Card';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { ErrorState } from '../../../components/ui/ErrorState';
import { EmptyState } from '../../../components/ui/EmptyState';
import { apiClient, getErrorMessage } from '../../../services/apiClient';
import { colors, spacing, typography } from '../../../theme';
import type { EvidenceItem } from '@detective/shared';

type Props = NativeStackScreenProps<MainStackParamList, 'Evidence'>;

const SIGNIFICANCE_COLORS: Record<string, string> = {
  low: colors.textMuted,
  medium: colors.warning,
  high: colors.primary,
  critical: colors.error,
};

export function EvidenceScreen({ navigation, route }: Props) {
  const { caseId } = route.params;
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvidence = useCallback(async () => {
    try {
      setError(null);
      const { data } = await apiClient.get(`/cases/${caseId}/evidence`);
      setEvidence(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadEvidence();
  }, [loadEvidence]);

  const markDiscovered = async (evidenceId: string) => {
    try {
      await apiClient.patch(`/cases/${caseId}/evidence/${evidenceId}`);
      loadEvidence();
    } catch {
      // silent
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={loadEvidence} />;

  return (
    <ScreenContainer title="Evidence" showBack onBack={() => navigation.goBack()}>
      {evidence.length === 0 ? (
        <EmptyState title="No evidence found" />
      ) : (
        <FlatList
          data={evidence}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => !item.discovered && markDiscovered(item.id)}
              disabled={item.discovered}
            >
              <Card style={[styles.card, !item.discovered && styles.undiscovered]}>
                <View style={styles.header}>
                  <Text style={styles.title}>{item.title}</Text>
                  <View style={[styles.badge, { backgroundColor: SIGNIFICANCE_COLORS[item.significance] + '33' }]}>
                    <Text style={[styles.badgeText, { color: SIGNIFICANCE_COLORS[item.significance] }]}>
                      {item.significance}
                    </Text>
                  </View>
                </View>
                <Text style={styles.type}>{item.type} · {item.location}</Text>
                {item.discovered ? (
                  <Text style={styles.description}>{item.description}</Text>
                ) : (
                  <Text style={styles.locked}>Tap to examine evidence</Text>
                )}
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm },
  undiscovered: { opacity: 0.7, borderStyle: 'dashed' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { ...typography.h3, flex: 1 },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: 4 },
  badgeText: { ...typography.caption, fontWeight: '600', textTransform: 'capitalize' },
  type: { ...typography.caption, marginTop: spacing.xs, marginBottom: spacing.sm },
  description: { ...typography.body, color: colors.textMuted },
  locked: { ...typography.caption, color: colors.primary, fontStyle: 'italic' },
});
