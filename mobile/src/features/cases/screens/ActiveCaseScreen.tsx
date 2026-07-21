import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Card } from '../../../components/ui/Card';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { ErrorState } from '../../../components/ui/ErrorState';
import { caseApi } from '../services/caseApi';
import { getErrorMessage } from '../../../services/apiClient';
import { colors, spacing, typography } from '../../../theme';
import type { CaseSummary } from '@detective/shared';

type Props = NativeStackScreenProps<MainStackParamList, 'ActiveCase'>;

const MENU_ITEMS = [
  { label: 'Evidence', icon: '🔬', screen: 'Evidence' as const },
  { label: 'Suspects', icon: '🕵️', screen: 'Suspects' as const },
  { label: 'Witnesses', icon: '👁️', screen: 'Witnesses' as const },
  { label: 'Notebook', icon: '📓', screen: 'Notebook' as const },
  { label: 'Accuse', icon: '⚖️', screen: 'CaseSummary' as const },
];

export function ActiveCaseScreen({ navigation, route }: Props) {
  const { caseId } = route.params;
  const [caseData, setCaseData] = useState<CaseSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCase = useCallback(async () => {
    try {
      setError(null);
      const { data } = await caseApi.get(caseId);
      setCaseData(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadCase();
  }, [loadCase]);

  if (loading) return <LoadingSpinner />;
  if (error || !caseData) return <ErrorState message={error || 'Case not found'} onRetry={loadCase} />;

  return (
    <ScreenContainer title={caseData.title} showBack onBack={() => navigation.navigate('Home')}>
      <Card style={styles.headerCard}>
        <Text style={styles.crimeType}>{caseData.crimeType}</Text>
        <Text style={styles.victim}>Victim: {caseData.victim.name}</Text>
        <Text style={styles.victimDesc}>{caseData.victim.description}</Text>
      </Card>

      <Text style={styles.sectionTitle}>Investigation</Text>
      <View style={styles.menuGrid}>
        {MENU_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={styles.menuItem}
            onPress={() => navigation.navigate(item.screen, { caseId })}
          >
            <Card style={styles.menuCard}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={styles.menuLabel}>{item.label}</Text>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Timeline</Text>
      {caseData.timeline.filter((t) => t.isPublic).map((event, i) => (
        <Card key={i} style={styles.timelineCard}>
          <Text style={styles.timelineTime}>{event.time}</Text>
          <Text style={styles.timelineEvent}>{event.event}</Text>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerCard: { marginBottom: spacing.lg },
  crimeType: { ...typography.caption, color: colors.primary, marginBottom: spacing.xs },
  victim: { ...typography.h3, marginBottom: spacing.xs },
  victimDesc: { ...typography.body, color: colors.textMuted },
  sectionTitle: { ...typography.h3, marginBottom: spacing.md, marginTop: spacing.sm },
  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  menuItem: { width: '30%', flexGrow: 1 },
  menuCard: { alignItems: 'center', padding: spacing.md },
  menuIcon: { fontSize: 28, marginBottom: spacing.xs },
  menuLabel: { ...typography.caption, textAlign: 'center' },
  timelineCard: { marginBottom: spacing.sm },
  timelineTime: { ...typography.caption, color: colors.primary, marginBottom: spacing.xs },
  timelineEvent: { ...typography.body },
});
