import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../core/navigation/types';
import { useAuthStore } from '../store/authStore';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography } from '../../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { register, isLoading, error, clearError } = useAuthStore();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleRegister = async () => {
    clearError();
    const errors: Record<string, string> = {};
    if (!displayName) errors.displayName = 'Name is required';
    if (!email) errors.email = 'Email is required';
    if (!password) errors.password = 'Password must be at least 8 characters';
    else if (password.length < 8) errors.password = 'Password must be at least 8 characters';
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    try {
      await register(email.trim(), password, displayName.trim());
      navigation.getParent()?.navigate('Main' as never);
    } catch {
      // error handled in store
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Join the Force</Text>
        <Text style={styles.subtitle}>Create your detective profile</Text>

        <Input
          label="Display Name"
          value={displayName}
          onChangeText={setDisplayName}
          error={fieldErrors.displayName}
        />
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          error={fieldErrors.email}
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          isPassword
          error={fieldErrors.password}
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <Button title="Create Account" onPress={handleRegister} loading={isLoading} />

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.link}>
          <Text style={styles.linkText}>
            Already have an account? <Text style={styles.linkHighlight}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  title: { ...typography.h1, color: colors.primary, textAlign: 'center', marginBottom: spacing.xs },
  subtitle: { ...typography.caption, textAlign: 'center', marginBottom: spacing.xl },
  error: { ...typography.caption, color: colors.error, marginBottom: spacing.md, textAlign: 'center' },
  link: { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { ...typography.body, color: colors.textMuted },
  linkHighlight: { color: colors.primary, fontWeight: '600' },
});
