import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../../core/navigation/types';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { apiClient, getErrorMessage } from '../../../services/apiClient';
import { colors, spacing, typography } from '../../../theme';
import type { ConversationMessage } from '@detective/shared';

type Props = NativeStackScreenProps<MainStackParamList, 'Interrogation'>;

export function InterrogationScreen({ navigation, route }: Props) {
  const { caseId, npcId, npcType, npcName } = route.params;
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);

  const loadConversation = useCallback(async () => {
    try {
      await apiClient.post(`/cases/${caseId}/interrogations/${npcId}/start?npcType=${npcType}`);
      const { data } = await apiClient.get(`/cases/${caseId}/interrogations/${npcId}/history`);
      setMessages(data.data.messages || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [caseId, npcId, npcType]);

  useEffect(() => {
    loadConversation();
  }, [loadConversation]);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    const message = input.trim();
    setInput('');
    setSending(true);
    setError(null);

    setMessages((prev) => [
      ...prev,
      { role: 'player', content: message, timestamp: new Date().toISOString() },
    ]);

    try {
      const { data } = await apiClient.post(
        `/cases/${caseId}/interrogations/${npcId}/messages?npcType=${npcType}`,
        { message },
      );
      setMessages(data.data.messages || []);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <ScreenContainer
      title={`Interrogate: ${npcName}`}
      showBack
      onBack={() => navigation.goBack()}
      scroll={false}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={100}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(_, i) => i.toString()}
          style={styles.messages}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.role === 'player' ? styles.playerBubble : styles.npcBubble,
                item.role === 'system' && styles.systemBubble,
              ]}
            >
              <Text style={styles.bubbleText}>{item.content}</Text>
            </View>
          )}
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask a question..."
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={1000}
          />
          <Button title="Send" onPress={sendMessage} loading={sending} style={styles.sendButton} />
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  messages: { flex: 1 },
  messagesContent: { paddingBottom: spacing.md },
  bubble: {
    maxWidth: '80%',
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  playerBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary + '33',
    borderColor: colors.primary,
    borderWidth: 1,
  },
  npcBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderWidth: 1,
  },
  systemBubble: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    maxWidth: '90%',
  },
  bubbleText: { ...typography.body },
  error: { ...typography.caption, color: colors.error, marginBottom: spacing.sm },
  inputRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end', paddingTop: spacing.sm },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.sm,
    color: colors.text,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: { paddingHorizontal: spacing.md, minWidth: 80 },
});
