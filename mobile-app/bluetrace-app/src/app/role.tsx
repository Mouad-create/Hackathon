import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { UserRole, useAuth } from '@/auth/auth-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const PRIMARY = '#208AEF';

const ROLES: { value: UserRole; title: string; description: string }[] = [
  {
    value: 'seller',
    title: 'Seller',
    description: 'Espace vendeur',
  },
  {
    value: 'buyer',
    title: 'Buyer',
    description: 'Espace acheteur',
  },
];

export default function RoleScreen() {
  const theme = useTheme();
  const { saveRole, signOut } = useAuth();
  const [pending, setPending] = useState<UserRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onChoose(role: UserRole) {
    setError(null);
    setPending(role);
    try {
      await saveRole(role);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Impossible d’enregistrer le profil.');
      setPending(null);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.mark} />
          <ThemedText type="subtitle">Choisissez votre rôle</ThemedText>
          <ThemedText themeColor="textSecondary">
            Votre compte n’a pas encore de rôle. Ce choix est enregistré dans votre profil.
          </ThemedText>

          <View style={styles.choices}>
            {ROLES.map((role) => {
              const busy = pending === role.value;
              return (
                <Pressable
                  accessibilityRole="button"
                  disabled={pending !== null}
                  key={role.value}
                  onPress={() => void onChoose(role.value)}
                  style={({ pressed }) => [
                    styles.choice,
                    { backgroundColor: theme.backgroundElement },
                    pressed && styles.pressed,
                    pending !== null && !busy && styles.disabled,
                  ]}>
                  <View style={styles.choiceText}>
                    <ThemedText type="smallBold" style={styles.choiceTitle}>
                      {role.title}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {role.description}
                    </ThemedText>
                  </View>
                  {busy ? <ActivityIndicator color={PRIMARY} /> : null}
                </Pressable>
              );
            })}
          </View>

          {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}

          <Pressable
            accessibilityRole="button"
            disabled={pending !== null}
            onPress={() => void signOut()}
            style={styles.signOut}>
            <ThemedText type="small" style={styles.signOutLabel}>
              Se déconnecter
            </ThemedText>
          </Pressable>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  content: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  mark: {
    width: 36,
    height: 6,
    borderRadius: 3,
    backgroundColor: PRIMARY,
  },
  choices: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  choice: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 84,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  choiceText: {
    gap: Spacing.one,
  },
  choiceTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
  error: {
    color: '#D92D20',
    fontSize: 14,
    lineHeight: 20,
  },
  signOut: {
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  signOutLabel: {
    color: PRIMARY,
  },
});
