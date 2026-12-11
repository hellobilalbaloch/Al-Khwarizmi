'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderOpen,
  GraduationCap,
  LayoutGrid,
  LogOut,
  Menu,
  PlayCircle,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { DashboardProvider } from './dashboard-context';
import { BlueInlineLoader, BlueTopLoader } from './blue-loader';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
}

interface SidebarNavOptions {
  mobile?: boolean;
}

type BrowserSupabaseClient = ReturnType<typeof getSupabaseBrowserClient>;

const PRIMARY_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Overview', icon: LayoutGrid, exact: true },
];

const CURRICULUM_NAV: NavItem[] = [
  { href: '/dashboard/lectures', label: 'Lectures', icon: PlayCircle },
  { href: '/dashboard/articles', label: 'Articles', icon: FileText },
  {
    href: '/dashboard/resources',
    label: 'Educational Resources',
    icon: FolderOpen,
  },
  {
    href: '/dashboard/competitions',
    label: 'Mathematics Competitions',
    icon: Trophy,
  },
  {
    href: '/dashboard/short-courses',
    label: 'Short Courses',
    icon: GraduationCap,
  },
];

function clearClientAuthStorage(): void {
  if (typeof window === 'undefined') return;

  for (const storage of [window.localStorage, window.sessionStorage]) {
    try {
      const keys: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (
          key &&
          (key.includes('supabase') ||
            key.includes('auth-token') ||
            key.startsWith('sb-'))
        ) {
          keys.push(key);
        }
      }
      keys.forEach((k) => storage.removeItem(k));
    } catch {
      // Ignore storage access errors
    }
  }

  try {
    document.cookie.split(';').forEach((cookie) => {
      const eqPos = cookie.indexOf('=');
      const name = (eqPos > -1 ? cookie.slice(0, eqPos) : cookie).trim();
      if (
        name.startsWith('sb-') ||
        name.includes('supabase') ||
        name.includes('auth') ||
        name === 'alkh_auth'
      ) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
      }
    });
  } catch {
    // Ignore cookie errors
  }
}

function DashboardLayoutInner({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase: BrowserSupabaseClient = useMemo(
    () => getSupabaseBrowserClient(),
    []
  );

  const [user, setUser] = useState<User | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);
  const [signingOut, setSigningOut] = useState<boolean>(false);
  const [roleError, setRoleError] = useState<string>('');
  const [navigating, setNavigating] = useState<boolean>(false);

  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  const redirectToLogin = useCallback(() => {
    clearClientAuthStorage();
    setUser(null);
    setUserEmail('');
    setIsAdmin(false);
    setRoleError('');
    setLoadingUser(false);
    const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
    router.replace(`/login${nextParam}`);
  }, [pathname, router]);

  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      setNavigating(true);
    }, 0);
    const endTimer = window.setTimeout(() => {
      setNavigating(false);
    }, 320);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      const timer = window.setTimeout(() => {
        redirectToLogin();
      }, 0);
      return () => window.clearTimeout(timer);
    }

    let active = true;

    async function resolveRole(currentUser: User): Promise<boolean> {
      if (!client) return false;

      const metaRole =
        currentUser.app_metadata?.role || currentUser.user_metadata?.role;
      if (metaRole === 'admin') {
        if (active) {
          setIsAdmin(true);
          setRoleError('');
        }
        return true;
      }

      try {
        const { data, error } = await client
          .from('profiles')
          .select('role')
          .eq('id', currentUser.id)
          .maybeSingle();

        if (error) {
          console.error('Error reading profile role:', {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint,
          });
          if (active) {
            setRoleError(error.message || 'Could not verify profile role');
            setIsAdmin(false);
          }
          return false;
        }

        const adminFlag = data?.role === 'admin';
        if (active) {
          setRoleError('');
          setIsAdmin(adminFlag);
        }
        return adminFlag;
      } catch (err: unknown) {
        console.error('Profile role check exception:', err);
        if (active) {
          setRoleError('Unexpected error checking role');
          setIsAdmin(false);
        }
        return false;
      }
    }

    async function applyAuthenticatedUser(nextUser: User | null): Promise<void> {
      if (!active) return;

      if (!nextUser || !nextUser.email_confirmed_at) {
        redirectToLogin();
        return;
      }

      if (typeof document !== 'undefined') {
        document.cookie = 'alkh_auth=1; path=/; max-age=604800; SameSite=Lax';
      }

      setUser(nextUser);
      setUserEmail((nextUser.email || '').trim());
      await resolveRole(nextUser);

      if (active) {
        setLoadingUser(false);
      }
    }

    async function syncSession(): Promise<void> {
      if (!client) return;
      try {
        const { data, error } = await client.auth.getUser();
        if (!active) return;

        if (error || !data?.user) {
          redirectToLogin();
          return;
        }

        await applyAuthenticatedUser(data.user);
      } catch (err: unknown) {
        console.error('Session sync failed:', err);
        if (active) {
          redirectToLogin();
        }
      }
    }

    void syncSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange(
      async (_event: AuthChangeEvent, session: Session | null) => {
        if (!active) return;
        const nextUser: User | null = session?.user ?? null;
        if (!nextUser) {
          redirectToLogin();
          return;
        }
        await applyAuthenticatedUser(nextUser);
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, redirectToLogin]);

  async function handleSignOut(): Promise<void> {
    if (signingOut) return;
    setSigningOut(true);

    try {
      if (supabase) {
        await supabase.auth.signOut({ scope: 'global' });
      }
    } catch (err: unknown) {
      console.error('Sign out failed:', err);
    } finally {
      clearClientAuthStorage();
      setUser(null);
      setUserEmail('');
      setIsAdmin(false);
      window.location.replace('/login');
    }
  }

  const displayName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    userEmail ||
    'Account';
  const initial = displayName ? displayName.charAt(0).toUpperCase() : 'A';
  const roleLabel = loadingUser ? '...' : isAdmin ? 'Admin' : 'Student';

  if (loadingUser || !user) {
    return (
      <div className="min-h-screen bg-[#fafbfc] flex items-center justify-center p-6">
        <BlueTopLoader active={true} />
        <BlueInlineLoader label="Verifying session..." />
      </div>
    );
  }

  function isLinkActive(item: NavItem): boolean {
    if (!pathname) return false;
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  function renderSidebarNav({ mobile = false }: SidebarNavOptions = {}) {
    const showLabels = !collapsed || mobile;

    return (
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => mobile && setMobileOpen(false)}
                title={!showLabels ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] transition ${
                  active
                    ? 'bg-[#eff6ff] text-[#1d63ed] font-semibold'
                    : 'text-slate-600 font-medium hover:bg-slate-100/80 hover:text-[#0f172a]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-[#1d63ed]' : 'text-slate-400'
                  }`}
                />
                {showLabels && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>

        <div className="space-y-1">
          {showLabels && (
            <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Curriculum
            </div>
          )}
          {CURRICULUM_NAV.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => mobile && setMobileOpen(false)}
                title={!showLabels ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] transition ${
                  active
                    ? 'bg-[#eff6ff] text-[#1d63ed] font-semibold'
                    : 'text-slate-600 font-medium hover:bg-slate-100/80 hover:text-[#0f172a]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-[#1d63ed]' : 'text-slate-400'
                  }`}
                />
                {showLabels && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <DashboardProvider>
      <BlueTopLoader active={navigating || signingOut} />

      <div className="min-h-screen bg-[#fafbfc] text-[#0f172a] flex">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex flex-col bg-white border-r border-slate-200/90 shrink-0 transition-all duration-200 ${
            collapsed ? 'w-[72px]' : 'w-64'
          }`}
        >
          <div className="h-16 px-4 border-b border-slate-200/90 flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2.5 min-w-0 focus:outline-none"
            >
              <img
                src="/al-khwarizmi.svg"
                alt="Al-Khwarizmi Institute of Mathematics"
                className={`h-8 w-auto shrink-0 ${collapsed ? 'mx-auto' : ''}`}
              />
            </Link>
          </div>

          {renderSidebarNav({ mobile: false })}

          <div className="border-t border-slate-200/90">
            <div className="px-3 py-2.5 border-b border-slate-200/70 text-center">
              <span
                className={`text-[11px] font-semibold uppercase tracking-wider ${
                  isAdmin ? 'text-[#1d63ed]' : 'text-slate-500'
                }`}
              >
                {roleLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="w-full h-10 text-slate-500 hover:text-[#0f172a] hover:bg-slate-50 flex items-center justify-center gap-1.5 text-xs font-medium transition cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 shadow-xl z-10">
              <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between">
                <Link href="/" onClick={() => setMobileOpen(false)}>
                  <img
                    src="/al-khwarizmi.svg"
                    alt="Al-Khwarizmi Institute of Mathematics"
                    className="h-8 w-auto"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {renderSidebarNav({ mobile: true })}

              <div className="px-4 py-3 border-t border-slate-200/80 text-center">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wider ${
                    isAdmin ? 'text-[#1d63ed]' : 'text-slate-500'
                  }`}
                >
                  {roleLabel}
                </span>
              </div>
            </aside>
          </div>
        )}

        {/* Right Workspace Column */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-white border-b border-slate-200/90 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 hidden sm:block">
                  Al-Khwarizmi Institute of Mathematics
                </p>
              </div>

              {isAdmin && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#eff6ff] text-[#1d63ed] border border-blue-200/80 shrink-0">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-full pl-1.5 pr-3 py-1">
                <div className="h-7 w-7 rounded-full bg-[#1d63ed] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {initial}
                </div>
                <span className="text-xs font-medium text-slate-700 truncate max-w-[130px] sm:max-w-[220px]">
                  {displayName}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-slate-200 bg-white text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-60 transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {signingOut ? 'Signing out...' : 'Sign out'}
                </span>
              </button>
            </div>
          </header>

          {roleError && !isAdmin && userEmail && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-8 py-2 text-xs text-amber-800">
              Role notice: {roleError}
            </div>
          )}

          <main className="flex-1 px-4 sm:px-8 py-7 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </DashboardProvider>
  );
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fafbfc] flex items-center justify-center p-6">
          <BlueTopLoader active={true} />
          <BlueInlineLoader label="Verifying session..." />
        </div>
      }
    >
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}