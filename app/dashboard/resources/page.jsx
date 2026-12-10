'use client';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { useDashboardAuth } from '../dashboard-context';

export default function ResourcesPage() {
  const { isAdmin } = useDashboardAuth();
  const supabase = getSupabaseBrowserClient();

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'notes',
    resource_url: '',
    description: '',
  });

  const loadResources = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setResources(data);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!supabase || !isAdmin) return;
    setSaving(true);
    const { error } = await supabase.from('resources').insert({
      title: form.title.trim(),
      category: form.category,
      resource_url: form.resource_url.trim(),
      description: form.description.trim(),
    });
    setSaving(false);
    if (!error) {
      setForm({
        title: '',
        category: 'notes',
        resource_url: '',
        description: '',
      });
      setShowForm(false);
      loadResources();
    }
  }

  async function handleDelete(id) {
    if (!supabase || !isAdmin) return;
    const { error } = await supabase.from('resources').delete().eq('id', id);
    if (!error) loadResources();
  }

  return (
    <div className="space-y-6">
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
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer self-start sm:self-auto"
          >
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{showForm ? 'Close Form' : 'Add Resource'}</span>
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-blue-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="grid sm:grid-cols-3 gap-4">
            <input
              required
              type="text"
              placeholder="Resource title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="notes">Notes</option>
              <option value="exercises">Exercises</option>
              <option value="handouts">Handouts</option>
            </select>
          </div>
          <input
            required
            type="url"
            placeholder="https://... (PDF, Drive, or doc link) *"
            value={form.resource_url}
            onChange={(e) => setForm({ ...form, resource_url: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <textarea
            rows={2}
            placeholder="Description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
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
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-500">
          Loading resources...
        </div>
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
          {resources.map((res) => (
            <div
              key={res.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#1d63ed]">
                    {res.category}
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
                href={res.resource_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d63ed] hover:underline"
              >
                <span>Open resource</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}