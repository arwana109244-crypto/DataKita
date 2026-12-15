import { useEffect, useState } from 'react';
import { Award, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { ChapterData } from '../types';
import { useApp } from '../context/AppContext';

interface QuizPanelProps {
  chapter: ChapterData;
  onGoNextChapter?: () => void;
}

const CATEGORY_LABEL: Record<string, string> = {
  konsep: 'Pemahaman Konsep',
  'studi-kasus': 'Studi Kasus',
  'debug-sql': 'Analisis Query SQL',
  produksi: 'Skenario Produksi',
};

export function QuizPanel({ chapter, onGoNextChapter }: QuizPanelProps) {
  const { firebaseUser, getChapterProgress, submitQuizScore, setActiveView } = useApp();
  const progress = getChapterProgress(chapter.id);
  const questions = chapter.quizQuestions;

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setLastScore(null);
  }, [chapter.id]);

  if (questions.length === 0) {
    return (
      <div className="p-8 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-600">
        Belum ada soal kuis pada bab ini. Admin dapat menambahkan soal kuis melalui Panel Admin.
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === questions.length;

  const handleSubmit = async () => {
    if (!allAnswered) return;
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const score = Math.round((correct / questions.length) * 100);
    setLastScore(score);
    setSubmitted(true);

    if (firebaseUser) {
      setSubmitting(true);
      try {
        await submitQuizScore(chapter.id, score);
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setLastScore(null);
  };

  const getPredicate = (score: number) => {
    if (score >= 90) return { label: 'Sangat Menguasai', tone: 'text-emerald-700' };
    if (score >= 70) return { label: 'Kompeten (Lulus)', tone: 'text-blue-700' };
    if (score >= 50) return { label: 'Cukup Paham (Ulangi)', tone: 'text-amber-700' };
    return { label: 'Perlu Mengulang Materi', tone: 'text-red-700' };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Question List (65%) */}
      <div className="lg:col-span-8 space-y-5">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={q.id} className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
                <span className="font-mono font-semibold text-zinc-700 tabular-nums">
                  Soal {qIdx + 1} dari {questions.length}
                </span>
                <span>{CATEGORY_LABEL[q.category] || 'Evaluasi'}</span>
              </div>

              <h4 className="font-display font-semibold text-base text-zinc-900 leading-snug">
                {q.question}
              </h4>

              {q.codeSnippet && (
                <pre className="p-3.5 bg-zinc-950 text-zinc-100 rounded-lg font-mono text-xs overflow-x-auto">
                  {q.codeSnippet}
                </pre>
              )}

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  const isTrueOption = q.correctIndex === optIdx;

                  let styleClass =
                    'bg-zinc-50 border-zinc-200 text-zinc-800 hover:bg-zinc-100';
                  if (!submitted && selected) {
                    styleClass = 'bg-blue-50 border-blue-600 text-blue-950 font-medium';
                  } else if (submitted && isTrueOption) {
                    styleClass = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                  } else if (submitted && selected && !isTrueOption) {
                    styleClass = 'bg-red-50 border-red-400 text-red-950';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`w-full text-left px-4 py-3 text-sm rounded-xl border transition-colors flex items-start gap-3 cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      <span className="font-mono text-xs font-semibold mt-0.5 shrink-0">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <p className="font-semibold">
                      {isCorrect
                        ? 'Jawaban Kamu Benar'
                        : `Kurang Tepat — Jawaban benar adalah ${String.fromCharCode(
                            65 + q.correctIndex
                          )}`}
                    </p>
                    <p className="mt-1">{q.explanation}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {!submitted ? (
            <button
              type="button"
              disabled={!allAnswered || submitting}
              onClick={handleSubmit}
              className="px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
            >
              {allAnswered
                ? 'Kumpulkan & Nilai Kuis'
                : `Jawab Semua Soal (${answeredCount}/${questions.length})`}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-zinc-800 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi Kuis untuk Latihan
              </button>
              {onGoNextChapter && lastScore !== null && lastScore >= 70 && (
                <button
                  type="button"
                  onClick={onGoNextChapter}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer"
                >
                  Lanjut ke Bab Berikutnya
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Assessment Summary & Grading Card (35%) */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" />
            <h4 className="font-display font-semibold text-base text-zinc-900">
              Kartu Penilaian Modul
            </h4>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Progres Jawaban</span>
              <span className="font-mono tabular-nums text-slate-700">
                {answeredCount}/{questions.length}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: questions.length > 0 ? answeredCount / questions.length : 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full bg-blue-700 origin-left"
              />
            </div>
          </div>

          {submitted && lastScore !== null ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
            >
              <div className="text-xs text-slate-500">Skor Percobaan Ini</div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {lastScore}
                </span>
                <span className="text-sm text-slate-500">/ 100</span>
              </div>
              <div className={`text-xs font-semibold ${getPredicate(lastScore).tone}`}>
                {getPredicate(lastScore).label}
              </div>
            </motion.div>
          ) : (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Jawab seluruh {questions.length} soal di samping untuk mendapatkan nilai dan pembahasan lengkap. Batas lulus modul adalah skor 70.
              </span>
            </div>
          )}

          <div className="divide-y divide-zinc-100 text-xs">
            <div className="py-2.5 flex justify-between">
              <span className="text-zinc-600">Nilai Terbaik Tersimpan</span>
              <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                {progress.quizBestScore} / 100
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-zinc-600">Nilai Terakhir</span>
              <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                {progress.quizLastScore} / 100
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-zinc-600">Jumlah Percobaan</span>
              <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                {progress.quizAttempts} kali
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-zinc-600">Status Kelulusan</span>
              <span
                className={`font-semibold ${
                  progress.quizPassed ? 'text-emerald-700' : 'text-zinc-500'
                }`}
              >
                {progress.quizPassed ? 'Lulus (≥ 70)' : 'Belum Lulus'}
              </span>
            </div>
          </div>

          {!firebaseUser && (
            <button
              type="button"
              onClick={() => setActiveView('login')}
              className="w-full py-2.5 px-4 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
            >
              Masuk dengan Google agar Nilai Tersimpan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
