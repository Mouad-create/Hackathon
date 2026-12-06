import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, useColorScheme, View } from 'react-native';

import { AuthProvider, AuthStatus, useAuth } from '@/auth/auth-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

const PRIMARY = '#208AEF';

function routeForStatus(status: AuthStatus) {
  switch (status) {
    case 'signedOut':
      return 'login';
    case 'needsRole':
      return 'role';
    case 'seller':
      return 'home-seller';
    case 'buyer':
      return 'home-buyer';
    default:
      return null;
  }
}

function RootNavigator() {
  const colorScheme = useColorScheme();
  const { status, profileError, refreshProfile, signOut } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (status !== 'loading') {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [status]);

  useEffect(() => {
    const target = routeForStatus(status);
    if (!target) return;
    if (segments[0] === target) return;
    router.replace(`/${target}` as never);
  }, [router, segments, status]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View style={styles.root}>
      <Stack screenOptions={{ headerShown: false }} />
      {status === 'loading' ? (
        <ThemedView style={styles.overlay}>
          <ActivityIndicator color={PRIMARY} />
        </ThemedView>
      ) : null}
      {status === 'error' ? (
        <ThemedView style={styles.overlay}>
          <ThemedText type="subtitle">Profil indisponible</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.errorText}>
            {profileError}
          </ThemedText>
          <Pressable accessibilityRole="button" onPress={() => void refreshProfile()} style={styles.button}>
            <ThemedText style={styles.buttonLabel}>Réessayer</ThemedText>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void signOut()} style={styles.link}>
            <ThemedText type="small" style={styles.linkLabel}>
              Se déconnecter
            </ThemedText>
          </Pressable>
        </ThemedView>
      ) : null}
      </View>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  errorText: {
    textAlign: 'center',
    maxWidth: 420,
  },
  button: {
    alignItems: 'center',
    backgroundColor: PRIMARY,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 48,
    minWidth: 160,
    paddingHorizontal: Spacing.four,
  },
  buttonLabel: {
    color: '#ffffff',
    fontWeight: 700,
  },
  link: {
    minHeight: 44,
    justifyContent: 'center',
  },
  linkLabel: {
    color: PRIMARY,
  },
});
