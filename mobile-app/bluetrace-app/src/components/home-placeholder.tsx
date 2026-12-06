import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

const PRIMARY = '#208AEF';

export function HomePlaceholder({ title, subtitle }: { title: string; subtitle: string }) {
  const { session, signOut } = useAuth();

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.mark} />
          <ThemedText type="subtitle">{title}</ThemedText>
          <ThemedText themeColor="textSecondary">{subtitle}</ThemedText>
          {session?.user.email ? (
            <ThemedText type="small" themeColor="textSecondary">
              {session.user.email}
            </ThemedText>
          ) : null}
          <Pressable accessibilityRole="button" onPress={() => void signOut()} style={styles.signOut}>
            <ThemedText type="smallBold" style={styles.signOutLabel}>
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
  signOut: {
    alignSelf: 'flex-start',
    marginTop: Spacing.two,
    minHeight: 44,
    justifyContent: 'center',
  },
  signOutLabel: {
    color: PRIMARY,
  },
});
