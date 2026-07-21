import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { ErrorState } from '../../../components/ui/ErrorState';
import { EmptyState } from '../../../components/ui/EmptyState';
import { caseApi } from '../../cases/services/caseApi';
import { useAuthStore } from '../../auth/store/authStore';
import { getErrorMessage } from '../../../services/apiClient';
import { colors, spacing, typography } from '../../../theme';
import type { CaseSummary } from '@detective/shared';

type Props = NativeStackScreenProps<MainStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const user = useAuthStore((s) => s.user);
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCases = useCallback(async () => {
    try {
      setError(null);
      const { data } = await caseApi.list();
      setCases(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadCases);
    return unsubscribe;
  }, [navigation, loadCases]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={loadCases} />;

  const statusColor = (status: string) => {
    if (status === 'solved') return colors.success;
    if (status === 'failed') return colors.error;
    return colors.warning;
  };

  return (
    <ScreenContainer
      title="Detective Master"
      rightAction={
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.profileIcon}>👤</Text>
        </TouchableOpacity>
      }
    >
      <View style={styles.stats}>
        <Text style={styles.greeting}>Welcome, {user?.displayName}</Text>
        <Text style={styles.statsText}>
          {user?.stats.casesSolved ?? 0} solved · {user?.stats.casesPlayed ?? 0} played
        </Text>
      </View>

      <Button
        title="+ New Case"
        onPress={() => navigation.navigate('CreateCase')}
        style={styles.newCaseButton}
      />

      {cases.length === 0 ? (
        <EmptyState
          title="No cases yet"
          description="Create your first AI-generated mystery to begin investigating."
        />
      ) : (
        <FlatList
          data={cases}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadCases(); }} tintColor={colors.primary} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                item.status === 'active'
                  ? navigation.navigate('ActiveCase', { caseId: item.id })
                  : navigation.navigate('CaseSummary', { caseId: item.id })
              }
            >
              <Card style={styles.caseCard}>
                <View style={styles.caseHeader}>
                  <Text style={styles.caseTitle}>{item.title}</Text>
                  <View style={[styles.badge, { backgroundColor: statusColor(item.status) + '33' }]}>
                    <Text style={[styles.badgeText, { color: statusColor(item.status) }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.caseMeta}>
                  {item.crimeType} · {item.difficulty}
                </Text>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileIcon: { fontSize: 24 },
  stats: { marginBottom: spacing.lg },
  greeting: { ...typography.h2, marginBottom: spacing.xs },
  statsText: { ...typography.caption },
  newCaseButton: { marginBottom: spacing.lg },
  caseCard: { marginBottom: spacing.sm },
  caseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  caseTitle: { ...typography.h3, flex: 1, marginRight: spacing.sm },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: 4 },
  badgeText: { ...typography.caption, fontWeight: '600', textTransform: 'capitalize' },
  caseMeta: { ...typography.caption, marginTop: spacing.xs },
});
