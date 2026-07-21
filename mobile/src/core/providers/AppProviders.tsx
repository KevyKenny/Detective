import React, { useEffect, useRef } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from '../navigation/RootNavigator';
import { RootStackParamList } from '../navigation/types';
import { useAuthStore } from '../../features/auth/store/authStore';
import { colors } from '../../theme';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function AppProviders() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const wasAuthenticated = useRef(isAuthenticated);

  useEffect(() => {
    if (isLoading || !navigationRef.isReady()) return;

    if (wasAuthenticated.current && !isAuthenticated) {
      navigationRef.reset({
        index: 0,
        routes: [{ name: 'Auth' }],
      });
    }

    wasAuthenticated.current = isAuthenticated;
  }, [isAuthenticated, isLoading]);

  return (
    <>
      <StatusBar style="light" backgroundColor={colors.background} />
      <NavigationContainer ref={navigationRef}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}