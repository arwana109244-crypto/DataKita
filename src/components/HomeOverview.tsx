import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, PlayCircle, Terminal } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function HomeOverview() {
  const {
    chapters,
    videos,
    firebaseUser,
    isAdmin,
    getChapterProgress,
    openChapter,
    setActiveView,
  } = useApp();

  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const totalLessons = chapters.reduce((acc, c) => acc + c.lessons.length, 0);
  const passedCount = chapters.filter((c) => getChapterProgress(c.id).quizPassed).length;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: EASE_OUT }}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 flex flex-col justify-between space-y-6"
        >
          <div className="space-y-4">
            <div className="text-xs font-semibold text-amber-700">
              Kurikulum Database 12 Minggu · Bahasa Indonesia Santai
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] text-balance">
              Belajar Database dari Nol hingga Siap Kerja dengan{' '}
              <span className="text-blue-700">Praktik Nyata</span>
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Pahami cara kerja biner, perancangan ERD & Normalisasi, kuasai bahasa SQL langsung di sandbox browser, tonton video YouTube terkurasi, dan uji pemahamanmu lewat kuis berpenilaian.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.14 }}
              onClick={() => openChapter(chapters[0]?.id || 'bab-1', 'materi')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mulai Belajar Bab 1
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.14 }}
              onClick={() => setActiveView('sql-lab')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Terminal className="w-4 h-4 text-blue-700" />
              Buka Lab SQL
            </motion.button>
            {!firebaseUser && (
              <button
                type="button"
                onClick={() => setActiveView('login')}
                className="px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-700 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Masuk Akun
              </button>
            )}
            {isAdmin && (
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.14 }}
                onClick={() => setActiveView('admin')}
                className="px-5 py-3 text-sm font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Kelola Materi (Admin)
              </motion.button>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.06, ease: EASE_OUT }}
          className="lg:col-span-6"
        >
          <div className="h-full min-h-[300px] bg-slate-900 border border-slate-200 rounded-2xl overflow-hidden flex items-center justify-center">
            {!heroImgFailed ? (
              <img
                src={`${import.meta.env.BASE_URL}src/assets/images/hero_database_illustration_1797329095118.jpg`}
                alt="Ilustrasi studio belajar database modern dengan tabel relasional dan grafik analitik"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-8 text-center space-y-2 text-white">
                <BookOpen className="w-10 h-10 text-amber-400 mx-auto" />
                <p className="font-display font-semibold text-lg">
                  Studio Belajar Interaktif DataKita
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {/* 4-Column KPI / Curriculum Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Kurikulum',
            value: `${chapters.length} Bab`,
            sub: 'Minggu 1 hingga Minggu 12',
            tone: 'text-slate-900',
          },
          {
            label: 'Materi Terstruktur',
            value: `${totalLessons} Topik`,
            sub: 'Lengkap dengan analogi & kode',
            tone: 'text-blue-700',
          },
          {
            label: 'Video YouTube Terkurasi',
            value: `${videos.length} Video`,
            sub: 'Ditonton langsung per bab',
            tone: 'text-amber-600',
          },
          {
            label: 'Modul Lulus Kuis',
            value: `${passedCount}/${chapters.length}`,
            sub: firebaseUser ? 'Tersinkron ke akunmu' : 'Masuk untuk simpan skor',
            tone: passedCount > 0 ? 'text-emerald-700' : 'text-slate-900',
          },
        ].map((kpi, index) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.08 + index * 0.04, ease: EASE_OUT }}
            whileHover={{ y: -2 }}
            className="bg-white border border-slate-200 rounded-xl p-5 transition-colors hover:border-slate-300"
          >
            <div className="text-xs text-slate-500">{kpi.label}</div>
            <div className={`font-mono text-2xl font-bold mt-1 tabular-nums ${kpi.tone}`}>
              {kpi.value}
            </div>
            <div className="text-xs text-slate-600 mt-1">{kpi.sub}</div>
          </motion.div>
        ))}
      </section>

      {/* 7-Chapter Roadmap Cards */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Peta Kurikulum Lengkap (Bab 1 – Bab {chapters.length})
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Klik bab mana saja untuk langsung membaca materi, membuka visualisasi interaktif, menonton video, atau mengerjakan kuis.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {chapters.map((ch, idx) => {
            const prog = getChapterProgress(ch.id);
            const chVideos = videos.filter((v) => v.chapterId === ch.id);
            return (
              <motion.div
                key={ch.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.28,
                  delay: Math.min(idx * 0.04, 0.24),
                  ease: EASE_OUT,
                }}
                whileHover={{ y: -3 }}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 hover:border-blue-400 hover:shadow-md hover:shadow-slate-900/5 transition-all duration-150"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono font-semibold text-blue-700 tabular-nums">
                      Bab {String(ch.order).padStart(2, '0')} · {ch.weekLabel}
                    </span>
                    {prog.quizPassed && (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Lulus ({prog.quizBestScore})
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug">
                    {ch.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{ch.summary}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="text-xs text-slate-500 tabular-nums">
                    {ch.lessons.length} materi · {chVideos.length} video · {ch.quizQuestions.length} kuis
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => openChapter(ch.id, 'materi')}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Buka Materi
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => openChapter(ch.id, 'video')}
                      className="inline-flex items-center gap-1 py-2 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <PlayCircle className="w-3.5 h-3.5 text-amber-600" />
                      Video
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => openChapter(ch.id, 'kuis')}
                      className="py-2 px-3 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Kuis
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
