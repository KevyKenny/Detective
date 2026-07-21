import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProviders } from './src/core/providers/AppProviders';
import { useAuthStore } from './src/features/auth/store/authStore';

function AuthListener({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    // Re-render on auth change
  }, [isAuthenticated]);

  return <>{children}</>;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthListener>
        <AppProviders />
      </AuthListener>
    </SafeAreaProvider>
  );
}
