import { Award, CheckCircle2, GraduationCap, LogIn } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';

const TRACK_LABELS: Record<string, string> = {
  none: 'Belum memilih jalur spesialisasi',
  backend: 'Jalur A: Backend Developer',
  dba: 'Jalur B: Database Administrator (DBA)',
  'data-engineer': 'Jalur C: Data Engineer',
};

export function ProgressView() {
  const { chapters, firebaseUser, profile, getChapterProgress, openChapter, setActiveView } =
    useApp();

  const totalLessons = chapters.reduce((s, c) => s + c.lessons.length, 0);
  const completedLessons = chapters.reduce(
    (s, c) => s + getChapterProgress(c.id).completedLessonIds.length,
    0
  );
  const passedQuizzes = chapters.filter((c) => getChapterProgress(c.id).quizPassed).length;
  const scores = chapters
    .map((c) => getChapterProgress(c.id))
    .filter((p) => p.quizAttempts > 0)
    .map((p) => p.quizBestScore);
  const avgScore =
    scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-zinc-900">
            Rapor Progres & Nilai Kuis
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            {firebaseUser && profile
              ? `Akun aktif: ${profile.displayName} (${profile.email}) · Jalur Bab 7: ${
                  TRACK_LABELS[profile.selectedTrack] || TRACK_LABELS.none
                }`
              : 'Masuk dengan akun Google untuk menyimpan progres bacaan, catatan, dan skor kuismu secara permanen.'}
          </p>
        </div>

        {!firebaseUser && (
          <button
            type="button"
            onClick={() => setActiveView('login')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Masuk dengan Google
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.14 }}
          className="bg-white border border-slate-200 rounded-xl p-5"
        >
          <div className="text-xs text-slate-500">Sub-Materi Diselesaikan</div>
          <div className="font-mono text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {completedLessons} / {totalLessons}
          </div>
        </motion.div>
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.14 }}
          className="bg-white border border-slate-200 rounded-xl p-5"
        >
          <div className="text-xs text-slate-500">Kuis Modul Lulus (≥ 70)</div>
          <div className="font-mono text-2xl font-bold text-amber-600 mt-1 tabular-nums">
            {passedQuizzes} / {chapters.length} Bab
          </div>
        </motion.div>
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.14 }}
          className="bg-white border border-slate-200 rounded-xl p-5"
        >
          <div className="text-xs text-slate-500">Rata-Rata Nilai Terbaik</div>
          <div className="font-mono text-2xl font-bold text-blue-700 mt-1 tabular-nums">
            {avgScore} / 100
          </div>
        </motion.div>
      </div>

      {/* Per-Chapter Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-600" />
          <h2 className="font-display font-semibold text-base text-slate-900">
            Rincian Pencapaian Per Bab
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
                <th className="px-6 py-3">Bab</th>
                <th className="px-6 py-3">Materi Selesai</th>
                <th className="px-6 py-3">Tugas Checklist</th>
                <th className="px-6 py-3">Nilai Terbaik Kuis</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 tabular-nums">
              {chapters.map((ch) => {
                const p = getChapterProgress(ch.id);
                return (
                  <tr key={ch.id} className="hover:bg-zinc-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-zinc-900">
                        Bab {ch.order}: {ch.title}
                      </div>
                      <div className="text-xs text-zinc-500">{ch.weekLabel}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-zinc-700">
                      {p.completedLessonIds.length} / {ch.lessons.length}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-zinc-700">
                      {p.completedChecklistIndices.length} / {ch.exerciseChecklist.length}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-zinc-900">
                      {p.quizAttempts > 0 ? `${p.quizBestScore} / 100 (${p.quizAttempts}×)` : 'Belum dikerjakan'}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {p.quizPassed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Lulus
                        </span>
                      ) : (
                        <span className="text-zinc-500">Dalam Proses</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openChapter(ch.id, 'kuis')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        Buka Kuis
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
