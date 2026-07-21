import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { ErrorState } from '../../../components/ui/ErrorState';
import { apiClient, getErrorMessage } from '../../../services/apiClient';
import { colors, spacing, typography } from '../../../theme';
import type { NotebookData } from '@detective/shared';

type Props = NativeStackScreenProps<MainStackParamList, 'Notebook'>;

export function DetectiveNotebookScreen({ navigation, route }: Props) {
  const { caseId } = route.params;
  const [notebook, setNotebook] = useState<NotebookData | null>(null);
  const [playerNotes, setPlayerNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotebook = useCallback(async () => {
    try {
      setError(null);
      const { data } = await apiClient.get(`/cases/${caseId}/notebook`);
      setNotebook(data.data);
      setPlayerNotes(data.data.playerNotes || '');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadNotebook();
  }, [loadNotebook]);

  const saveNotes = async () => {
    setSaving(true);
    try {
      await apiClient.patch(`/cases/${caseId}/notebook`, { playerNotes });
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  };

  const refreshNotebook = async () => {
    setRefreshing(true);
    try {
      const { data } = await apiClient.post(`/cases/${caseId}/notebook/refresh`);
      setNotebook(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error || !notebook) return <ErrorState message={error || 'Notebook not found'} onRetry={loadNotebook} />;

  return (
    <ScreenContainer title="Detective Notebook" showBack onBack={() => navigation.goBack()}>
      <Button
        title="Refresh AI Analysis"
        onPress={refreshNotebook}
        loading={refreshing}
        variant="secondary"
        style={styles.refreshButton}
      />

      {notebook.keyClues.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Key Clues</Text>
          {notebook.keyClues.map((clue, i) => (
            <Card key={i} style={styles.item}>
              <Text style={styles.itemText}>• {clue}</Text>
            </Card>
          ))}
        </>
      )}

      {notebook.contradictions.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Contradictions</Text>
          {notebook.contradictions.map((c, i) => (
            <Card key={i} style={[styles.item, styles.contradiction]}>
              <Text style={styles.itemText}>⚠ {c.description}</Text>
            </Card>
          ))}
        </>
      )}

      {notebook.suspectSummaries.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Suspect Summaries</Text>
          {notebook.suspectSummaries.map((s, i) => (
            <Card key={i} style={styles.item}>
              <Text style={styles.itemText}>{s.summary}</Text>
            </Card>
          ))}
        </>
      )}

      {notebook.timelineNotes.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Timeline Notes</Text>
          {notebook.timelineNotes.map((note, i) => (
            <Card key={i} style={styles.item}>
              <Text style={styles.itemText}>{note}</Text>
            </Card>
          ))}
        </>
      )}

      <Text style={styles.sectionTitle}>Your Notes</Text>
      <TextInput
        style={styles.notesInput}
        value={playerNotes}
        onChangeText={setPlayerNotes}
        placeholder="Write your observations..."
        placeholderTextColor={colors.textMuted}
        multiline
        numberOfLines={6}
      />
      <Button title="Save Notes" onPress={saveNotes} loading={saving} variant="secondary" />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  refreshButton: { marginBottom: spacing.lg },
  sectionTitle: { ...typography.h3, marginBottom: spacing.sm, marginTop: spacing.md },
  item: { marginBottom: spacing.sm },
  itemText: { ...typography.body, color: colors.textMuted },
  contradiction: { borderColor: colors.warning },
  notesInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    color: colors.text,
    minHeight: 120,
    textAlignVertical: 'top',
    fontSize: 16,
    marginBottom: spacing.md,
  },
});
