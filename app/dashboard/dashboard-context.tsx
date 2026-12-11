'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { BlueInlineLoader } from './blue-loader';

type DashboardRole = 'admin' | 'student';

interface DashboardAuthContextValue {
  user: User | null;
  role: DashboardRole;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

interface DashboardProviderProps {
  children: React.ReactNode;
}

interface DashboardProfile {
  role: DashboardRole | null;
}

const DashboardAuthContext = createContext<DashboardAuthContextValue>({
  user: null,
  role: 'student',
  isAdmin: false,
  loading: true,
  signOut: async () => {},
});

export function DashboardProvider({ children }: DashboardProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<DashboardRole>('student');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    const redirectToLogin = (): void => {
      if (typeof document !== 'undefined') {
        document.cookie = 'alkh_auth=; path=/; max-age=0; SameSite=Lax';
      }
      if (!active) return;
      setUser(null);
      setRole('student');
      setLoading(false);
      const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${nextParam}`);
    };

    const syncUserAndRole = async (nextUser: User | null): Promise<void> => {
      if (!active) return;

      if (!nextUser || !nextUser.email_confirmed_at) {
        redirectToLogin();
        return;
      }

      if (typeof document !== 'undefined') {
        document.cookie = 'alkh_auth=1; path=/; max-age=604800; SameSite=Lax';
      }

      let resolvedRole: DashboardRole = 'student';
      if (supabase) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', nextUser.id)
          .maybeSingle();

        if (profile?.role === 'admin') {
          resolvedRole = 'admin';
        }
      }

      if (!active) return;
      setUser(nextUser);
      setRole(resolvedRole);
      setLoading(false);
    };

    if (!supabase) {
      redirectToLogin();
      return () => {
        active = false;
      };
    }

    void supabase.auth.getUser().then(({
      data,
      error,
    }: Awaited<ReturnType<typeof supabase.auth.getUser>>) => {
      if (!active) return;
      if (error || !data.user) {
        redirectToLogin();
        return;
      }
      void syncUserAndRole(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (!active) return;
      if (!session?.user) {
        redirectToLogin();
        return;
      }
      void syncUserAndRole(session.user);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, router, pathname]);

  const signOut = async (): Promise<void> => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    if (typeof document !== 'undefined') {
      document.cookie = 'alkh_auth=; path=/; max-age=0; SameSite=Lax';
    }
    setUser(null);
    setRole('student');
    router.replace('/login');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#fafbfc] flex items-center justify-center p-6">
        <BlueInlineLoader label="Verifying session..." />
      </div>
    );
  }

  return (
    <DashboardAuthContext.Provider
      value={{
        user,
        role,
        isAdmin: role === 'admin',
        loading,
        signOut,
      }}
    >
      {children}
    </DashboardAuthContext.Provider>
  );
}

export function useDashboardAuth(): DashboardAuthContextValue {
  return useContext(DashboardAuthContext);
}