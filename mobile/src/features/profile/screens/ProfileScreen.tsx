import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { useAuthStore } from '../../auth/store/authStore';
import { colors, spacing, typography } from '../../../theme';

type Props = NativeStackScreenProps<MainStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <ScreenContainer title="Profile" showBack onBack={() => navigation.goBack()}>
      <Card style={styles.profileCard}>
        <Text style={styles.avatar}>🕵️</Text>
        <Text style={styles.name}>{user?.displayName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </Card>

      <Text style={styles.sectionTitle}>Statistics</Text>
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{user?.stats.casesPlayed ?? 0}</Text>
          <Text style={styles.statLabel}>Cases Played</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{user?.stats.casesSolved ?? 0}</Text>
          <Text style={styles.statLabel}>Cases Solved</Text>
        </Card>
      </View>

      {user && user.stats.casesPlayed > 0 && (
        <Card style={styles.rateCard}>
          <Text style={styles.rateLabel}>Solve Rate</Text>
          <Text style={styles.rateValue}>
            {Math.round((user.stats.casesSolved / user.stats.casesPlayed) * 100)}%
          </Text>
        </Card>
      )}

      <Button title="Sign Out" onPress={handleLogout} variant="danger" style={styles.logoutButton} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileCard: { alignItems: 'center', marginBottom: spacing.lg, padding: spacing.xl },
  avatar: { fontSize: 64, marginBottom: spacing.md },
  name: { ...typography.h2, marginBottom: spacing.xs },
  email: { ...typography.caption },
  sectionTitle: { ...typography.h3, marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  statCard: { flex: 1, alignItems: 'center', padding: spacing.lg },
  statNumber: { ...typography.h1, color: colors.primary },
  statLabel: { ...typography.caption, marginTop: spacing.xs },
  rateCard: { alignItems: 'center', padding: spacing.lg, marginBottom: spacing.lg },
  rateLabel: { ...typography.caption, marginBottom: spacing.xs },
  rateValue: { ...typography.h2, color: colors.success },
  logoutButton: { marginTop: spacing.lg },
});
