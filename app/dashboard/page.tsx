'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  FileText,
  FolderOpen,
  GraduationCap,
  PlayCircle,
  Plus,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { useDashboardAuth } from './dashboard-context';
import { BlueInlineLoader, BlueTopLoader } from './blue-loader';

interface SectionCard {
  key: 'lectures' | 'articles' | 'resources' | 'competitions' | 'shortCourses';
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  cta: string;
}

interface AdminUpdateItem {
  id: string;
  title: string;
  message: string;
  created_at: string;
  isLocal?: boolean;
}

const LOCAL_UPDATES_KEY = 'alkhwarizmi_admin_updates_only_v1';

const SECTION_CARDS: SectionCard[] = [
  {
    key: 'lectures',
    title: 'Lectures',
    href: '/dashboard/lectures',
    icon: PlayCircle,
    description:
      'Explore mathematical concepts through reasoning and real world applications.',
    cta: 'Open Lectures',
  },
  {
    key: 'articles',
    title: 'Articles',
    href: '/dashboard/articles',
    icon: FileText,
    description:
      'Discover mathematical ideas, scientific applications and intellectual perspectives.',
    cta: 'Read Articles',
  },
  {
    key: 'resources',
    title: 'Educational Resources',
    href: '/dashboard/resources',
    icon: FolderOpen,
    description: 'Access notes, exercises and supplementary learning materials.',
    cta: 'Browse Resources',
  },
  {
    key: 'competitions',
    title: 'Mathematics Competitions',
    href: '/dashboard/competitions',
    icon: Trophy,
    description:
      'Challenge your mathematical reasoning and problem solving abilities.',
    cta: 'Open Competitions',
  },
  {
    key: 'shortCourses',
    title: 'Short Courses',
    href: '/dashboard/short-courses',
    icon: GraduationCap,
    description:
      'Explore specific areas of mathematics through focused, structured learning.',
    cta: 'Explore Courses',
  },
];

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Just now';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function readLocalUpdates(): AdminUpdateItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_UPDATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalUpdates(items: AdminUpdateItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_UPDATES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export default function DashboardOverviewPage() {
  const { user, isAdmin } = useDashboardAuth();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [counts, setCounts] = useState({
    lectures: 0,
    articles: 0,
    resources: 0,
    competitions: 0,
    shortCourses: 0,
  });
  const [loadingCounts, setLoadingCounts] = useState(true);

  const [updates, setUpdates] = useState<AdminUpdateItem[]>([]);
  const [loadingUpdates, setLoadingUpdates] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchCountsAndUpdates() {
      const localItems = readLocalUpdates();

      if (!supabase) {
        await Promise.resolve();
        if (!cancelled) {
          setUpdates(localItems);
          setLoadingCounts(false);
          setLoadingUpdates(false);
        }
        return;
      }

      try {
        const [lecRes, artRes, resRes, tstRes, crsRes] = await Promise.all([
          supabase.from('lectures').select('id', { count: 'exact', head: true }),
          supabase.from('articles').select('id', { count: 'exact', head: true }),
          supabase
            .from('resources')
            .select('id', { count: 'exact', head: true }),
          supabase.from('tests').select('id', { count: 'exact', head: true }),
          supabase
            .from('short_courses')
            .select('id', { count: 'exact', head: true }),
        ]);

        if (!cancelled) {
          setCounts({
            lectures: lecRes.count ?? 0,
            articles: artRes.count ?? 0,
            resources: resRes.count ?? 0,
            competitions: tstRes.count ?? 0,
            shortCourses: crsRes.count ?? 0,
          });
        }
      } catch (err) {
        console.error('Failed to load section counts:', err);
      } finally {
        if (!cancelled) {
          setLoadingCounts(false);
        }
      }

      try {
        const { data, error } = await supabase
          .from('updates')
          .select('id, title, message, created_at')
          .order('created_at', { ascending: false })
          .limit(20);

        if (!cancelled) {
          if (error) {
            setUpdates(localItems);
          } else {
            setUpdates((data as AdminUpdateItem[]) || []);
          }
        }
      } catch {
        if (!cancelled) {
          setUpdates(localItems);
        }
      } finally {
        if (!cancelled) {
          setLoadingUpdates(false);
        }
      }
    }

    void fetchCountsAndUpdates();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  async function handlePublishUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin || !title.trim() || !message.trim() || submitting) return;

    setSubmitting(true);
    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('updates')
          .insert({
            title: cleanTitle,
            message: cleanMessage,
            created_by: (user as unknown as { id?: string } | null)?.id ?? null,
          })
          .select('id, title, message, created_at')
          .single();

        if (!error && data) {
          setUpdates((prev) => [data as AdminUpdateItem, ...prev]);
          setTitle('');
          setMessage('');
          setShowForm(false);
          return;
        }
      }

      const fallbackItem: AdminUpdateItem = {
        id: `local-${Date.now()}`,
        title: cleanTitle,
        message: cleanMessage,
        created_at: new Date().toISOString(),
        isLocal: true,
      };

      const nextLocal = [fallbackItem, ...readLocalUpdates()];
      writeLocalUpdates(nextLocal);
      setUpdates(nextLocal);
      setTitle('');
      setMessage('');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteUpdate(item: AdminUpdateItem) {
    if (!isAdmin) return;

    if (item.isLocal || !supabase) {
      const nextLocal = readLocalUpdates().filter((u) => u.id !== item.id);
      writeLocalUpdates(nextLocal);
      setUpdates((prev) => prev.filter((u) => u.id !== item.id));
      return;
    }

    const { error } = await supabase.from('updates').delete().eq('id', item.id);
    if (!error) {
      setUpdates((prev) => prev.filter((u) => u.id !== item.id));
    }
  }

  return (
    <div className="space-y-8">
      <BlueTopLoader active={loadingCounts || loadingUpdates || submitting} />

      {/* Section Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {SECTION_CARDS.map((card) => {
          const Icon = card.icon;
          const total = counts[card.key] ?? 0;

          return (
            <Link
              key={card.key}
              href={card.href}
              className="group bg-white border border-slate-200/90 hover:border-[#1d63ed]/40 rounded-2xl p-6 flex flex-col justify-between transition"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="h-10 w-10 rounded-xl border border-slate-200/80 bg-slate-50/80 text-[#1d63ed] flex items-center justify-center group-hover:bg-[#eff6ff] transition">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-500 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-full tabular-nums">
                    {loadingCounts
                      ? '—'
                      : `${total} ${total === 1 ? 'item' : 'items'}`}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#0f172a] group-hover:text-[#1d63ed] transition mt-5">
                  {card.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {card.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d63ed]">
                <span>{card.cta}</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Admin-Only Updates Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#0f172a] tracking-tight">
            Updates
          </h2>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0f172a] hover:bg-slate-50 transition cursor-pointer"
            >
              {showForm ? (
                <>
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5 text-[#1d63ed]" />
                  <span>New Update</span>
                </>
              )}
            </button>
          )}
        </div>

        {isAdmin && showForm && (
          <form
            onSubmit={handlePublishUpdate}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
          >
            <input
              required
              type="text"
              placeholder="Title (e.g. Class Notice)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
            <textarea
              required
              rows={2}
              placeholder="Write update (e.g. Class won't happen today)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? 'Publishing...' : 'Publish'}
              </button>
            </div>
          </form>
        )}

        {loadingUpdates ? (
          <BlueInlineLoader label="Loading updates..." />
        ) : (
          <div className="bg-white border border-slate-200/90 rounded-2xl divide-y divide-slate-200/80">
            {updates.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">No updates yet.</div>
            ) : (
              updates.map((item) => (
                <div
                  key={item.id}
                  className="p-5 sm:px-6 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h3 className="text-sm font-bold text-[#0f172a]">
                        {item.title}
                      </h3>
                      <span className="text-xs text-slate-400 shrink-0 tabular-nums">
                        {formatDateTime(item.created_at)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      {item.message}
                    </p>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteUpdate(item)}
                      aria-label="Delete update"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}