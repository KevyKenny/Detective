import React, { useCallback, useEffect, useState } from 'react';
import { Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Card } from '../../../components/ui/Card';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { ErrorState } from '../../../components/ui/ErrorState';
import { EmptyState } from '../../../components/ui/EmptyState';
import { apiClient, getErrorMessage } from '../../../services/apiClient';
import { colors, spacing, typography } from '../../../theme';
import type { SuspectProfile } from '@detective/shared';

type Props = NativeStackScreenProps<MainStackParamList, 'Suspects'>;

export function SuspectsScreen({ navigation, route }: Props) {
  const { caseId } = route.params;
  const [suspects, setSuspects] = useState<SuspectProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSuspects = useCallback(async () => {
    try {
      setError(null);
      const { data } = await apiClient.get(`/cases/${caseId}/suspects`);
      setSuspects(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadSuspects();
  }, [loadSuspects]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={loadSuspects} />;

  return (
    <ScreenContainer title="Suspects" showBack onBack={() => navigation.goBack()}>
      {suspects.length === 0 ? (
        <EmptyState title="No suspects" />
      ) : (
        <FlatList
          data={suspects}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Interrogation', {
                  caseId,
                  npcId: item.id,
                  npcType: 'suspect',
                  npcName: item.name,
                })
              }
            >
              <Card style={styles.card}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.occupation}>{item.occupation}</Text>
                <Text style={styles.background} numberOfLines={2}>{item.background}</Text>
                <Text style={styles.interrogate}>Tap to interrogate →</Text>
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
  name: { ...typography.h3 },
  occupation: { ...typography.caption, color: colors.primary, marginBottom: spacing.xs },
  background: { ...typography.body, color: colors.textMuted, marginBottom: spacing.sm },
  interrogate: { ...typography.caption, color: colors.primary },
});
