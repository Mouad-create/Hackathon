import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/supabase';

const PRIMARY = '#208AEF';

function messageFromAuthError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes('invalid login credentials')) {
    return 'E-mail ou mot de passe incorrect.';
  }
  if (normalized.includes('already registered') || normalized.includes('already been registered')) {
    return 'Un compte existe déjà avec cet e-mail.';
  }
  if (normalized.includes('email not confirmed')) {
    return 'Confirmez votre e-mail avant de vous connecter.';
  }
  if (normalized.includes('password')) {
    return 'Le mot de passe doit contenir au moins 6 caractères.';
  }
  return message;
}

export default function LoginScreen() {
  const theme = useTheme();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const isSignup = mode === 'signup';

  async function onSubmit() {
    const trimmedEmail = email.trim();
    setError(null);
    setInfo(null);

    if (!trimmedEmail || !password) {
      setError('Renseignez l’e-mail et le mot de passe.');
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (isSignup && password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
        });
        if (signUpError) {
          setError(messageFromAuthError(signUpError.message));
          return;
        }
        if (!data.session) {
          setInfo('Compte créé. Confirmez votre e-mail, puis connectez-vous.');
          setMode('login');
          setPassword('');
          setConfirmPassword('');
        }
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      if (signInError) {
        setError(messageFromAuthError(signInError.message));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.formWrap}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.brand}>
            <View style={styles.mark} />
            <ThemedText type="subtitle">BlueTrace</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.lead}>
              {isSignup ? 'Créez votre compte' : 'Connectez-vous pour continuer'}
            </ThemedText>
          </View>

          <View style={styles.fields}>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              keyboardType="email-address"
              placeholder="E-mail"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
              textContentType="emailAddress"
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoComplete={isSignup ? 'new-password' : 'password'}
              placeholder="Mot de passe"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry
              style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
              textContentType={isSignup ? 'newPassword' : 'password'}
            />
            {isSignup ? (
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                placeholder="Confirmer le mot de passe"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry
                style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
                textContentType="newPassword"
              />
            ) : null}
          </View>

          {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}
          {info ? <ThemedText style={styles.info}>{info}</ThemedText> : null}

          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            onPress={() => void onSubmit()}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed, submitting && styles.disabled]}>
            {submitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <ThemedText style={styles.primaryLabel}>{isSignup ? 'Créer le compte' : 'Se connecter'}</ThemedText>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode(isSignup ? 'login' : 'signup');
              setError(null);
              setInfo(null);
              setConfirmPassword('');
            }}
            style={styles.switchButton}>
            <ThemedText type="small" themeColor="textSecondary">
              {isSignup ? 'Déjà un compte ? ' : 'Pas encore de compte ? '}
              <ThemedText type="smallBold" style={styles.switchAction}>
                {isSignup ? 'Se connecter' : 'S’inscrire'}
              </ThemedText>
            </ThemedText>
          </Pressable>
        </KeyboardAvoidingView>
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
  formWrap: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  brand: {
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  mark: {
    width: 36,
    height: 6,
    borderRadius: 3,
    backgroundColor: PRIMARY,
  },
  lead: {
    fontSize: 16,
    lineHeight: 22,
  },
  fields: {
    gap: Spacing.two,
  },
  input: {
    borderRadius: 12,
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: Spacing.three,
  },
  error: {
    color: '#D92D20',
    fontSize: 14,
    lineHeight: 20,
  },
  info: {
    color: '#067647',
    fontSize: 14,
    lineHeight: 20,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: PRIMARY,
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 52,
    marginTop: Spacing.one,
  },
  primaryLabel: {
    color: '#ffffff',
    fontWeight: 700,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.7,
  },
  switchButton: {
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  switchAction: {
    color: PRIMARY,
  },
});
