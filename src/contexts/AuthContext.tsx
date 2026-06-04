import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User as SupabaseAuthUser } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabaseClient';
import type { ThemeMode, User as UserProfile } from '@/types';

export function applyThemeMode(theme: ThemeMode) {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  root.classList.remove('dark');

  const shouldUseDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (shouldUseDark) {
    root.classList.add('dark');
  }

  localStorage.setItem('ds-study-theme', theme);
}

interface AuthContextValue {
  session: Session | null;
  authUser: SupabaseAuthUser | null;
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<Pick<UserProfile, 'full_name' | 'avatar_url' | 'theme' | 'notifications_enabled'>>) => Promise<string | null>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function ensureProfile(authUser: SupabaseAuthUser) {
  const fallbackName =
    (authUser.user_metadata?.full_name as string | undefined) || authUser.email?.split('@')[0] || 'Usuário';

  const { error } = await supabase.from('users').upsert(
    {
      id: authUser.id,
      email: authUser.email,
      full_name: fallbackName,
    },
    { onConflict: 'id' },
  );

  if (error) {
    throw error;
  }

  await supabase.rpc('seed_initial_data');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authUser, setAuthUser] = useState<SupabaseAuthUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (currentAuthUser: SupabaseAuthUser | null) => {
    if (!currentAuthUser) {
      setUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      await ensureProfile(currentAuthUser);

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', currentAuthUser.id)
        .single();

      if (error) throw error;

      setUser(data as UserProfile);
      applyThemeMode((data as UserProfile).theme ?? 'system');
    } catch (error) {
      console.error('[Auth] Falha ao carregar perfil:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedTheme = (localStorage.getItem('ds-study-theme') as ThemeMode | null) ?? 'system';
    applyThemeMode(savedTheme);

    const bootstrap = async () => {
      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();

      setSession(currentSession);
      setAuthUser(currentSession?.user ?? null);
      await loadProfile(currentSession?.user ?? null);
    };

    void bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthUser(nextSession?.user ?? null);
      void loadProfile(nextSession?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const login = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error?.message ?? null;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    return error?.message ?? null;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAuthUser(null);
    setSession(null);
  }, []);

  const updateProfile = useCallback(
    async (data: Partial<Pick<UserProfile, 'full_name' | 'avatar_url' | 'theme' | 'notifications_enabled'>>) => {
      if (!authUser) return 'Usuário não autenticado.';

      const { error } = await supabase.from('users').update(data).eq('id', authUser.id);

      if (error) {
        return error.message;
      }

      if (data.theme) {
        applyThemeMode(data.theme);
      }

      await loadProfile(authUser);
      return null;
    },
    [authUser, loadProfile],
  );

  const refreshUser = useCallback(async () => {
    await loadProfile(authUser);
  }, [authUser, loadProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      authUser,
      user,
      loading,
      login,
      register,
      logout,
      updateProfile,
      refreshUser,
    }),
    [authUser, loading, login, logout, refreshUser, register, session, updateProfile, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
