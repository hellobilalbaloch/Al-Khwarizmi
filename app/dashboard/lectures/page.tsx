'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  PanelRightClose,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { useDashboardAuth } from '../dashboard-context';

interface Chapter {
  id: string;
  chapter_number: number;
  title: string;
  description: string | null;
  created_at: string;
}

interface Lecture {
  id: string;
  chapter_id: string | null;
  title: string;
  topic: string | null;
  instructor: string | null;
  duration: string;
  topics_covered: string[];
  youtube_url: string | null;
  youtube_id: string | null;
  thumbnail_url: string | null;
  created_at: string;
}

interface LectureRow {
  id: string;
  chapter_id: string | null;
  title: string;
  topic: string | null;
  instructor?: string | null;
  duration: string | null;
  topics_covered: string[] | null;
  youtube_url: string | null;
  youtube_id: string | null;
  thumbnail_url: string | null;
  created_at: string;
}

function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.+&v=)([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/live\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

function resolveThumbnailSrc(lec: Lecture): string | null {
  if (lec.thumbnail_url && lec.thumbnail_url.trim()) {
    return lec.thumbnail_url.trim();
  }
  const ytId = lec.youtube_id || extractYouTubeId(lec.youtube_url);
  return ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null;
}

function formatLectureDate(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function LecturesPage() {
  const { isAdmin } = useDashboardAuth();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(
    null
  );
  const [watchingLectureId, setWatchingLectureId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  // Admin: Chapter form
  const [showChapterForm, setShowChapterForm] = useState(false);
  const [chapNum, setChapNum] = useState('');
  const [chapTitle, setChapTitle] = useState('');
  const [chapDesc, setChapDesc] = useState('');

  // Admin: Lecture create/edit form
  const [showLectureForm, setShowLectureForm] = useState(false);
  const [editingLectureId, setEditingLectureId] = useState<string | null>(null);
  const [lecTitle, setLecTitle] = useState('');
  const [lecInstructor, setLecInstructor] = useState('');
  const [lecDuration, setLecDuration] = useState('01:15:00');
  const [lecTopicsInput, setLecTopicsInput] = useState('');
  const [lecYoutubeUrl, setLecYoutubeUrl] = useState('');
  const [lecThumbnailUrl, setLecThumbnailUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const resetLectureForm = useCallback(() => {
    setEditingLectureId(null);
    setLecTitle('');
    setLecInstructor('');
    setLecDuration('01:15:00');
    setLecTopicsInput('');
    setLecYoutubeUrl('');
    setLecThumbnailUrl('');
    setShowLectureForm(false);
  }, []);

  const openEditLecture = useCallback((lec: Lecture) => {
    setEditingLectureId(lec.id);
    setLecTitle(lec.title);
    setLecInstructor(lec.instructor || '');
    setLecDuration(lec.duration || '45:00');
    setLecTopicsInput((lec.topics_covered || []).join(', '));
    setLecYoutubeUrl(lec.youtube_url || '');
    setLecThumbnailUrl(lec.thumbnail_url || '');
    setShowLectureForm(true);
    setStatusMsg('');
  }, []);

  const loadData = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [chapRes, lecRes] = await Promise.all([
        supabase
          .from('chapters')
          .select('id, chapter_number, title, description, created_at')
          .order('chapter_number', { ascending: true }),
        supabase
          .from('lectures')
          .select(
            'id, chapter_id, title, topic, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, created_at'
          )
          .order('created_at', { ascending: true }),
      ]);

      if (chapRes.error) {
        setStatusMsg(chapRes.error.message);
      } else {
        setChapters(chapRes.data || []);
      }

      if (lecRes.error) {
        setStatusMsg((prev) => prev || lecRes.error.message);
      } else {
        const normalized: Lecture[] = ((lecRes.data || []) as LectureRow[]).map((row) => ({
          id: row.id,
          chapter_id: row.chapter_id ?? null,
          title: row.title,
          topic: row.topic ?? null,
          instructor: (row as { instructor?: string | null }).instructor ?? null,
          duration: row.duration || '45:00',
          topics_covered:
            Array.isArray(row.topics_covered) && row.topics_covered.length > 0
              ? row.topics_covered
              : row.topic
                ? [row.topic]
                : [],
          youtube_url: row.youtube_url ?? null,
          youtube_id:
            row.youtube_id ?? extractYouTubeId(row.youtube_url) ?? null,
          thumbnail_url:
            (row as { thumbnail_url?: string | null }).thumbnail_url ?? null,
          created_at: row.created_at,
        }));
        setLectures(normalized);
      }
    } catch (err) {
      console.error('Error loading lectures:', err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedChapter = useMemo(
    () => chapters.find((c) => c.id === selectedChapterId) || null,
    [chapters, selectedChapterId]
  );

  const chapterLectures = useMemo(() => {
    if (!selectedChapterId) return [];
    return lectures.filter((l) => l.chapter_id === selectedChapterId);
  }, [lectures, selectedChapterId]);

  const activeLecture = useMemo(() => {
    if (!watchingLectureId) return null;
    return (
      chapterLectures.find((l) => l.id === watchingLectureId) ||
      chapterLectures[0] ||
      null
    );
  }, [chapterLectures, watchingLectureId]);

  async function handleCreateChapter(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !isAdmin || !chapTitle.trim() || saving) return;

    setSaving(true);
    setStatusMsg('');
    const nextNum =
      Number(chapNum) ||
      (chapters.length > 0
        ? Math.max(...chapters.map((c) => c.chapter_number)) + 1
        : 1);

    const { data, error } = await supabase
      .from('chapters')
      .insert({
        chapter_number: nextNum,
        title: chapTitle.trim(),
        description: chapDesc.trim() || null,
      })
      .select('id, chapter_number, title, description, created_at')
      .single();

    setSaving(false);
    if (error) {
      setStatusMsg(error.message);
      return;
    }

    if (data) {
      setChapters((prev) =>
        [...prev, data].sort((a, b) => a.chapter_number - b.chapter_number)
      );
      setChapNum('');
      setChapTitle('');
      setChapDesc('');
      setShowChapterForm(false);
    }
  }

  async function handleDeleteChapter(chapterId: string) {
    if (!supabase || !isAdmin) return;
    const { error } = await supabase
      .from('chapters')
      .delete()
      .eq('id', chapterId);

    if (!error) {
      setChapters((prev) => prev.filter((c) => c.id !== chapterId));
      setLectures((prev) => prev.filter((l) => l.chapter_id !== chapterId));
      if (selectedChapterId === chapterId) {
        setSelectedChapterId(null);
        setWatchingLectureId(null);
      }
    }
  }

  async function handleSaveLecture(e: React.FormEvent) {
    e.preventDefault();
    if (
      !supabase ||
      !isAdmin ||
      !selectedChapterId ||
      !lecTitle.trim() ||
      saving
    ) {
      return;
    }

    const cleanUrl = lecYoutubeUrl.trim();
    const extractedId = extractYouTubeId(cleanUrl);

    if (!extractedId) {
      setStatusMsg(
        'Please enter a valid YouTube link (e.g. https://youtu.be/... or https://www.youtube.com/watch?v=...).'
      );
      return;
    }

    setSaving(true);
    setStatusMsg('');

    const topicsList = lecTopicsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const cleanThumb = lecThumbnailUrl.trim() || null;
    const cleanInstructor = lecInstructor.trim() || null;

    if (editingLectureId) {
      const { data, error } = await supabase
        .from('lectures')
        .update({
          title: lecTitle.trim(),
          topic: topicsList[0] || selectedChapter?.title || 'Mathematics',
          duration: lecDuration.trim() || '45:00',
          topics_covered: topicsList,
          youtube_url: cleanUrl,
          youtube_id: extractedId,
          thumbnail_url: cleanThumb,
        })
        .eq('id', editingLectureId)
        .select(
          'id, chapter_id, title, topic, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, created_at'
        )
        .single();

      setSaving(false);
      if (error) {
        setStatusMsg(error.message);
        return;
      }

      if (data) {
        setLectures((prev) =>
          prev.map((item) =>
            item.id === editingLectureId
              ? {
                  ...item,
                  ...data,
                  instructor: cleanInstructor ?? item.instructor,
                  duration: data.duration || '45:00',
                  topics_covered: Array.isArray(data.topics_covered)
                    ? data.topics_covered
                    : topicsList,
                  youtube_id: data.youtube_id ?? extractedId,
                  thumbnail_url: data.thumbnail_url ?? cleanThumb,
                }
              : item
          )
        );
        resetLectureForm();
      }
      return;
    }

    const { data, error } = await supabase
      .from('lectures')
      .insert({
        chapter_id: selectedChapterId,
        title: lecTitle.trim(),
        topic: topicsList[0] || selectedChapter?.title || 'Mathematics',
        duration: lecDuration.trim() || '45:00',
        topics_covered: topicsList,
        youtube_url: cleanUrl,
        youtube_id: extractedId,
        thumbnail_url: cleanThumb,
      })
      .select(
        'id, chapter_id, title, topic, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, created_at'
      )
      .single();

    setSaving(false);
    if (error) {
      setStatusMsg(error.message);
      return;
    }

    if (data) {
      const created: Lecture = {
        ...data,
        instructor: cleanInstructor,
        duration: data.duration || '45:00',
        topics_covered: Array.isArray(data.topics_covered)
          ? data.topics_covered
          : topicsList,
        youtube_id: data.youtube_id ?? extractedId,
        thumbnail_url: data.thumbnail_url ?? cleanThumb,
      };
      setLectures((prev) => [...prev, created]);
      resetLectureForm();
    }
  }

  async function handleDeleteLecture(lectureId: string) {
    if (!supabase || !isAdmin) return;
    const { error } = await supabase
      .from('lectures')
      .delete()
      .eq('id', lectureId);

    if (!error) {
      setLectures((prev) => prev.filter((l) => l.id !== lectureId));
      if (watchingLectureId === lectureId) {
        setWatchingLectureId(null);
      }
      if (editingLectureId === lectureId) {
        resetLectureForm();
      }
    }
  }

  const activeVideoId =
    activeLecture?.youtube_id || extractYouTubeId(activeLecture?.youtube_url);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {selectedChapter ? (
            <button
              type="button"
              onClick={() => {
                setSelectedChapterId(null);
                setWatchingLectureId(null);
                resetLectureForm();
                setStatusMsg('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d63ed] hover:underline mb-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Chapters</span>
            </button>
          ) : (
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1d63ed]">
              Lectures
            </p>
          )}

          <h1 className="text-2xl font-bold tracking-tight text-[#0f172a]">
            {selectedChapter
              ? `${selectedChapter.chapter_number}. ${selectedChapter.title}`
              : 'Chapters'}
          </h1>
          {selectedChapter?.description && (
            <p className="text-sm text-slate-600 mt-1">
              {selectedChapter.description}
            </p>
          )}
        </div>

        {isAdmin && !selectedChapter && (
          <button
            type="button"
            onClick={() => {
              setShowChapterForm((v) => !v);
              setStatusMsg('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Chapter</span>
          </button>
        )}

        {isAdmin && selectedChapter && (
          <button
            type="button"
            onClick={() => {
              if (showLectureForm && editingLectureId) {
                resetLectureForm();
              } else {
                setEditingLectureId(null);
                setLecTitle('');
                setLecInstructor('');
                setLecDuration('01:15:00');
                setLecTopicsInput('');
                setLecYoutubeUrl('');
                setLecThumbnailUrl('');
                setShowLectureForm((v) => !v);
              }
              setStatusMsg('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Lecture</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
          {statusMsg}
        </div>
      )}

      {/* Admin: Create Chapter */}
      {isAdmin && !selectedChapter && showChapterForm && (
        <form
          onSubmit={handleCreateChapter}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="number"
              min={1}
              placeholder="Chapter # (e.g. 1)"
              value={chapNum}
              onChange={(e) => setChapNum(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
            <input
              required
              type="text"
              placeholder="Chapter title (e.g. Analytical Geometry)"
              value={chapTitle}
              onChange={(e) => setChapTitle(e.target.value)}
              className="sm:col-span-3 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
          </div>
          <input
            type="text"
            placeholder="Short note (optional)"
            value={chapDesc}
            onChange={(e) => setChapDesc(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowChapterForm(false)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Chapter'}
            </button>
          </div>
        </form>
      )}

      {/* Admin: Create or Edit Lecture */}
      {isAdmin && selectedChapter && showLectureForm && (
        <form
          onSubmit={handleSaveLecture}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0f172a]">
              {editingLectureId ? 'Edit Lecture' : 'New Lecture'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              type="text"
              placeholder="Headline (e.g. Analytical Geometry 01)"
              value={lecTitle}
              onChange={(e) => setLecTitle(e.target.value)}
              className="sm:col-span-2 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
            <input
              required
              type="text"
              placeholder="Duration (e.g. 02:02:39)"
              value={lecDuration}
              onChange={(e) => setLecDuration(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              type="text"
              placeholder="Topics covered, separated by commas"
              value={lecTopicsInput}
              onChange={(e) => setLecTopicsInput(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
            <input
              type="text"
              placeholder="Instructor name (optional)"
              value={lecInstructor}
              onChange={(e) => setLecInstructor(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              type="text"
              placeholder="YouTube URL (https://youtu.be/... or watch?v=...)"
              value={lecYoutubeUrl}
              onChange={(e) => setLecYoutubeUrl(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
            <input
              type="text"
              placeholder="Custom thumbnail image URL (optional)"
              value={lecThumbnailUrl}
              onChange={(e) => setLecThumbnailUrl(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetLectureForm}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : editingLectureId
                  ? 'Update Lecture'
                  : 'Save Lecture'}
            </button>
          </div>
        </form>
      )}

      {/* STEP 1: CHAPTERS LIST */}
      {!selectedChapter ? (
        loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-xs text-slate-500">
            Loading chapters...
          </div>
        ) : chapters.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-[#0f172a]">
              No chapters yet
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {isAdmin
                ? 'Click "Add Chapter" above to create your first chapter.'
                : 'Chapters will appear here once added.'}
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200/90 rounded-2xl divide-y divide-slate-200/80">
            {chapters.map((chap) => {
              const chapLecList = lectures.filter(
                (l) => l.chapter_id === chap.id
              );
              const totalTopics = chapLecList.reduce(
                (sum, l) => sum + (l.topics_covered?.length || 0),
                0
              );

              return (
                <div
                  key={chap.id}
                  className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition group"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChapterId(chap.id);
                      setWatchingLectureId(null);
                      resetLectureForm();
                    }}
                    className="flex-1 text-left flex items-center gap-4 min-w-0 cursor-pointer"
                  >
                    <span className="h-9 w-9 rounded-lg bg-[#eff6ff] text-[#1d63ed] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {chap.chapter_number}
                    </span>

                    <div className="min-w-0">
                      <h2 className="text-sm sm:text-base font-bold text-[#0f172a] group-hover:text-[#1d63ed] transition truncate">
                        {chap.title}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {chapLecList.length}{' '}
                        {chapLecList.length === 1 ? 'Lecture' : 'Lectures'} ·{' '}
                        {totalTopics}{' '}
                        {totalTopics === 1 ? 'Topic' : 'Topics'}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeleteChapter(chap.id)}
                        aria-label="Delete chapter"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedChapterId(chap.id);
                        setWatchingLectureId(null);
                        resetLectureForm();
                      }}
                      aria-label="Open chapter"
                      className="p-1 text-slate-400 group-hover:text-[#1d63ed] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : /* STEP 2: CHAPTER LECTURES + SIDE-BY-SIDE VIDEO WORKSPACE */
      loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-xs text-slate-500">
          Loading lectures...
        </div>
      ) : chapterLectures.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-sm font-semibold text-[#0f172a]">
            No lectures in this chapter yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {isAdmin
              ? 'Click "Add Lecture" above to add a lecture.'
              : 'Lectures will appear here soon.'}
          </p>
        </div>
      ) : activeLecture ? (
        /* SIDE-BY-SIDE VIDEO + CHAPTER LECTURES PANEL */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: YouTube Player & Lecture Details */}
          <div className="xl:col-span-8 bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1d63ed]">
                  Now Playing
                </span>
                <h2 className="text-base sm:text-lg font-bold text-[#0f172a] truncate">
                  {activeLecture.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[#1d63ed]" />
                  {activeLecture.duration}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => openEditLecture(activeLecture)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setWatchingLectureId(null)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  <PanelRightClose className="h-3.5 w-3.5" />
                  <span>All Cards</span>
                </button>
              </div>
            </div>

            <div className="aspect-video bg-slate-950 w-full">
              {activeVideoId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideoId}?rel=0`}
                  title={activeLecture.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                  No YouTube video linked to this lecture.
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {activeLecture.instructor || 'Al-Khwarizmi Faculty'}
                </span>
                {formatLectureDate(activeLecture.created_at) && (
                  <span className="tabular-nums">
                    {formatLectureDate(activeLecture.created_at)}
                  </span>
                )}
              </div>

              {activeLecture.topics_covered.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-[#0f172a]">
                    Topics Covered:
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {activeLecture.topics_covered.map((tp, i) => (
                      <li
                        key={`watch-tp-${i}`}
                        className="text-xs sm:text-sm text-slate-600 flex items-center gap-2"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1d63ed] shrink-0" />
                        <span>{tp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Right: Sideward Chapter Lectures List */}
          <div className="xl:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-4 space-y-2.5 max-h-[680px] overflow-y-auto">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
              Chapter Lectures ({chapterLectures.length})
            </p>

            {chapterLectures.map((lec, idx) => {
              const isCurrent = lec.id === activeLecture.id;
              const avatarSrc = resolveThumbnailSrc(lec);

              return (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => setWatchingLectureId(lec.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#eff6ff] border-blue-200'
                      : 'bg-white border-slate-200/70 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-500 pt-1 tabular-nums shrink-0">
                    {idx + 1}:
                  </span>

                  <div className="relative h-10 w-10 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={lec.title}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <Play className="h-4 w-4 text-[#1d63ed]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#0f172a] truncate">
                      {lec.title}
                    </p>
                    {lec.topics_covered.length > 0 && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {lec.topics_covered.join(' · ')}
                      </p>
                    )}
                    <p className="text-[11px] font-semibold text-[#1d63ed] mt-1 tabular-nums">
                      {lec.duration}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* LECTURE OVERVIEW CARDS */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {chapterLectures.map((lec, index) => {
            const avatarSrc = resolveThumbnailSrc(lec);
            const dateStr = formatLectureDate(lec.created_at);

            return (
              <div
                key={lec.id}
                className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl p-5 flex items-start justify-between gap-3 transition"
              >
                <div
                  onClick={() => setWatchingLectureId(lec.id)}
                  className="flex items-start gap-4 min-w-0 flex-1 cursor-pointer group"
                >
                  <span className="text-sm font-bold text-slate-500 pt-2 tabular-nums shrink-0">
                    {index + 1}:
                  </span>

                  {/* Circular Thumbnail + Play Badge */}
                  <div className="relative shrink-0 mt-0.5">
                    <div className="h-14 w-14 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt={lec.title}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <Play className="h-5 w-5 text-[#1d63ed]" />
                      )}
                    </div>
                    <span className="h-6 w-6 rounded-full bg-[#eff6ff] border border-blue-200 text-[#1d63ed] flex items-center justify-center absolute -bottom-1 -right-1 shadow-xs">
                      <Play className="h-3 w-3 fill-current ml-0.5" />
                    </span>
                  </div>

                  {/* Headline, Topics Covered, Metadata */}
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold text-[#0f172a] group-hover:text-[#1d63ed] transition truncate">
                      {lec.title}
                    </h2>

                    {lec.topics_covered.length > 0 && (
                      <div className="mt-1.5">
                        <p className="text-xs font-semibold text-slate-600">
                          Topics Covered:
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {lec.topics_covered.map((tp, i) => (
                            <li
                              key={`${lec.id}-card-tp-${i}`}
                              className="text-xs text-slate-600 flex items-center gap-2 truncate"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                              <span className="truncate">{tp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs text-slate-500 tabular-nums">
                      <span>{lec.instructor || 'Al-Khwarizmi Faculty'}</span>
                      {dateStr && (
                        <>
                          <span>•</span>
                          <span>{dateStr}</span>
                        </>
                      )}
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1d63ed] bg-[#eff6ff] px-2 py-0.5 rounded-md">
                        <Clock className="h-3 w-3" />
                        {lec.duration}
                      </span>
                    </div>
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditLecture(lec)}
                      aria-label="Edit lecture"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#1d63ed] hover:bg-blue-50 transition cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLecture(lec.id)}
                      aria-label="Delete lecture"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}