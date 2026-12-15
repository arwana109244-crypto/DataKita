import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckSquare,
  ChevronRight,
  Code2,
  Eye,
  GraduationCap,
  Lightbulb,
  Menu,
  PlayCircle,
  Square,
  Terminal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChapterData, VisualizerType, WorkspaceTab } from '../types';
import { useApp } from '../context/AppContext';
import { Bab1Visualizer } from './visualizers/Bab1Visualizer';
import { Bab2Visualizer } from './visualizers/Bab2Visualizer';
import { Bab3Visualizer } from './visualizers/Bab3Visualizer';
import { Bab5Visualizer } from './visualizers/Bab5Visualizer';
import { Bab6Visualizer } from './visualizers/Bab6Visualizer';
import { Bab7Visualizer } from './visualizers/Bab7Visualizer';
import { SqlSandbox } from './visualizers/SqlSandbox';
import { VideoNotesPanel } from './VideoNotesPanel';
import { QuizPanel } from './QuizPanel';

const CHAPTER_ILLUSTRATIONS: Record<string, { src: string; alt: string }> = {
  'bab-1': {
    src: `${import.meta.env.BASE_URL}src/assets/images/concept_binary_storage_1797329094350.jpg`,
    alt: 'Ilustrasi konsep penyimpanan biner 0 dan 1 ke SSD dan Cloud Storage',
  },
  'bab-2': {
    src: `${import.meta.env.BASE_URL}src/assets/images/concept_erd_blueprint_1797329094939.jpg`,
    alt: 'Ilustrasi relasi antar tabel ERD dengan Primary Key dan Foreign Key',
  },
  'bab-5': {
    src: `${import.meta.env.BASE_URL}src/assets/images/concept_acid_vault_1797329096932.jpg`,
    alt: 'Ilustrasi brankas transaksi ACID dan percabangan B-Tree Index',
  },
  'bab-7': {
    src: `${import.meta.env.BASE_URL}src/assets/images/concept_career_paths_1797329097574.jpg`,
    alt: 'Ilustrasi tiga jalur karier spesialisasi: Backend, DBA, dan Data Engineer',
  },
};

function renderVisualizer(type: VisualizerType, chapterId: string) {
  switch (type) {
    case 'binary-sql':
      return <Bab1Visualizer />;
    case 'erd-norm':
      return <Bab2Visualizer />;
    case 'setup-wizard':
      return <Bab3Visualizer />;
    case 'sql-sandbox':
      return <SqlSandbox chapterId={chapterId} />;
    case 'acid-btree':
      return <Bab5Visualizer />;
    case 'api-flow':
      return <Bab6Visualizer />;
    case 'career-tracks':
      return <Bab7Visualizer />;
    default:
      return (
        <div className="p-6 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-600">
          Bab ini tidak menggunakan simulator khusus—kamu dapat langsung membuka tab Lab SQL atau Video untuk praktik.
        </div>
      );
  }
}

export function LearningWorkspace() {
  const {
    chapters,
    videos,
    activeChapterId,
    setActiveChapterId,
    activeTab,
    setActiveTab,
    getChapterProgress,
    toggleLessonComplete,
    toggleChecklistItem,
    firebaseUser,
    setActiveView,
  } = useApp();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [failedImgIds, setFailedImgIds] = useState<Record<string, boolean>>({});

  const currentIdx = Math.max(
    0,
    chapters.findIndex((c) => c.id === activeChapterId)
  );
  const chapter: ChapterData | undefined = chapters[currentIdx] || chapters[0];

  if (!chapter) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center text-sm text-zinc-600">
        Belum ada bab materi tersedia.
      </div>
    );
  }

  const chapterVideos = videos.filter((v) => v.chapterId === chapter.id);
  const progress = getChapterProgress(chapter.id);
  const prevChapter = currentIdx > 0 ? chapters[currentIdx - 1] : null;
  const nextChapter = currentIdx < chapters.length - 1 ? chapters[currentIdx + 1] : null;
  const illustration = CHAPTER_ILLUSTRATIONS[chapter.id];

  const tabs: { id: WorkspaceTab; label: string; icon: typeof BookOpen }[] = [
    { id: 'materi', label: 'Materi Lengkap', icon: BookOpen },
    { id: 'visualisasi', label: 'Visualisasi', icon: Eye },
    { id: 'sql', label: 'Lab SQL', icon: Terminal },
    { id: 'video', label: 'Video & Catatan', icon: PlayCircle },
    { id: 'kuis', label: 'Kuis Modul', icon: GraduationCap },
  ];

  const renderSidebarList = () => (
    <nav aria-label="Daftar Bab Kurikulum" className="space-y-1">
      {chapters.map((ch) => {
        const chProg = getChapterProgress(ch.id);
        const totalLessons = ch.lessons.length || 1;
        const doneCount = chProg.completedLessonIds.length;
        const isActive = ch.id === chapter.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => {
              setActiveChapterId(ch.id);
              setMobileDrawerOpen(false);
            }}
            className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer ${
              isActive
                ? 'bg-blue-50 border-blue-200 text-blue-950'
                : 'bg-transparent border-transparent hover:bg-zinc-100 text-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
              <span className="font-mono tabular-nums">
                Bab {String(ch.order).padStart(2, '0')}
              </span>
              <span className="font-mono tabular-nums">
                {doneCount}/{totalLessons}
                {chProg.quizPassed ? ' · Lulus' : ''}
              </span>
            </div>
            <div className="text-sm font-semibold mt-0.5 leading-snug">{ch.title}</div>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Mobile Sidebar Toggle */}
        <div className="w-full lg:hidden flex items-center justify-between bg-white border border-zinc-200 rounded-xl px-4 py-3">
          <div className="text-sm font-semibold text-zinc-900 truncate">
            Bab {chapter.order}. {chapter.title}
          </div>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 rounded-lg cursor-pointer shrink-0"
          >
            {mobileDrawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            Daftar Bab
          </button>
        </div>

        {mobileDrawerOpen && (
          <div className="w-full lg:hidden bg-white border border-zinc-200 rounded-xl p-3">
            {renderSidebarList()}
          </div>
        )}

        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 bg-white border border-slate-200 rounded-2xl p-4 sticky top-24">
          <div className="px-2 pb-3 mb-2 border-b border-slate-100">
            <h2 className="font-display font-semibold text-sm text-slate-900">
              Peta Kurikulum
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {chapters.length} Modul Terstruktur
            </p>
          </div>
          {renderSidebarList()}
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6 w-full">
          {/* Chapter Header */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-mono font-semibold text-blue-700 tabular-nums">
                Bab {String(chapter.order).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{chapter.weekLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {chapter.lessons.length} sub-materi · {chapterVideos.length} video ·{' '}
                {chapter.quizQuestions.length} soal kuis
              </span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
              <div className={illustration && !failedImgIds[chapter.id] ? 'xl:col-span-8 space-y-2' : 'xl:col-span-12 space-y-2'}>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 text-balance">
                  {chapter.title}
                </h1>
                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-3xl">
                  {chapter.summary}
                </p>
                <div className="pt-1 text-xs text-zinc-700">
                  <span className="font-semibold text-zinc-900">Target Belajar: </span>
                  {chapter.target}
                </div>
              </div>

              {illustration && !failedImgIds[chapter.id] && (
                <div className="xl:col-span-4">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-zinc-200 bg-zinc-50">
                    <img
                      src={illustration.src}
                      alt={illustration.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImgIds((prev) => ({ ...prev, [chapter.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Segmented Tab Bar with Smooth Shared Indicator */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`relative inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="workspace-tab-active"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 bg-slate-900 rounded-xl"
                      />
                    )}
                    <Icon className={`relative z-10 w-3.5 h-3.5 ${active ? 'text-amber-400' : ''}`} />
                    <span className="relative z-10">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content with Smooth Cross-Fade */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${chapter.id}-${activeTab}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'materi' && (
                <div className="space-y-6">
              {chapter.lessons.map((lesson) => {
                const isDone = progress.completedLessonIds.includes(lesson.id);
                return (
                  <article
                    key={lesson.id}
                    className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-zinc-900">
                        {lesson.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          if (!firebaseUser) {
                            setActiveView('login');
                            return;
                          }
                          void toggleLessonComplete(chapter.id, lesson.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isDone
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {isDone ? 'Selesai Dibaca' : 'Tandai Selesai'}
                      </button>
                    </div>

                    <p className="text-[15px] text-zinc-700 leading-[1.7] max-w-[75ch]">
                      {lesson.content}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                      <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>Analogi Sederhana</span>
                        </div>
                        <p className="text-xs text-amber-950 leading-relaxed">{lesson.analogy}</p>
                      </div>

                      <div className="p-4 bg-blue-50/60 border border-blue-200/80 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
                          <Check className="w-3.5 h-3.5" />
                          <span>Inti Penting</span>
                        </div>
                        <p className="text-xs text-blue-950 leading-relaxed">
                          {lesson.keyTakeaway}
                        </p>
                      </div>
                    </div>

                    {lesson.codeExample && (
                      <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                        <div className="px-4 py-2 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Code2 className="w-3.5 h-3.5" />
                            Contoh Kode ({lesson.codeLanguage?.toUpperCase() || 'SQL'})
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('sql')}
                            className="text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
                          >
                            Coba di Lab SQL
                          </button>
                        </div>
                        <pre className="p-4 font-mono text-xs text-zinc-100 overflow-x-auto leading-relaxed">
                          {lesson.codeExample}
                        </pre>
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Latihan Wajib Card */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4">
                <div>
                  <span className="text-xs font-semibold text-emerald-700">
                    Tugas Praktik Modul
                  </span>
                  <h3 className="font-display text-lg font-semibold text-zinc-900 mt-0.5">
                    {chapter.exerciseTitle}
                  </h3>
                  <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                    {chapter.exerciseDescription}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  {chapter.exerciseChecklist.map((item, idx) => {
                    const checked = progress.completedChecklistIndices.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (!firebaseUser) {
                            setActiveView('login');
                            return;
                          }
                          void toggleChecklistItem(chapter.id, idx);
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-colors cursor-pointer ${
                          checked
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-800 hover:bg-zinc-100'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
                        )}
                        <span className="text-sm leading-snug">{item}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('visualisasi')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                  >
                    Buka Visualisasi Bab Ini
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('video')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
                  >
                    Tonton Video Penjelasan
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('kuis')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg cursor-pointer"
                  >
                    Kerjakan Kuis Akhir Bab
                  </button>
                </div>
              </div>
                </div>
              )}

              {activeTab === 'visualisasi' && renderVisualizer(chapter.visualizerType, chapter.id)}

              {activeTab === 'sql' && <SqlSandbox chapterId={chapter.id} />}

              {activeTab === 'video' && (
                <VideoNotesPanel chapter={chapter} videos={chapterVideos} />
              )}

              {activeTab === 'kuis' && (
                <QuizPanel
                  chapter={chapter}
                  onGoNextChapter={
                    nextChapter ? () => setActiveChapterId(nextChapter.id) : undefined
                  }
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Chapter Navigation */}
          <div className="flex items-center justify-between gap-4 pt-2">
            {prevChapter ? (
              <button
                type="button"
                onClick={() => {
                  setActiveChapterId(prevChapter.id);
                  setActiveTab('materi');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Bab {prevChapter.order}: {prevChapter.title}
              </button>
            ) : (
              <div />
            )}

            {nextChapter && (
              <button
                type="button"
                onClick={() => {
                  setActiveChapterId(nextChapter.id);
                  setActiveTab('materi');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-xl cursor-pointer"
              >
                Bab {nextChapter.order}: {nextChapter.title}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
