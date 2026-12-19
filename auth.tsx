import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthState {
  session: Session | null;
  isAdmin: boolean | null; // null = still checking
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loaded, setLoaded] = useState(false);

  const checkAdmin = async (currentSession: Session | null) => {
    if (!currentSession) {
      setIsAdmin(false);
      return;
    }
    const { data, error } = await supabase.rpc('is_admin');
    setIsAdmin(error ? false : data === true);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      checkAdmin(data.session).finally(() => setLoaded(true));
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      (async () => {
        setIsAdmin(null);
        await checkAdmin(newSession);
      })();
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<string | null> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return translateAuthError(error.message);
    return null;
  };

  const signUp = async (email: string, password: string): Promise<string | null> => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return translateAuthError(error.message);
    // Email confirmation is off: a session is returned immediately.
    if (data.session) {
      const { error: claimError } = await supabase.rpc('claim_admin_role');
      if (claimError) {
        await supabase.auth.signOut();
        return 'Не вдалося призначити права адміністратора. Спробуйте пізніше.';
      }
      return null;
    }
    return 'Обліковий запис створено, але вхід не виконано. Спробуйте увійти.';
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, isAdmin, signIn, signUp, signOut }}>
      {loaded ? children : null}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

function translateAuthError(message: string): string {
  if (message.includes('Invalid login credentials')) return 'Невірний email або пароль.';
  if (message.includes('already registered')) return 'Користувач з таким email вже існує. Увійдіть замість реєстрації.';
  if (message.includes('Password')) return 'Пароль занадто короткий — щонайменше 6 символів.';
  if (message.includes('Email') || message.includes('email')) return 'Вкажіть коректний email.';
  return 'Сталася помилка. Спробуйте ще раз.';
}
