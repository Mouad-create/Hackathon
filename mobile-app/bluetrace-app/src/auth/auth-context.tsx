import { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { supabase } from '@/supabase';

export type UserRole = 'seller' | 'buyer';

export type AuthStatus = 'loading' | 'signedOut' | 'needsRole' | 'seller' | 'buyer' | 'error';

type AuthContextValue = {
  status: AuthStatus;
  session: Session | null;
  role: UserRole | null;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
  saveRole: (role: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function isUserRole(value: unknown): value is UserRole {
  return value === 'seller' || value === 'buyer';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [ready, setReady] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const requestId = useRef(0);
  const knownUserId = useRef<string | null>(null);
  const sessionRef = useRef<Session | null>(null);
  sessionRef.current = session;

  const loadRole = useCallback(async (userId: string) => {
    const id = ++requestId.current;
    setProfileError(null);

    const { data, error } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle();

    if (requestId.current !== id) return;

    if (error) {
      setRole(null);
      setProfileError(error.message);
      setReady(true);
      return;
    }

    knownUserId.current = userId;
    setRole(isUserRole(data?.role) ? data.role : null);
    setReady(true);
  }, []);

  const refreshProfile = useCallback(async () => {
    const userId = sessionRef.current?.user.id;
    if (!userId) return;
    await loadRole(userId);
  }, [loadRole]);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);

      if (!nextSession) {
        requestId.current += 1;
        knownUserId.current = null;
        setRole(null);
        setProfileError(null);
        setReady(true);
        return;
      }

      if (event === 'TOKEN_REFRESHED' && knownUserId.current === nextSession.user.id) {
        setReady(true);
        return;
      }

      setTimeout(() => {
        void loadRole(nextSession.user.id);
      }, 0);
    });

    return () => subscription.unsubscribe();
  }, [loadRole]);

  const saveRole = useCallback(async (nextRole: UserRole) => {
    const user = sessionRef.current?.user;
    if (!user) {
      throw new Error('Session absente.');
    }

    const { error } = await supabase.from('profiles').upsert(
      { id: user.id, role: nextRole },
      { onConflict: 'id' },
    );

    if (error) throw error;

    knownUserId.current = user.id;
    setRole(nextRole);
    setProfileError(null);
    setReady(true);
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const status: AuthStatus = !ready
    ? 'loading'
    : !session
      ? 'signedOut'
      : profileError
        ? 'error'
        : role === 'seller' || role === 'buyer'
          ? role
          : 'needsRole';

  const value = useMemo(
    () => ({
      status,
      session,
      role,
      profileError,
      refreshProfile,
      saveRole,
      signOut,
    }),
    [status, session, role, profileError, refreshProfile, saveRole, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth doit être utilisé dans AuthProvider.');
  }
  return value;
}
