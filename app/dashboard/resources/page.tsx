'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { useDashboardAuth } from '../dashboard-context';
import { BlueInlineLoader, BlueTopLoader } from '../blue-loader';

type ResourceType = 'article' | 'video';

interface ResourceItem {
  id: string;
  slug?: string;
  title: string;
  category: string;
  type?: ResourceType;
  url?: string | null;
  resource_url?: string | null;
  description?: string | null;
  created_at?: string;
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function createSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 7);
  return base ? `${base}-${suffix}` : `resource-${suffix}`;
}

export default function ResourcesPage() {
  const { isAdmin } = useDashboardAuth();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [form, setForm] = useState<{
    title: string;
    category: string;
    type: ResourceType;
    url: string;
    description: string;
  }>({
    title: '',
    category: 'notes',
    type: 'article',
    url: '',
    description: '',
  });

  const refreshResources = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    if (data) {
      setResources(data as ResourceItem[]);
    }
  }, [supabase]);

  useEffect(() => {
    let cancelled = false;

    async function fetchResources() {
      if (!supabase) {
        await Promise.resolve();
        if (!cancelled) {
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from('resources')
          .select('*')
          .order('created_at', { ascending: false });

        if (cancelled) return;

        if (error) {
          setErrorMsg(error.message);
        } else if (data) {
          setResources(data as ResourceItem[]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchResources();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg('');

    if (!supabase) {
      setErrorMsg('Database client is not initialized.');
      return;
    }

    if (!isAdmin) {
      setErrorMsg('Only Admin accounts can add educational resources.');
      return;
    }

    if (saving) return;

    const cleanTitle = form.title.trim();
    const cleanUrl = normalizeUrl(form.url);
    const cleanDesc = form.description.trim();

    if (!cleanTitle || !cleanUrl) {
      setErrorMsg('Please enter both a resource title and a valid link.');
      return;
    }

    setSaving(true);

    try {
      const slug = createSlug(cleanTitle);

      const { data, error } = await supabase
        .from('resources')
        .insert({
          title: cleanTitle,
          slug,
          category: form.category,
          type: form.type,
          url: cleanUrl,
          resource_url: cleanUrl,
          description: cleanDesc || null,
        })
        .select('*')
        .single();

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data) {
        setResources((prev) => [data as ResourceItem, ...prev]);
      } else {
        await refreshResources();
      }

      setForm({
        title: '',
        category: 'notes',
        type: 'article',
        url: '',
        description: '',
      });
      setShowForm(false);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save resource.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!supabase || !isAdmin) return;
    setErrorMsg('');
    const { error } = await supabase.from('resources').delete().eq('id', id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setResources((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <BlueTopLoader active={loading || saving} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#1d63ed]">
            Notes &amp; Problem Sets
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0f172a] mt-1">
            Educational Resources
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Access notes, exercises and supplementary learning materials.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setShowForm((s) => !s);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer self-start sm:self-auto"
          >
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{showForm ? 'Close Form' : 'Add Resource'}</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {isAdmin && showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-blue-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="grid sm:grid-cols-4 gap-4">
            <input
              required
              type="text"
              placeholder="Resource title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#1d63ed]"
            >
              <option value="notes">Notes</option>
              <option value="exercises">Exercises</option>
              <option value="handouts">Handouts</option>
            </select>
            <select
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as ResourceType })
              }
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#1d63ed]"
            >
              <option value="article">Article</option>
              <option value="video">Video</option>
            </select>
          </div>
          <input
            required
            type="text"
            placeholder="https://... (PDF, Drive, or doc link) *"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
          />
          <textarea
            rows={2}
            placeholder="Description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-full bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Resource'}
          </button>
        </form>
      )}

      {loading ? (
        <BlueInlineLoader label="Loading resources..." />
      ) : resources.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <h2 className="text-lg font-bold text-[#0f172a]">
            No resources added yet
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Notes, problem sheets, and handouts will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((res) => {
            const href = res.url || res.resource_url || '#';
            const badgeLabel = res.category || res.type || 'resource';
            return (
              <div
                key={res.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#1d63ed]">
                      {badgeLabel}
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDelete(res.id)}
                        aria-label="Delete resource"
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-[#0f172a] mt-3">
                    {res.title}
                  </h2>
                  {res.description && (
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {res.description}
                    </p>
                  )}
                </div>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d63ed] hover:underline"
                >
                  <span>Open resource</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}