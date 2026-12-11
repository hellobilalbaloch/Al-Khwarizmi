'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  Video,
} from 'lucide-react';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { BlueInlineLoader, BlueTopLoader } from '../../blue-loader';

export function generateStaticParams() {
  return [{ lectureId: 'placeholder' }];
}

interface Chapter {
  id: string;
  title: string;
  order_index: number;
}

interface Lecture {
  id: string;
  chapter_id: string | null;
  title: string;
  duration: string | null;
  topics_covered: string | null;
  youtube_url: string | null;
  youtube_id: string | null;
  thumbnail_url: string | null;
  order_index: number;
  created_at: string;
}

function extractYouTubeId(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(
      trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
    );
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com'
    ) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const parts = url.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) =>
        ['embed', 'v', 'shorts', 'live'].includes(p)
      );
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        const candidate = parts[embedIdx + 1];
        if (/^[a-zA-Z0-9_-]{11}$/.test(candidate)) {
          return candidate;
        }
      }
    }
  } catch {
    const match = trimmed.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
    );
    if (match?.[1]) return match[1];
  }

  return null;
}

function buildYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
}

function splitTopics(raw?: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(/[,;\n]/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function formatLectureDate(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function LecturePlayerContent() {
  const params = useParams<{ lectureId: string }>();
  const router = useRouter();
  const rawId = params?.lectureId;
  const lectureId = Array.isArray(rawId) ? rawId[0] : rawId;
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [siblings, setSiblings] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    let cancelled = false;

    async function loadLecture() {
      if (!lectureId || lectureId === 'placeholder') {
        await Promise.resolve();
        if (!cancelled) {
          setErrorMsg(
            lectureId === 'placeholder'
              ? 'Select a lecture from the chapter list.'
              : 'Invalid lecture ID.'
          );
          setLoading(false);
        }
        return;
      }

      if (!supabase) {
        await Promise.resolve();
        if (!cancelled) {
          setErrorMsg('Database connection is not available.');
          setLoading(false);
        }
        return;
      }

      await Promise.resolve();
      if (!cancelled) {
        setLoading(true);
        setErrorMsg('');
      }

      try {
        const { data: lecData, error: lecError } = await supabase
          .from('lectures')
          .select(
            'id, chapter_id, title, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, order_index, created_at'
          )
          .eq('id', lectureId)
          .maybeSingle();

        if (cancelled) return;

        if (lecError) {
          setErrorMsg(lecError.message);
          setLoading(false);
          return;
        }

        if (!lecData) {
          setLecture(null);
          setChapter(null);
          setSiblings([]);
          setErrorMsg('Lecture not found.');
          setLoading(false);
          return;
        }

        const current = lecData as Lecture;
        setLecture(current);

        if (current.chapter_id) {
          const [chapRes, sibRes] = await Promise.all([
            supabase
              .from('chapters')
              .select('id, title, order_index')
              .eq('id', current.chapter_id)
              .maybeSingle(),
            supabase
              .from('lectures')
              .select(
                'id, chapter_id, title, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, order_index, created_at'
              )
              .eq('chapter_id', current.chapter_id)
              .order('order_index', { ascending: true })
              .order('created_at', { ascending: true }),
          ]);

          if (cancelled) return;

          setChapter((chapRes.data as Chapter | null) || null);
          setSiblings((sibRes.data as Lecture[]) || []);
        } else {
          setChapter(null);
          setSiblings([]);
        }
      } catch (err: unknown) {
        console.error('Failed to load lecture:', err);
        if (!cancelled) {
          setErrorMsg('Unable to load lecture right now.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadLecture();

    return () => {
      cancelled = true;
    };
  }, [supabase, lectureId]);

  const videoId = useMemo(() => {
    if (!lecture) return null;
    return lecture.youtube_id || extractYouTubeId(lecture.youtube_url);
  }, [lecture]);

  const currentIndex = useMemo(() => {
    if (!lecture) return -1;
    return siblings.findIndex((s) => s.id === lecture.id);
  }, [siblings, lecture]);

  const prevLecture = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextLecture =
    currentIndex >= 0 && currentIndex < siblings.length - 1
      ? siblings[currentIndex + 1]
      : null;

  const topics = splitTopics(lecture?.topics_covered);
  const formattedDate = formatLectureDate(lecture?.created_at);

  return (
    <div className="space-y-6">
      <BlueTopLoader active={loading} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/lectures"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d63ed] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Lectures</span>
        </Link>

        {chapter && (
          <span className="text-xs font-medium text-slate-500">
            Chapter {chapter.order_index || 1}:{' '}
            <strong className="font-semibold text-[#0f172a]">
              {chapter.title}
            </strong>
          </span>
        )}
      </div>

      {loading ? (
        <BlueInlineLoader label="Loading video lesson..." />
      ) : errorMsg || !lecture ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0f172a]">
            {errorMsg || 'Lecture not found'}
          </p>
          <Link
            href="/dashboard/lectures"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Chapters</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
            <div className="aspect-video w-full bg-slate-950 relative">
              {videoId ? (
                <iframe
                  key={`${lecture.id}-${videoId}`}
                  src={buildYouTubeEmbedUrl(videoId)}
                  title={lecture.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                  <Video className="h-9 w-9 mb-2 opacity-60" />
                  <p className="text-sm font-medium text-slate-300">
                    No YouTube video attached to this lecture yet.
                  </p>
                </div>
              )}
            </div>

            <div className="p-5 sm:p-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0f172a]">
                    {currentIndex >= 0 ? `${currentIndex + 1}. ` : ''}
                    {lecture.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span>Al-Khwarizmi Faculty</span>
                    {formattedDate && (
                      <>
                        <span aria-hidden="true">•</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formattedDate}
                        </span>
                      </>
                    )}
                    {lecture.duration && (
                      <>
                        <span aria-hidden="true">•</span>
                        <span className="inline-flex items-center gap-1 text-[#1d63ed] font-medium tabular-nums">
                          <Clock className="h-3.5 w-3.5" />
                          {lecture.duration}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {siblings.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!prevLecture}
                      onClick={() =>
                        prevLecture &&
                        router.push(`/dashboard/lectures/${prevLecture.id}`)
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-[#fafbfc] text-xs font-semibold text-slate-700 hover:border-[#1d63ed] hover:text-[#1d63ed] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      disabled={!nextLecture}
                      onClick={() =>
                        nextLecture &&
                        router.push(`/dashboard/lectures/${nextLecture.id}`)
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {topics.length > 0 && (
                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Topics Covered
                  </p>
                  <ul className="mt-2 space-y-1 pl-4 list-disc marker:text-[#1d63ed]">
                    {topics.map((topic, idx) => (
                      <li
                        key={`${topic}-${idx}`}
                        className="text-sm text-slate-700"
                      >
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {siblings.length > 1 && (
            <div className="bg-white border border-slate-200/90 rounded-2xl divide-y divide-slate-100">
              <div className="px-5 py-3.5 bg-[#fafbfc] rounded-t-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  More in {chapter?.title || 'This Chapter'}
                </p>
              </div>
              {siblings.map((item, idx) => {
                const isCurrent = item.id === lecture.id;
                return (
                  <Link
                    key={item.id}
                    href={`/dashboard/lectures/${item.id}`}
                    className={`px-5 py-3.5 flex items-center justify-between gap-3 transition ${
                      isCurrent
                        ? 'bg-[#eff6ff]/70 text-[#1d63ed]'
                        : 'hover:bg-slate-50 text-[#0f172a]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 bg-white border border-slate-200">
                        {isCurrent ? (
                          <Play className="h-3 w-3 fill-current text-[#1d63ed] ml-0.5" />
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <span className="text-sm font-semibold truncate">
                        {item.title}
                      </span>
                    </div>
                    {item.duration && (
                      <span className="text-xs text-slate-500 tabular-nums shrink-0">
                        {item.duration}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function LecturePlayerPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <BlueTopLoader active={true} />
          <BlueInlineLoader label="Loading video lesson..." />
        </div>
      }
    >
      <LecturePlayerContent />
    </Suspense>
  );
}