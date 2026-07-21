import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CRIME_TYPES, DIFFICULTY_LEVELS } from '@detective/shared';
import type { CrimeType, DifficultyLevel } from '@detective/shared';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { caseApi } from '../services/caseApi';
import { getErrorMessage } from '../../../services/apiClient';
import { colors, spacing, typography } from '../../../theme';

type Props = NativeStackScreenProps<MainStackParamList, 'CreateCase'>;

const CRIME_ICONS: Record<string, string> = {
  Murder: '🔪',
  Kidnapping: '🚨',
  Theft: '💎',
  'Missing Person': '❓',
  'Corporate Espionage': '🏢',
  'Cyber Crime': '💻',
};

export function CreateCaseScreen({ navigation }: Props) {
  const [crimeType, setCrimeType] = useState<CrimeType>('Murder');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await caseApi.create(crimeType, difficulty);
      navigation.replace('ActiveCase', { caseId: data.data.id });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <ScreenContainer title="New Case" showBack onBack={() => navigation.goBack()}>
      <Text style={styles.sectionTitle}>Crime Type</Text>
      <View style={styles.grid}>
        {CRIME_TYPES.map((type) => (
          <TouchableOpacity key={type} onPress={() => setCrimeType(type)} style={styles.gridItem}>
            <Card style={[styles.optionCard, crimeType === type && styles.selected]}>
              <Text style={styles.optionIcon}>{CRIME_ICONS[type]}</Text>
              <Text style={styles.optionText}>{type}</Text>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Difficulty</Text>
      <View style={styles.difficultyRow}>
        {DIFFICULTY_LEVELS.map((level) => (
          <TouchableOpacity key={level} onPress={() => setDifficulty(level)} style={styles.diffItem}>
            <Card style={[styles.diffCard, difficulty === level && styles.selected]}>
              <Text style={[styles.diffText, difficulty === level && styles.diffTextSelected]}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.footer}>
        <Text style={styles.hint}>
          AI will generate suspects, witnesses, evidence, and a full timeline. This may take a moment.
        </Text>
        <Button title="Generate Case" onPress={handleCreate} loading={loading} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { ...typography.h3, marginBottom: spacing.md, marginTop: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  gridItem: { width: '48%' },
  optionCard: { alignItems: 'center', padding: spacing.md },
  selected: { borderColor: colors.primary, borderWidth: 2 },
  optionIcon: { fontSize: 28, marginBottom: spacing.xs },
  optionText: { ...typography.caption, textAlign: 'center' },
  difficultyRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  diffItem: { flex: 1 },
  diffCard: { alignItems: 'center', padding: spacing.md },
  diffText: { ...typography.body, color: colors.textMuted },
  diffTextSelected: { color: colors.primary, fontWeight: '600' },
  error: { ...typography.caption, color: colors.error, marginBottom: spacing.md, textAlign: 'center' },
  footer: { marginTop: spacing.lg },
  hint: { ...typography.caption, textAlign: 'center', marginBottom: spacing.md },
});
