'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { useDashboardAuth } from '../dashboard-context';
import { BlueInlineLoader, BlueTopLoader } from '../blue-loader';

interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  content: string;
  category: string;
  read_time: string;
  created_at: string;
}

interface ArticleRow {
  id: string;
  slug: string | null;
  title: string;
  summary: string | null;
  content: string | null;
  category: string | null;
  read_time: string | null;
  created_at: string;
}

function buildSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'article'}-${suffix}`;
}

function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function formatDate(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export default function ArticlesPage() {
  const { isAdmin } = useDashboardAuth();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  // Admin create/edit state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState<string>('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('First Principles');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setEditingSlug('');
    setTitle('');
    setCategory('First Principles');
    setSummary('');
    setContent('');
    setShowForm(false);
  }, []);

  const openEdit = useCallback((art: Article) => {
    setEditingId(art.id);
    setEditingSlug(art.slug || buildSlug(art.title));
    setTitle(art.title);
    setCategory(art.category || 'First Principles');
    setSummary(art.summary || '');
    setContent(art.content || '');
    setShowForm(true);
    setStatusMsg('');
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchArticles() {
      if (!supabase) {
        await Promise.resolve();
        if (!cancelled) {
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from('articles')
          .select(
            'id, slug, title, summary, content, category, read_time, created_at'
          )
          .order('created_at', { ascending: false });

        if (cancelled) return;

        if (error) {
          setStatusMsg(error.message);
        } else {
          const rows = (data || []) as ArticleRow[];
          const normalized: Article[] = rows.map((row: ArticleRow) => ({
            id: row.id,
            slug: row.slug || buildSlug(row.title || 'article'),
            title: row.title,
            summary: row.summary ?? null,
            content: row.content || '',
            category: row.category || 'First Principles',
            read_time: row.read_time || estimateReadTime(row.content || ''),
            created_at: row.created_at,
          }));
          setArticles(normalized);
        }
      } catch (err) {
        console.error('Error loading articles:', err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchArticles();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === selectedArticleId) || null,
    [articles, selectedArticleId]
  );

  async function handleSaveArticle(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !isAdmin || !title.trim() || !content.trim() || saving) {
      return;
    }

    setSaving(true);
    setStatusMsg('');

    const cleanTitle = title.trim();
    const cleanCategory = category.trim() || 'First Principles';
    const cleanSummary = summary.trim() || null;
    const cleanContent = content.trim();
    const computedReadTime = estimateReadTime(cleanContent);
    const nextSlug = editingSlug || buildSlug(cleanTitle);

    if (editingId) {
      const { data, error } = await supabase
        .from('articles')
        .update({
          slug: nextSlug,
          title: cleanTitle,
          category: cleanCategory,
          summary: cleanSummary,
          content: cleanContent,
          read_time: computedReadTime,
        })
        .eq('id', editingId)
        .select(
          'id, slug, title, summary, content, category, read_time, created_at'
        )
        .single();

      setSaving(false);
      if (error) {
        setStatusMsg(error.message);
        return;
      }

      if (data) {
        setArticles((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? {
                  ...data,
                  slug: data.slug || nextSlug,
                  summary: data.summary ?? cleanSummary,
                  category: data.category || cleanCategory,
                  read_time: data.read_time || computedReadTime,
                }
              : item
          )
        );
        resetForm();
      }
      return;
    }

    const { data, error } = await supabase
      .from('articles')
      .insert({
        slug: nextSlug,
        title: cleanTitle,
        category: cleanCategory,
        summary: cleanSummary,
        content: cleanContent,
        read_time: computedReadTime,
      })
      .select(
        'id, slug, title, summary, content, category, read_time, created_at'
      )
      .single();

    setSaving(false);
    if (error) {
      setStatusMsg(error.message);
      return;
    }

    if (data) {
      setArticles((prev) => [
        {
          ...data,
          slug: data.slug || nextSlug,
          summary: data.summary ?? cleanSummary,
          category: data.category || cleanCategory,
          read_time: data.read_time || computedReadTime,
        },
        ...prev,
      ]);
      resetForm();
    }
  }

  async function handleDeleteArticle(articleId: string) {
    if (!supabase || !isAdmin) return;
    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', articleId);

    if (!error) {
      setArticles((prev) => prev.filter((a) => a.id !== articleId));
      if (selectedArticleId === articleId) {
        setSelectedArticleId(null);
      }
      if (editingId === articleId) {
        resetForm();
      }
    }
  }

  return (
    <div className="space-y-6">
      <BlueTopLoader active={loading || saving} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {selectedArticle ? (
            <button
              type="button"
              onClick={() => setSelectedArticleId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d63ed] hover:underline mb-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Articles</span>
            </button>
          ) : (
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1d63ed]">
              Articles
            </p>
          )}

          <h1 className="text-2xl font-bold tracking-tight text-[#0f172a]">
            {selectedArticle ? selectedArticle.title : 'Mathematical Essays'}
          </h1>
          {!selectedArticle && (
            <p className="text-sm text-slate-600 mt-1">
              Discover mathematical ideas, scientific applications and
              intellectual perspectives.
            </p>
          )}
        </div>

        {isAdmin && !selectedArticle && (
          <button
            type="button"
            onClick={() => {
              if (showForm && editingId) {
                resetForm();
              } else {
                setEditingId(null);
                setEditingSlug('');
                setTitle('');
                setCategory('First Principles');
                setSummary('');
                setContent('');
                setShowForm((v) => !v);
              }
              setStatusMsg('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>New Article</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
          {statusMsg}
        </div>
      )}

      {/* Admin Create / Edit Form */}
      {isAdmin && showForm && (
        <form
          onSubmit={handleSaveArticle}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0f172a]">
              {editingId ? 'Edit Article' : 'Publish Article'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              type="text"
              placeholder="Article title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
            <input
              type="text"
              placeholder="Topic / Tag (e.g. Algebra, Logic)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
          </div>

          <input
            type="text"
            placeholder="Brief summary for the article list (optional)"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
          />

          <textarea
            required
            rows={8}
            placeholder="Write the full article text here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed] leading-relaxed"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Update Article' : 'Publish'}
            </button>
          </div>
        </form>
      )}

      {/* ARTICLE READER VIEW */}
      {selectedArticle ? (
        <article className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="border-b border-slate-200/80 pb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
              <span className="font-semibold px-2.5 py-0.5 rounded-full bg-[#eff6ff] text-[#1d63ed]">
                {selectedArticle.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {selectedArticle.read_time}
              </span>
              {formatDate(selectedArticle.created_at) && (
                <>
                  <span>•</span>
                  <span>{formatDate(selectedArticle.created_at)}</span>
                </>
              )}
            </div>

            {isAdmin && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(selectedArticle)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteArticle(selectedArticle.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>

          {selectedArticle.summary && (
            <p className="text-base font-medium text-slate-700 leading-relaxed">
              {selectedArticle.summary}
            </p>
          )}

          <div className="space-y-4 text-sm sm:text-[15px] text-slate-700 leading-[1.8]">
            {selectedArticle.content
              .split(/\n\s*\n/)
              .filter(Boolean)
              .map((para, idx) => (
                <p key={`para-${idx}`} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
          </div>
        </article>
      ) : /* ARTICLES LIST VIEW */
      loading ? (
        <BlueInlineLoader label="Loading articles..." />
      ) : articles.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <BookOpen className="h-6 w-6 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#0f172a]">
            No articles published yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {isAdmin
              ? 'Click "New Article" above to write your first article.'
              : 'Published articles will appear here.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-2xl divide-y divide-slate-200/80">
          {articles.map((art) => (
            <div
              key={art.id}
              className="p-5 sm:px-6 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition"
            >
              <button
                type="button"
                onClick={() => setSelectedArticleId(art.id)}
                className="flex-1 text-left min-w-0 cursor-pointer group"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-[#1d63ed] bg-[#eff6ff] px-2.5 py-0.5 rounded-full">
                    {art.category}
                  </span>
                  <span>{art.read_time}</span>
                  {formatDate(art.created_at) && (
                    <>
                      <span>•</span>
                      <span>{formatDate(art.created_at)}</span>
                    </>
                  )}
                </div>

                <h2 className="text-base sm:text-lg font-bold text-[#0f172a] group-hover:text-[#1d63ed] transition mt-2">
                  {art.title}
                </h2>

                {art.summary && (
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {art.summary}
                  </p>
                )}
              </button>

              {isAdmin && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(art)}
                    aria-label="Edit article"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#1d63ed] hover:bg-blue-50 transition cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(art.id)}
                    aria-label="Delete article"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}