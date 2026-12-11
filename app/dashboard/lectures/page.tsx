// 'use client';

// import React, { useCallback, useEffect, useMemo, useState } from 'react';
// import {
//   ArrowLeft,
//   BookOpen,
//   Clock,
//   FolderOpen,
//   ImagePlus,
//   Pencil,
//   Play,
//   PlayCircle,
//   Plus,
//   Trash2,
//   Upload,
//   Video,
//   X,
// } from 'lucide-react';
// import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
// import { useDashboardAuth } from '../dashboard-context';
// import { BlueInlineLoader, BlueTopLoader } from '../blue-loader';

// interface Chapter {
//   id: string;
//   chapter_number?: number;
//   title: string;
//   description: string | null;
//   order_index: number;
//   created_at: string;
// }

// interface Lecture {
//   id: string;
//   chapter_id: string | null;
//   title: string;
//   instructor_name?: string | null;
//   duration: string | null;
//   topics_covered: string | null;
//   youtube_url: string | null;
//   youtube_id: string | null;
//   thumbnail_url: string | null;
//   order_index: number;
//   created_at: string;
// }

// function extractYouTubeId(raw?: string | null): string | null {
//   if (!raw) return null;
//   const trimmed = raw.trim();
//   if (!trimmed) return null;

//   if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
//     return trimmed;
//   }

//   try {
//     const url = new URL(
//       trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
//     );
//     const host = url.hostname.replace(/^www\./, '').toLowerCase();

//     if (host === 'youtu.be') {
//       const id = url.pathname.split('/').filter(Boolean)[0];
//       return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
//     }

//     if (
//       host === 'youtube.com' ||
//       host === 'm.youtube.com' ||
//       host === 'music.youtube.com'
//     ) {
//       const vParam = url.searchParams.get('v');
//       if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
//         return vParam;
//       }

//       const parts = url.pathname.split('/').filter(Boolean);
//       const embedIdx = parts.findIndex((p) =>
//         ['embed', 'v', 'shorts', 'live'].includes(p)
//       );
//       if (embedIdx !== -1 && parts[embedIdx + 1]) {
//         const candidate = parts[embedIdx + 1];
//         if (/^[a-zA-Z0-9_-]{11}$/.test(candidate)) {
//           return candidate;
//         }
//       }
//     }
//   } catch {
//     const match = trimmed.match(
//       /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
//     );
//     if (match?.[1]) return match[1];
//   }

//   return null;
// }

// function buildYouTubeThumbnail(videoId: string): string {
//   return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
// }

// function buildYouTubeEmbedUrl(videoId: string, autoplay = true): string {
//   const auto = autoplay ? '1' : '0';
//   return `https://www.youtube.com/embed/${videoId}?autoplay=${auto}&rel=0&modestbranding=1`;
// }

// function splitTopics(raw?: string | null): string[] {
//   if (!raw) return [];
//   return raw
//     .split(/[,;\n]/)
//     .map((t) => t.trim())
//     .filter(Boolean);
// }

// function formatLectureDate(iso?: string | null): string {
//   if (!iso) return '';
//   const date = new Date(iso);
//   if (Number.isNaN(date.getTime())) return '';
//   return date.toLocaleString('en-US', {
//     month: 'short',
//     day: '2-digit',
//     year: 'numeric',
//     hour: '2-digit',
//     minute: '2-digit',
//   });
// }

// export default function LecturesPage() {
//   const { isAdmin } = useDashboardAuth();
//   const supabase = useMemo(() => getSupabaseBrowserClient(), []);

//   const [chapters, setChapters] = useState<Chapter[]>([]);
//   const [lectures, setLectures] = useState<Lecture[]>([]);
//   const [selectedChapterId, setSelectedChapterId] = useState<string | null>(
//     null
//   );
//   const [activeLectureId, setActiveLectureId] = useState<string | null>(null);
//   const [playerOpen, setPlayerOpen] = useState<boolean>(false);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [statusMsg, setStatusMsg] = useState<string>('');

//   // Chapter form state
//   const [showChapterForm, setShowChapterForm] = useState<boolean>(false);
//   const [editingChapterId, setEditingChapterId] = useState<string | null>(
//     null
//   );
//   const [chapterTitle, setChapterTitle] = useState<string>('');
//   const [chapterDesc, setChapterDesc] = useState<string>('');
//   const [savingChapter, setSavingChapter] = useState<boolean>(false);

//   // Lecture form state
//   const [showLectureForm, setShowLectureForm] = useState<boolean>(false);
//   const [editingLectureId, setEditingLectureId] = useState<string | null>(
//     null
//   );
//   const [lectureTitle, setLectureTitle] = useState<string>('');
//   const [lectureInstructor, setLectureInstructor] = useState<string>(
//     'Al-Khwarizmi Faculty'
//   );
//   const [lectureDuration, setLectureDuration] = useState<string>('');
//   const [lectureTopics, setLectureTopics] = useState<string>('');
//   const [lectureYoutubeUrl, setLectureYoutubeUrl] = useState<string>('');
//   const [lectureImageUrl, setLectureImageUrl] = useState<string>('');
//   const [savingLecture, setSavingLecture] = useState<boolean>(false);

//   useEffect(() => {
//     let cancelled = false;

//     async function fetchChaptersAndLectures() {
//       if (!supabase) {
//         await Promise.resolve();
//         if (!cancelled) {
//           setLoading(false);
//         }
//         return;
//       }

//       try {
//         const [chapRes, lecRes] = await Promise.all([
//           supabase
//             .from('chapters')
//             .select('id, title, description, order_index, created_at')
//             .order('order_index', { ascending: true })
//             .order('created_at', { ascending: true }),
//           supabase
//             .from('lectures')
//             .select(
//               'id, chapter_id, title, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, order_index, created_at'
//             )
//             .order('order_index', { ascending: true })
//             .order('created_at', { ascending: true }),
//         ]);

//         if (cancelled) return;

//         if (chapRes.error) {
//           setStatusMsg(chapRes.error.message);
//         } else {
//           setChapters((chapRes.data as Chapter[]) || []);
//         }

//         if (lecRes.error) {
//           setStatusMsg((prev) => prev || lecRes.error!.message);
//         } else {
//           setLectures((lecRes.data as Lecture[]) || []);
//         }
//       } catch (err: unknown) {
//         console.error('Error loading chapters and lectures:', err);
//       } finally {
//         if (!cancelled) {
//           setLoading(false);
//         }
//       }
//     }

//     void fetchChaptersAndLectures();

//     return () => {
//       cancelled = true;
//     };
//   }, [supabase]);

//   const selectedChapter = useMemo(
//     () => chapters.find((c) => c.id === selectedChapterId) || null,
//     [chapters, selectedChapterId]
//   );

//   const chapterLectures = useMemo(() => {
//     if (!selectedChapterId) return [];
//     return lectures.filter((l) => l.chapter_id === selectedChapterId);
//   }, [lectures, selectedChapterId]);

//   const activeLecture = useMemo(() => {
//     if (!activeLectureId) return null;
//     return chapterLectures.find((l) => l.id === activeLectureId) || null;
//   }, [chapterLectures, activeLectureId]);

//   const activeVideoId = useMemo(() => {
//     if (!activeLecture) return null;
//     return (
//       activeLecture.youtube_id || extractYouTubeId(activeLecture.youtube_url)
//     );
//   }, [activeLecture]);

//   const resetChapterForm = useCallback(() => {
//     setEditingChapterId(null);
//     setChapterTitle('');
//     setChapterDesc('');
//     setShowChapterForm(false);
//   }, []);

//   const openEditChapter = useCallback((chap: Chapter) => {
//     setEditingChapterId(chap.id);
//     setChapterTitle(chap.title);
//     setChapterDesc(chap.description || '');
//     setShowChapterForm(true);
//     setStatusMsg('');
//   }, []);

//   const resetLectureForm = useCallback(() => {
//     setEditingLectureId(null);
//     setLectureTitle('');
//     setLectureInstructor('Al-Khwarizmi Faculty');
//     setLectureDuration('');
//     setLectureTopics('');
//     setLectureYoutubeUrl('');
//     setLectureImageUrl('');
//     setShowLectureForm(false);
//   }, []);

//   const openEditLecture = useCallback((lec: Lecture) => {
//     setEditingLectureId(lec.id);
//     setLectureTitle(lec.title);
//     setLectureInstructor(lec.instructor_name || 'Al-Khwarizmi Faculty');
//     setLectureDuration(lec.duration || '');
//     setLectureTopics(lec.topics_covered || '');
//     setLectureYoutubeUrl(lec.youtube_url || lec.youtube_id || '');
//     setLectureImageUrl(lec.thumbnail_url || '');
//     setShowLectureForm(true);
//     setStatusMsg('');
//   }, []);

//   function handleSelectChapter(chapterId: string) {
//     setSelectedChapterId(chapterId);
//     setActiveLectureId(null);
//     setPlayerOpen(false);
//     resetLectureForm();
//     setStatusMsg('');
//   }

//   function handleBackToChapters() {
//     setSelectedChapterId(null);
//     setActiveLectureId(null);
//     setPlayerOpen(false);
//     resetLectureForm();
//     setStatusMsg('');
//   }

//   function handleRunLecture(lec: Lecture) {
//     setActiveLectureId(lec.id);
//     setPlayerOpen(true);
//     setStatusMsg('');
//   }

//   function handleClosePlayer() {
//     setPlayerOpen(false);
//   }

//   function handleImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (!file.type.startsWith('image/')) {
//       setStatusMsg('Please choose a valid image file (PNG, JPG, WEBP, SVG).');
//       return;
//     }

//     if (file.size > 2 * 1024 * 1024) {
//       setStatusMsg('Image file must be smaller than 2 MB.');
//       return;
//     }

//     const reader = new FileReader();
//     reader.onload = () => {
//       if (typeof reader.result === 'string') {
//         setLectureImageUrl(reader.result);
//         setStatusMsg('');
//       }
//     };
//     reader.readAsDataURL(file);
//   }

//   async function handleSaveChapter(e: React.FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     if (!supabase || !isAdmin || !chapterTitle.trim() || savingChapter) return;

//     setSavingChapter(true);
//     setStatusMsg('');

//     const cleanTitle = chapterTitle.trim();
//     const cleanDesc = chapterDesc.trim() || null;

//     if (editingChapterId) {
//       const { data, error } = await supabase
//         .from('chapters')
//         .update({ title: cleanTitle, description: cleanDesc })
//         .eq('id', editingChapterId)
//         .select('id, title, description, order_index, created_at')
//         .single();

//       setSavingChapter(false);
//       if (error) {
//         setStatusMsg(error.message);
//         return;
//       }

//       if (data) {
//         setChapters((prev) =>
//           prev.map((c) => (c.id === editingChapterId ? (data as Chapter) : c))
//         );
//         resetChapterForm();
//       }
//       return;
//     }

//     const nextOrder =
//       chapters.length > 0
//         ? Math.max(...chapters.map((c) => c.order_index || 0)) + 1
//         : 1;

//     const { data, error } = await supabase
//       .from('chapters')
//       .insert({
//         chapter_number: nextOrder,
//         title: cleanTitle,
//         description: cleanDesc,
//         order_index: nextOrder,
//       })
//       .select('id, title, description, order_index, created_at')
//       .single();

//     setSavingChapter(false);
//     if (error) {
//       setStatusMsg(error.message);
//       return;
//     }

//     if (data) {
//       setChapters((prev) => [...prev, data as Chapter]);
//       resetChapterForm();
//     }
//   }

//   async function handleDeleteChapter(chapterId: string) {
//     if (!supabase || !isAdmin) return;
//     const { error } = await supabase
//       .from('chapters')
//       .delete()
//       .eq('id', chapterId);

//     if (!error) {
//       setChapters((prev) => prev.filter((c) => c.id !== chapterId));
//       setLectures((prev) => prev.filter((l) => l.chapter_id !== chapterId));
//       if (selectedChapterId === chapterId) {
//         handleBackToChapters();
//       }
//     }
//   }

//   async function handleSaveLecture(e: React.FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     if (
//       !supabase ||
//       !isAdmin ||
//       !selectedChapterId ||
//       !lectureTitle.trim() ||
//       savingLecture
//     ) {
//       return;
//     }

//     setSavingLecture(true);
//     setStatusMsg('');

//     const cleanTitle = lectureTitle.trim();
//     const cleanInstructor =
//       lectureInstructor.trim() || 'Al-Khwarizmi Faculty';
//     const cleanDuration = lectureDuration.trim() || null;
//     const cleanTopics = lectureTopics.trim();
//     const rawLink = lectureYoutubeUrl.trim();
//     const extractedId = extractYouTubeId(rawLink);
//     const normalizedUrl =
//       rawLink || (extractedId ? `https://youtu.be/${extractedId}` : null);
//     const customImage = lectureImageUrl.trim();
//     const thumbnailUrl =
//       customImage || (extractedId ? buildYouTubeThumbnail(extractedId) : null);

//     if (editingLectureId) {
//       const { data, error } = await supabase
//         .from('lectures')
//         .update({
//           title: cleanTitle,
//           duration: cleanDuration,
//           topics_covered: cleanTopics,
//           youtube_url: normalizedUrl,
//           youtube_id: extractedId,
//           thumbnail_url: thumbnailUrl,
//         })
//         .eq('id', editingLectureId)
//         .select(
//           'id, chapter_id, title, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, order_index, created_at'
//         )
//         .single();

//       setSavingLecture(false);
//       if (error) {
//         setStatusMsg(error.message);
//         return;
//       }

//       if (data) {
//         const updated: Lecture = {
//           ...(data as Lecture),
//           instructor_name: cleanInstructor,
//         };
//         setLectures((prev) =>
//           prev.map((l) => (l.id === editingLectureId ? updated : l))
//         );
//         resetLectureForm();
//       }
//       return;
//     }

//     const nextOrder =
//       chapterLectures.length > 0
//         ? Math.max(...chapterLectures.map((l) => l.order_index || 0)) + 1
//         : 1;

//     const { data, error } = await supabase
//       .from('lectures')
//       .insert({
//         chapter_id: selectedChapterId,
//         title: cleanTitle,
//         duration: cleanDuration,
//         topics_covered: cleanTopics,
//         youtube_url: normalizedUrl,
//         youtube_id: extractedId,
//         thumbnail_url: thumbnailUrl,
//         order_index: nextOrder,
//       })
//       .select(
//         'id, chapter_id, title, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, order_index, created_at'
//       )
//       .single();

//     setSavingLecture(false);
//     if (error) {
//       setStatusMsg(error.message);
//       return;
//     }

//     if (data) {
//       const created: Lecture = {
//         ...(data as Lecture),
//         instructor_name: cleanInstructor,
//       };
//       setLectures((prev) => [...prev, created]);
//       resetLectureForm();
//     }
//   }

//   async function handleDeleteLecture(lectureId: string) {
//     if (!supabase || !isAdmin) return;
//     const { error } = await supabase
//       .from('lectures')
//       .delete()
//       .eq('id', lectureId);

//     if (!error) {
//       setLectures((prev) => prev.filter((l) => l.id !== lectureId));
//       if (activeLectureId === lectureId) {
//         setActiveLectureId(null);
//         setPlayerOpen(false);
//       }
//     }
//   }

//   const previewVideoId = extractYouTubeId(lectureYoutubeUrl);
//   const previewAvatarSrc =
//     lectureImageUrl.trim() ||
//     (previewVideoId ? buildYouTubeThumbnail(previewVideoId) : null);

//   return (
//     <div className="space-y-6">
//       <BlueTopLoader active={loading || savingChapter || savingLecture} />

//       {/* Page Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//         <div>
//           {selectedChapter ? (
//             <button
//               type="button"
//               onClick={handleBackToChapters}
//               className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d63ed] hover:underline mb-2 cursor-pointer"
//             >
//               <ArrowLeft className="h-3.5 w-3.5" />
//               <span>All Chapters</span>
//             </button>
//           ) : (
//             <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1d63ed]">
//               Lectures
//             </p>
//           )}

//           <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0f172a]">
//             {selectedChapter
//               ? `${selectedChapter.order_index || 1}. ${selectedChapter.title}`
//               : 'Course Chapters'}
//           </h1>

//           {selectedChapter?.description && (
//             <p className="text-sm text-slate-600 mt-1">
//               {selectedChapter.description}
//             </p>
//           )}
//         </div>

//         {isAdmin && (
//           <div className="flex items-center gap-2 shrink-0">
//             {!selectedChapter ? (
//               <button
//                 type="button"
//                 onClick={() => {
//                   if (showChapterForm && editingChapterId) {
//                     resetChapterForm();
//                   } else {
//                     setEditingChapterId(null);
//                     setChapterTitle('');
//                     setChapterDesc('');
//                     setShowChapterForm((v) => !v);
//                   }
//                   setStatusMsg('');
//                 }}
//                 className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer"
//               >
//                 <Plus className="h-4 w-4" />
//                 <span>New Chapter</span>
//               </button>
//             ) : (
//               <button
//                 type="button"
//                 onClick={() => {
//                   if (showLectureForm && editingLectureId) {
//                     resetLectureForm();
//                   } else {
//                     setEditingLectureId(null);
//                     setLectureTitle('');
//                     setLectureInstructor('Al-Khwarizmi Faculty');
//                     setLectureDuration('');
//                     setLectureTopics('');
//                     setLectureYoutubeUrl('');
//                     setLectureImageUrl('');
//                     setShowLectureForm((v) => !v);
//                   }
//                   setStatusMsg('');
//                 }}
//                 className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer"
//               >
//                 <Plus className="h-4 w-4" />
//                 <span>Add Lecture</span>
//               </button>
//             )}
//           </div>
//         )}
//       </div>

//       {statusMsg && (
//         <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
//           {statusMsg}
//         </div>
//       )}

//       {/* VIEW 1: CHAPTERS LIST */}
//       {!selectedChapter ? (
//         <>
//           {isAdmin && showChapterForm && (
//             <form
//               onSubmit={handleSaveChapter}
//               className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
//             >
//               <div className="flex items-center justify-between">
//                 <h2 className="text-sm font-bold text-[#0f172a]">
//                   {editingChapterId ? 'Edit Chapter' : 'Create Chapter'}
//                 </h2>
//                 <button
//                   type="button"
//                   onClick={resetChapterForm}
//                   aria-label="Close chapter form"
//                   className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
//                 >
//                   <X className="h-4 w-4" />
//                 </button>
//               </div>

//               <input
//                 required
//                 type="text"
//                 placeholder="Chapter title (e.g. Complex Number)"
//                 value={chapterTitle}
//                 onChange={(e) => setChapterTitle(e.target.value)}
//                 className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
//               />

//               <textarea
//                 rows={2}
//                 placeholder="Short chapter overview (optional)"
//                 value={chapterDesc}
//                 onChange={(e) => setChapterDesc(e.target.value)}
//                 className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
//               />

//               <div className="flex justify-end gap-2">
//                 <button
//                   type="button"
//                   onClick={resetChapterForm}
//                   className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={savingChapter}
//                   className="px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
//                 >
//                   {savingChapter
//                     ? 'Saving...'
//                     : editingChapterId
//                       ? 'Update Chapter'
//                       : 'Save Chapter'}
//                 </button>
//               </div>
//             </form>
//           )}

//           {loading ? (
//             <BlueInlineLoader label="Loading chapters..." />
//           ) : chapters.length === 0 ? (
//             <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
//               <FolderOpen className="h-6 w-6 text-slate-400 mx-auto mb-2" />
//               <p className="text-sm font-semibold text-[#0f172a]">
//                 No chapters added yet
//               </p>
//               <p className="text-xs text-slate-500 mt-1">
//                 {isAdmin
//                   ? 'Click "New Chapter" above to organize your lectures by chapter.'
//                   : 'Chapters will appear here once published.'}
//               </p>
//             </div>
//           ) : (
//             <div className="bg-white border border-slate-200/90 rounded-2xl divide-y divide-slate-200/80">
//               {chapters.map((chap, idx) => {
//                 const count = lectures.filter(
//                   (l) => l.chapter_id === chap.id
//                 ).length;

//                 return (
//                   <div
//                     key={chap.id}
//                     className="p-5 sm:px-6 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition"
//                   >
//                     <button
//                       type="button"
//                       onClick={() => handleSelectChapter(chap.id)}
//                       className="flex items-start sm:items-center gap-4 text-left flex-1 min-w-0 cursor-pointer group"
//                     >
//                       <span className="h-9 w-9 rounded-xl bg-[#eff6ff] text-[#1d63ed] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
//                         {idx + 1}.
//                       </span>

//                       <div className="min-w-0 flex-1">
//                         <div className="flex flex-wrap items-center gap-2.5">
//                           <h2 className="text-base font-bold text-[#0f172a] group-hover:text-[#1d63ed] transition">
//                             {chap.title}
//                           </h2>
//                           <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full tabular-nums">
//                             {count} {count === 1 ? 'lecture' : 'lectures'}
//                           </span>
//                         </div>
//                         {chap.description && (
//                           <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-1">
//                             {chap.description}
//                           </p>
//                         )}
//                       </div>
//                     </button>

//                     {isAdmin && (
//                       <div className="flex items-center gap-1 shrink-0">
//                         <button
//                           type="button"
//                           onClick={() => openEditChapter(chap)}
//                           aria-label="Edit chapter"
//                           className="p-1.5 rounded-lg text-slate-400 hover:text-[#1d63ed] hover:bg-blue-50 transition cursor-pointer"
//                         >
//                           <Pencil className="h-4 w-4" />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => handleDeleteChapter(chap.id)}
//                           aria-label="Delete chapter"
//                           className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
//                         >
//                           <Trash2 className="h-4 w-4" />
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </>
//       ) : (
//         /* VIEW 2: SELECTED CHAPTER — CLICK-TO-RUN VIDEO + CARD LIST */
//         <div className="space-y-5">
//           {isAdmin && showLectureForm && (
//             <form
//               onSubmit={handleSaveLecture}
//               className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
//             >
//               <div className="flex items-center justify-between">
//                 <h2 className="text-sm font-bold text-[#0f172a]">
//                   {editingLectureId
//                     ? `Edit Lecture in ${selectedChapter.title}`
//                     : `Add Lecture to ${selectedChapter.title}`}
//                 </h2>
//                 <button
//                   type="button"
//                   onClick={resetLectureForm}
//                   aria-label="Close lecture form"
//                   className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
//                 >
//                   <X className="h-4 w-4" />
//                 </button>
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//                 <input
//                   required
//                   type="text"
//                   placeholder="Lecture title (e.g. Complex number foundation)"
//                   value={lectureTitle}
//                   onChange={(e) => setLectureTitle(e.target.value)}
//                   className="sm:col-span-2 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
//                 />
//                 <input
//                   type="text"
//                   placeholder="Duration (e.g. 7:38)"
//                   value={lectureDuration}
//                   onChange={(e) => setLectureDuration(e.target.value)}
//                   className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
//                 />
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                 <input
//                   type="text"
//                   placeholder="Instructor / Faculty label (e.g. Al-Khwarizmi Faculty)"
//                   value={lectureInstructor}
//                   onChange={(e) => setLectureInstructor(e.target.value)}
//                   className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
//                 />
//                 <input
//                   type="text"
//                   placeholder="YouTube URL or Video ID (https://youtu.be/...)"
//                   value={lectureYoutubeUrl}
//                   onChange={(e) => setLectureYoutubeUrl(e.target.value)}
//                   className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
//                 />
//               </div>

//               {/* Custom Image URL + File Upload for Circular Card Image */}
//               <div className="rounded-xl border border-slate-200/90 bg-[#fafbfc] p-3.5 space-y-2.5">
//                 <div className="flex flex-wrap items-center justify-between gap-2">
//                   <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f172a]">
//                     <ImagePlus className="h-4 w-4 text-[#1d63ed]" />
//                     <span>Lecture / Avatar Image (optional)</span>
//                   </span>

//                   <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-[#1d63ed] hover:text-[#1d63ed] transition cursor-pointer">
//                     <Upload className="h-3.5 w-3.5" />
//                     <span>Upload Image</span>
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={handleImageFileChange}
//                       className="sr-only"
//                     />
//                   </label>
//                 </div>

//                 <div className="flex items-center gap-3">
//                   <div className="h-12 w-12 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
//                     {previewAvatarSrc ? (
//                       <img
//                         src={previewAvatarSrc}
//                         alt="Lecture preview"
//                         className="h-full w-full object-cover"
//                       />
//                     ) : (
//                       <PlayCircle className="h-5 w-5 text-slate-400" />
//                     )}
//                   </div>

//                   <input
//                     type="text"
//                     placeholder="Paste image URL or upload a file (defaults to YouTube thumbnail)"
//                     value={lectureImageUrl}
//                     onChange={(e) => setLectureImageUrl(e.target.value)}
//                     className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
//                   />

//                   {lectureImageUrl && (
//                     <button
//                       type="button"
//                       onClick={() => setLectureImageUrl('')}
//                       aria-label="Clear custom image"
//                       className="p-2 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
//                     >
//                       <X className="h-4 w-4" />
//                     </button>
//                   )}
//                 </div>
//               </div>

//               <textarea
//                 rows={2}
//                 placeholder="Topics covered (e.g. Foundation of complex number)"
//                 value={lectureTopics}
//                 onChange={(e) => setLectureTopics(e.target.value)}
//                 className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
//               />

//               <div className="flex justify-end gap-2">
//                 <button
//                   type="button"
//                   onClick={resetLectureForm}
//                   className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={savingLecture}
//                   className="px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
//                 >
//                   {savingLecture
//                     ? 'Saving...'
//                     : editingLectureId
//                       ? 'Update Lecture'
//                       : 'Save Lecture'}
//                 </button>
//               </div>
//             </form>
//           )}

//           {/* Active Video Player (runs immediately when a lecture is clicked) */}
//           {playerOpen && activeLecture && (
//             <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
//               <div className="px-5 py-3.5 bg-[#fafbfc] border-b border-slate-200/80 flex items-center justify-between gap-3">
//                 <div className="min-w-0">
//                   <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1d63ed]">
//                     Now Playing • {selectedChapter.title}
//                   </p>
//                   <h2 className="text-base sm:text-lg font-bold text-[#0f172a] truncate">
//                     {activeLecture.title}
//                   </h2>
//                 </div>

//                 <div className="flex items-center gap-2 shrink-0">
//                   {activeLecture.duration && (
//                     <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 px-3 py-1 rounded-full tabular-nums">
//                       <Clock className="h-3.5 w-3.5 text-slate-400" />
//                       {activeLecture.duration}
//                     </span>
//                   )}
//                   <button
//                     type="button"
//                     onClick={handleClosePlayer}
//                     aria-label="Close video player"
//                     className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-[#0f172a] transition cursor-pointer"
//                   >
//                     <X className="h-4 w-4" />
//                   </button>
//                 </div>
//               </div>

//               <div className="aspect-video w-full bg-slate-950 relative">
//                 {activeVideoId ? (
//                   <iframe
//                     key={`${activeLecture.id}-${activeVideoId}`}
//                     src={buildYouTubeEmbedUrl(activeVideoId, true)}
//                     title={activeLecture.title}
//                     className="w-full h-full border-0"
//                     allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
//                     allowFullScreen
//                   />
//                 ) : (
//                   <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
//                     <Video className="h-8 w-8 mb-2 opacity-60" />
//                     <p className="text-xs font-medium text-slate-300">
//                       No YouTube video attached to this lecture yet.
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {loading ? (
//             <BlueInlineLoader label="Loading lectures..." />
//           ) : chapterLectures.length === 0 ? (
//             <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
//               <BookOpen className="h-6 w-6 text-slate-400 mx-auto mb-2" />
//               <p className="text-sm font-semibold text-[#0f172a]">
//                 No lectures in this chapter yet
//               </p>
//               <p className="text-xs text-slate-500 mt-1">
//                 {isAdmin
//                   ? 'Click "Add Lecture" above to attach a video lesson to this chapter.'
//                   : 'Lectures for this chapter will appear here soon.'}
//               </p>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {chapterLectures.map((lec, index) => {
//                 const isPlaying = playerOpen && activeLecture?.id === lec.id;
//                 const lecVideoId =
//                   lec.youtube_id || extractYouTubeId(lec.youtube_url);
//                 const avatarSrc =
//                   lec.thumbnail_url ||
//                   (lecVideoId ? buildYouTubeThumbnail(lecVideoId) : null);
//                 const topics = splitTopics(lec.topics_covered);
//                 const formattedDate = formatLectureDate(lec.created_at);
//                 const instructorLabel =
//                   lec.instructor_name || 'Al-Khwarizmi Faculty';

//                 return (
//                   <div
//                     key={lec.id}
//                     className={`bg-white rounded-2xl border transition px-5 py-5 sm:px-7 flex items-start justify-between gap-4 ${
//                       isPlaying
//                         ? 'border-[#1d63ed] ring-2 ring-[#1d63ed]/15'
//                         : 'border-slate-200/90 hover:border-slate-300'
//                     }`}
//                   >
//                     <div
//                       role="button"
//                       tabIndex={0}
//                       onClick={() => handleRunLecture(lec)}
//                       onKeyDown={(e) => {
//                         if (e.key === 'Enter' || e.key === ' ') {
//                           e.preventDefault();
//                           handleRunLecture(lec);
//                         }
//                       }}
//                       className="flex items-start sm:items-center gap-4 sm:gap-6 flex-1 min-w-0 cursor-pointer group"
//                     >
//                       {/* Index Number ("1:") */}
//                       <span className="text-base sm:text-lg font-bold text-[#0f172a] tabular-nums pt-3 sm:pt-0 shrink-0 w-6">
//                         {index + 1}:
//                       </span>

//                       {/* Circular Image / Avatar with Play Badge */}
//                       <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0">
//                         <div className="h-full w-full rounded-full bg-red-700 border border-slate-200 overflow-hidden flex items-center justify-center">
//                           {avatarSrc ? (
//                             <img
//                               src={avatarSrc}
//                               alt={lec.title}
//                               className="h-full w-full object-cover"
//                             />
//                           ) : (
//                             <span className="text-white font-extrabold text-lg tracking-tight">
//                               AK
//                             </span>
//                           )}
//                         </div>
//                         <span
//                           className={`absolute bottom-0 right-0 h-7 w-7 rounded-full flex items-center justify-center border-2 border-white transition ${
//                             isPlaying
//                               ? 'bg-[#1d63ed] text-white'
//                               : 'bg-blue-50 text-[#1d63ed] group-hover:bg-[#1d63ed] group-hover:text-white'
//                           }`}
//                         >
//                           <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
//                         </span>
//                       </div>

//                       {/* Lecture Title, Topics Covered & Meta Row */}
//                       <div className="min-w-0 flex-1 space-y-1">
//                         <div className="flex flex-wrap items-center gap-2">
//                           <h2 className="text-lg sm:text-[21px] font-bold tracking-tight text-[#0f172a] group-hover:text-[#1d63ed] transition">
//                             {lec.title}
//                           </h2>
//                           {isPlaying && (
//                             <span className="text-[11px] font-semibold text-[#1d63ed] bg-[#eff6ff] px-2.5 py-0.5 rounded-full">
//                               Playing
//                             </span>
//                           )}
//                         </div>

//                         {topics.length > 0 && (
//                           <div className="pt-0.5">
//                             <p className="text-xs sm:text-sm font-medium text-slate-600">
//                               Topics Covered:
//                             </p>
//                             <ul className="mt-1 space-y-0.5 pl-4 list-disc marker:text-slate-400">
//                               {topics.map((topic, tIdx) => (
//                                 <li
//                                   key={`${topic}-${tIdx}`}
//                                   className="text-xs sm:text-sm text-slate-700"
//                                 >
//                                   {topic}
//                                 </li>
//                               ))}
//                             </ul>
//                           </div>
//                         )}

//                         <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1.5 text-xs text-slate-500">
//                           <span>{instructorLabel}</span>
//                           {formattedDate && (
//                             <>
//                               <span aria-hidden="true">•</span>
//                               <span>{formattedDate}</span>
//                             </>
//                           )}
//                           {lec.duration && (
//                             <>
//                               <span aria-hidden="true">•</span>
//                               <span className="inline-flex items-center gap-1 text-[#1d63ed] font-medium tabular-nums">
//                                 <Clock className="h-3.5 w-3.5" />
//                                 {lec.duration}
//                               </span>
//                             </>
//                           )}
//                         </div>
//                       </div>
//                     </div>

//                     {isAdmin && (
//                       <div className="flex items-center gap-1 shrink-0">
//                         <button
//                           type="button"
//                           onClick={() => openEditLecture(lec)}
//                           aria-label="Edit lecture"
//                           className="p-1.5 rounded-lg text-slate-400 hover:text-[#1d63ed] hover:bg-blue-50 transition cursor-pointer"
//                         >
//                           <Pencil className="h-4 w-4" />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => handleDeleteLecture(lec.id)}
//                           aria-label="Delete lecture"
//                           className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
//                         >
//                           <Trash2 className="h-4 w-4" />
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }


'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  FolderOpen,
  ImagePlus,
  Pencil,
  Play,
  PlayCircle,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { getSupabaseBrowserClient } from '@/app/lib/supabase/supabase-browser';
import { useDashboardAuth } from '../dashboard-context';
import { BlueInlineLoader, BlueTopLoader } from '../blue-loader';

interface Chapter {
  id: string;
  chapter_number?: number;
  title: string;
  description: string | null;
  order_index: number;
  created_at: string;
}

interface Lecture {
  id: string;
  chapter_id: string | null;
  title: string;
  instructor_name?: string | null;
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

function buildYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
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

export default function LecturesPage() {
  const router = useRouter();
  const { isAdmin } = useDashboardAuth();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [statusMsg, setStatusMsg] = useState<string>('');

  // Chapter form state
  const [showChapterForm, setShowChapterForm] = useState<boolean>(false);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(
    null
  );
  const [chapterTitle, setChapterTitle] = useState<string>('');
  const [chapterDesc, setChapterDesc] = useState<string>('');
  const [savingChapter, setSavingChapter] = useState<boolean>(false);

  // Lecture form state
  const [showLectureForm, setShowLectureForm] = useState<boolean>(false);
  const [editingLectureId, setEditingLectureId] = useState<string | null>(
    null
  );
  const [lectureTitle, setLectureTitle] = useState<string>('');
  const [lectureInstructor, setLectureInstructor] = useState<string>(
    'Al-Khwarizmi Faculty'
  );
  const [lectureDuration, setLectureDuration] = useState<string>('');
  const [lectureTopics, setLectureTopics] = useState<string>('');
  const [lectureYoutubeUrl, setLectureYoutubeUrl] = useState<string>('');
  const [lectureImageUrl, setLectureImageUrl] = useState<string>('');
  const [savingLecture, setSavingLecture] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchChaptersAndLectures() {
      if (!supabase) {
        await Promise.resolve();
        if (!cancelled) {
          setLoading(false);
        }
        return;
      }

      try {
        const [chapRes, lecRes] = await Promise.all([
          supabase
            .from('chapters')
            .select('id, title, description, order_index, created_at')
            .order('order_index', { ascending: true })
            .order('created_at', { ascending: true }),
          supabase
            .from('lectures')
            .select(
              'id, chapter_id, title, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, order_index, created_at'
            )
            .order('order_index', { ascending: true })
            .order('created_at', { ascending: true }),
        ]);

        if (cancelled) return;

        if (chapRes.error) {
          setStatusMsg(chapRes.error.message);
        } else {
          setChapters((chapRes.data as Chapter[]) || []);
        }

        if (lecRes.error) {
          setStatusMsg((prev) => prev || lecRes.error!.message);
        } else {
          setLectures((lecRes.data as Lecture[]) || []);
        }
      } catch (err: unknown) {
        console.error('Error loading chapters and lectures:', err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchChaptersAndLectures();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  const selectedChapter = useMemo(
    () => chapters.find((c) => c.id === selectedChapterId) || null,
    [chapters, selectedChapterId]
  );

  const chapterLectures = useMemo(() => {
    if (!selectedChapterId) return [];
    return lectures.filter((l) => l.chapter_id === selectedChapterId);
  }, [lectures, selectedChapterId]);

  const resetChapterForm = useCallback(() => {
    setEditingChapterId(null);
    setChapterTitle('');
    setChapterDesc('');
    setShowChapterForm(false);
  }, []);

  const openEditChapter = useCallback((chap: Chapter) => {
    setEditingChapterId(chap.id);
    setChapterTitle(chap.title);
    setChapterDesc(chap.description || '');
    setShowChapterForm(true);
    setStatusMsg('');
  }, []);

  const resetLectureForm = useCallback(() => {
    setEditingLectureId(null);
    setLectureTitle('');
    setLectureInstructor('Al-Khwarizmi Faculty');
    setLectureDuration('');
    setLectureTopics('');
    setLectureYoutubeUrl('');
    setLectureImageUrl('');
    setShowLectureForm(false);
  }, []);

  const openEditLecture = useCallback((lec: Lecture) => {
    setEditingLectureId(lec.id);
    setLectureTitle(lec.title);
    setLectureInstructor(lec.instructor_name || 'Al-Khwarizmi Faculty');
    setLectureDuration(lec.duration || '');
    setLectureTopics(lec.topics_covered || '');
    setLectureYoutubeUrl(lec.youtube_url || lec.youtube_id || '');
    setLectureImageUrl(lec.thumbnail_url || '');
    setShowLectureForm(true);
    setStatusMsg('');
  }, []);

  function handleSelectChapter(chapterId: string) {
    setSelectedChapterId(chapterId);
    resetLectureForm();
    setStatusMsg('');
  }

  function handleBackToChapters() {
    setSelectedChapterId(null);
    resetLectureForm();
    setStatusMsg('');
  }

  function handleOpenLecturePage(lectureId: string) {
    router.push(`/dashboard/lectures/${lectureId}`);
  }

  function handleImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setStatusMsg('Please choose a valid image file (PNG, JPG, WEBP, SVG).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setStatusMsg('Image file must be smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLectureImageUrl(reader.result);
        setStatusMsg('');
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveChapter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase || !isAdmin || !chapterTitle.trim() || savingChapter) return;

    setSavingChapter(true);
    setStatusMsg('');

    const cleanTitle = chapterTitle.trim();
    const cleanDesc = chapterDesc.trim() || null;

    if (editingChapterId) {
      const { data, error } = await supabase
        .from('chapters')
        .update({ title: cleanTitle, description: cleanDesc })
        .eq('id', editingChapterId)
        .select('id, title, description, order_index, created_at')
        .single();

      setSavingChapter(false);
      if (error) {
        setStatusMsg(error.message);
        return;
      }

      if (data) {
        setChapters((prev) =>
          prev.map((c) => (c.id === editingChapterId ? (data as Chapter) : c))
        );
        resetChapterForm();
      }
      return;
    }

    const nextOrder =
      chapters.length > 0
        ? Math.max(...chapters.map((c) => c.order_index || 0)) + 1
        : 1;

    const { data, error } = await supabase
      .from('chapters')
      .insert({
        chapter_number: nextOrder,
        title: cleanTitle,
        description: cleanDesc,
        order_index: nextOrder,
      })
      .select('id, title, description, order_index, created_at')
      .single();

    setSavingChapter(false);
    if (error) {
      setStatusMsg(error.message);
      return;
    }

    if (data) {
      setChapters((prev) => [...prev, data as Chapter]);
      resetChapterForm();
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
        handleBackToChapters();
      }
    }
  }

  async function handleSaveLecture(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (
      !supabase ||
      !isAdmin ||
      !selectedChapterId ||
      !lectureTitle.trim() ||
      savingLecture
    ) {
      return;
    }

    setSavingLecture(true);
    setStatusMsg('');

    const cleanTitle = lectureTitle.trim();
    const cleanInstructor =
      lectureInstructor.trim() || 'Al-Khwarizmi Faculty';
    const cleanDuration = lectureDuration.trim() || null;
    const cleanTopics = lectureTopics.trim();
    const rawLink = lectureYoutubeUrl.trim();
    const extractedId = extractYouTubeId(rawLink);
    const normalizedUrl =
      rawLink || (extractedId ? `https://youtu.be/${extractedId}` : null);
    const customImage = lectureImageUrl.trim();
    const thumbnailUrl =
      customImage || (extractedId ? buildYouTubeThumbnail(extractedId) : null);

    if (editingLectureId) {
      const { data, error } = await supabase
        .from('lectures')
        .update({
          title: cleanTitle,
          duration: cleanDuration,
          topics_covered: cleanTopics,
          youtube_url: normalizedUrl,
          youtube_id: extractedId,
          thumbnail_url: thumbnailUrl,
        })
        .eq('id', editingLectureId)
        .select(
          'id, chapter_id, title, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, order_index, created_at'
        )
        .single();

      setSavingLecture(false);
      if (error) {
        setStatusMsg(error.message);
        return;
      }

      if (data) {
        const updated: Lecture = {
          ...(data as Lecture),
          instructor_name: cleanInstructor,
        };
        setLectures((prev) =>
          prev.map((l) => (l.id === editingLectureId ? updated : l))
        );
        resetLectureForm();
      }
      return;
    }

    const nextOrder =
      chapterLectures.length > 0
        ? Math.max(...chapterLectures.map((l) => l.order_index || 0)) + 1
        : 1;

    const { data, error } = await supabase
      .from('lectures')
      .insert({
        chapter_id: selectedChapterId,
        title: cleanTitle,
        duration: cleanDuration,
        topics_covered: cleanTopics,
        youtube_url: normalizedUrl,
        youtube_id: extractedId,
        thumbnail_url: thumbnailUrl,
        order_index: nextOrder,
      })
      .select(
        'id, chapter_id, title, duration, topics_covered, youtube_url, youtube_id, thumbnail_url, order_index, created_at'
      )
      .single();

    setSavingLecture(false);
    if (error) {
      setStatusMsg(error.message);
      return;
    }

    if (data) {
      const created: Lecture = {
        ...(data as Lecture),
        instructor_name: cleanInstructor,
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
    }
  }

  const previewVideoId = extractYouTubeId(lectureYoutubeUrl);
  const previewAvatarSrc =
    lectureImageUrl.trim() ||
    (previewVideoId ? buildYouTubeThumbnail(previewVideoId) : null);

  return (
    <div className="space-y-6">
      <BlueTopLoader active={loading || savingChapter || savingLecture} />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {selectedChapter ? (
            <button
              type="button"
              onClick={handleBackToChapters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d63ed] hover:underline mb-2 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Chapters</span>
            </button>
          ) : (
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1d63ed]">
              Lectures
            </p>
          )}

          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0f172a]">
            {selectedChapter
              ? `${selectedChapter.order_index || 1}. ${selectedChapter.title}`
              : 'Course Chapters'}
          </h1>

          {selectedChapter?.description && (
            <p className="text-sm text-slate-600 mt-1">
              {selectedChapter.description}
            </p>
          )}
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2 shrink-0">
            {!selectedChapter ? (
              <button
                type="button"
                onClick={() => {
                  if (showChapterForm && editingChapterId) {
                    resetChapterForm();
                  } else {
                    setEditingChapterId(null);
                    setChapterTitle('');
                    setChapterDesc('');
                    setShowChapterForm((v) => !v);
                  }
                  setStatusMsg('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>New Chapter</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (showLectureForm && editingLectureId) {
                    resetLectureForm();
                  } else {
                    setEditingLectureId(null);
                    setLectureTitle('');
                    setLectureInstructor('Al-Khwarizmi Faculty');
                    setLectureDuration('');
                    setLectureTopics('');
                    setLectureYoutubeUrl('');
                    setLectureImageUrl('');
                    setShowLectureForm((v) => !v);
                  }
                  setStatusMsg('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Lecture</span>
              </button>
            )}
          </div>
        )}
      </div>

      {statusMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
          {statusMsg}
        </div>
      )}

      {/* VIEW 1: CHAPTERS LIST */}
      {!selectedChapter ? (
        <>
          {isAdmin && showChapterForm && (
            <form
              onSubmit={handleSaveChapter}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0f172a]">
                  {editingChapterId ? 'Edit Chapter' : 'Create Chapter'}
                </h2>
                <button
                  type="button"
                  onClick={resetChapterForm}
                  aria-label="Close chapter form"
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <input
                required
                type="text"
                placeholder="Chapter title (e.g. Complex Number)"
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
              />

              <textarea
                rows={2}
                placeholder="Short chapter overview (optional)"
                value={chapterDesc}
                onChange={(e) => setChapterDesc(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={resetChapterForm}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingChapter}
                  className="px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {savingChapter
                    ? 'Saving...'
                    : editingChapterId
                      ? 'Update Chapter'
                      : 'Save Chapter'}
                </button>
              </div>
            </form>
          )}

          {loading ? (
            <BlueInlineLoader label="Loading chapters..." />
          ) : chapters.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
              <FolderOpen className="h-6 w-6 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#0f172a]">
                No chapters added yet
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {isAdmin
                  ? 'Click "New Chapter" above to organize your lectures by chapter.'
                  : 'Chapters will appear here once published.'}
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200/90 rounded-2xl divide-y divide-slate-200/80">
              {chapters.map((chap, idx) => {
                const count = lectures.filter(
                  (l) => l.chapter_id === chap.id
                ).length;

                return (
                  <div
                    key={chap.id}
                    className="p-5 sm:px-6 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectChapter(chap.id)}
                      className="flex items-start sm:items-center gap-4 text-left flex-1 min-w-0 cursor-pointer group"
                    >
                      <span className="h-9 w-9 rounded-xl bg-[#eff6ff] text-[#1d63ed] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}.
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="text-base font-bold text-[#0f172a] group-hover:text-[#1d63ed] transition">
                            {chap.title}
                          </h2>
                          <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full tabular-nums">
                            {count} {count === 1 ? 'lecture' : 'lectures'}
                          </span>
                        </div>
                        {chap.description && (
                          <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-1">
                            {chap.description}
                          </p>
                        )}
                      </div>
                    </button>

                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditChapter(chap)}
                          aria-label="Edit chapter"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#1d63ed] hover:bg-blue-50 transition cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteChapter(chap.id)}
                          aria-label="Delete chapter"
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
        </>
      ) : (
        /* VIEW 2: SELECTED CHAPTER — CLICKABLE LECTURE CARDS THAT OPEN DEDICATED PAGE */
        <div className="space-y-5">
          {isAdmin && showLectureForm && (
            <form
              onSubmit={handleSaveLecture}
              className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0f172a]">
                  {editingLectureId
                    ? `Edit Lecture in ${selectedChapter.title}`
                    : `Add Lecture to ${selectedChapter.title}`}
                </h2>
                <button
                  type="button"
                  onClick={resetLectureForm}
                  aria-label="Close lecture form"
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  type="text"
                  placeholder="Lecture title (e.g. Complex number foundation)"
                  value={lectureTitle}
                  onChange={(e) => setLectureTitle(e.target.value)}
                  className="sm:col-span-2 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
                />
                <input
                  type="text"
                  placeholder="Duration (e.g. 7:38)"
                  value={lectureDuration}
                  onChange={(e) => setLectureDuration(e.target.value)}
                  className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Instructor / Faculty label (e.g. Al-Khwarizmi Faculty)"
                  value={lectureInstructor}
                  onChange={(e) => setLectureInstructor(e.target.value)}
                  className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
                />
                <input
                  type="text"
                  placeholder="YouTube URL or Video ID (https://youtu.be/...)"
                  value={lectureYoutubeUrl}
                  onChange={(e) => setLectureYoutubeUrl(e.target.value)}
                  className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
                />
              </div>

              {/* Custom Image URL + File Upload for Circular Card Image */}
              <div className="rounded-xl border border-slate-200/90 bg-[#fafbfc] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f172a]">
                    <ImagePlus className="h-4 w-4 text-[#1d63ed]" />
                    <span>Lecture / Avatar Image (optional)</span>
                  </span>

                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-[#1d63ed] hover:text-[#1d63ed] transition cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                    {previewAvatarSrc ? (
                      <img
                        src={previewAvatarSrc}
                        alt="Lecture preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PlayCircle className="h-5 w-5 text-slate-400" />
                    )}
                  </div>

                  <input
                    type="text"
                    placeholder="Paste image URL or upload a file (defaults to YouTube thumbnail)"
                    value={lectureImageUrl}
                    onChange={(e) => setLectureImageUrl(e.target.value)}
                    className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
                  />

                  {lectureImageUrl && (
                    <button
                      type="button"
                      onClick={() => setLectureImageUrl('')}
                      aria-label="Clear custom image"
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <textarea
                rows={2}
                placeholder="Topics covered (e.g. Foundation of complex number)"
                value={lectureTopics}
                onChange={(e) => setLectureTopics(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#1d63ed]"
              />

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
                  disabled={savingLecture}
                  className="px-4 py-2 rounded-xl bg-[#1d63ed] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {savingLecture
                    ? 'Saving...'
                    : editingLectureId
                      ? 'Update Lecture'
                      : 'Save Lecture'}
                </button>
              </div>
            </form>
          )}

          {loading ? (
            <BlueInlineLoader label="Loading lectures..." />
          ) : chapterLectures.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
              <BookOpen className="h-6 w-6 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#0f172a]">
                No lectures in this chapter yet
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {isAdmin
                  ? 'Click "Add Lecture" above to attach a video lesson to this chapter.'
                  : 'Lectures for this chapter will appear here soon.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {chapterLectures.map((lec, index) => {
                const lecVideoId =
                  lec.youtube_id || extractYouTubeId(lec.youtube_url);
                const avatarSrc =
                  lec.thumbnail_url ||
                  (lecVideoId ? buildYouTubeThumbnail(lecVideoId) : null);
                const topics = splitTopics(lec.topics_covered);
                const formattedDate = formatLectureDate(lec.created_at);
                const instructorLabel =
                  lec.instructor_name || 'Al-Khwarizmi Faculty';

                return (
                  <div
                    key={lec.id}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#1d63ed]/50 transition px-5 py-5 sm:px-7 flex items-start justify-between gap-4"
                  >
                    <Link
                      href={`/dashboard/lectures/${lec.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleOpenLecturePage(lec.id);
                      }}
                      className="flex items-start sm:items-center gap-4 sm:gap-6 flex-1 min-w-0 cursor-pointer group"
                    >
                      {/* Index Number ("1:") */}
                      <span className="text-base sm:text-lg font-bold text-[#0f172a] tabular-nums pt-3 sm:pt-0 shrink-0 w-6">
                        {index + 1}:
                      </span>

                      {/* Circular Image / Avatar with Play Badge */}
                      <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0">
                        <div className="h-full w-full rounded-full bg-red-700 border border-slate-200 overflow-hidden flex items-center justify-center">
                          {avatarSrc ? (
                            <img
                              src={avatarSrc}
                              alt={lec.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-white font-extrabold text-lg tracking-tight">
                              AK
                            </span>
                          )}
                        </div>
                        <span className="absolute bottom-0 right-0 h-7 w-7 rounded-full flex items-center justify-center border-2 border-white bg-blue-50 text-[#1d63ed] group-hover:bg-[#1d63ed] group-hover:text-white transition">
                          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                        </span>
                      </div>

                      {/* Lecture Title, Topics Covered & Meta Row */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <h2 className="text-lg sm:text-[21px] font-bold tracking-tight text-[#0f172a] group-hover:text-[#1d63ed] transition">
                          {lec.title}
                        </h2>

                        {topics.length > 0 && (
                          <div className="pt-0.5">
                            <p className="text-xs sm:text-sm font-medium text-slate-600">
                              Topics Covered:
                            </p>
                            <ul className="mt-1 space-y-0.5 pl-4 list-disc marker:text-slate-400">
                              {topics.map((topic, tIdx) => (
                                <li
                                  key={`${topic}-${tIdx}`}
                                  className="text-xs sm:text-sm text-slate-700"
                                >
                                  {topic}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1.5 text-xs text-slate-500">
                          <span>{instructorLabel}</span>
                          {formattedDate && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span>{formattedDate}</span>
                            </>
                          )}
                          {lec.duration && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span className="inline-flex items-center gap-1 text-[#1d63ed] font-medium tabular-nums">
                                <Clock className="h-3.5 w-3.5" />
                                {lec.duration}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>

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
      )}
    </div>
  );
}