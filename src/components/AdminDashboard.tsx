import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Database,
  Film,
  Lock,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  ChapterData,
  LessonSection,
  QuizQuestion,
  SCHEMA_LIMITS,
  VideoResource,
  VideoTimestamp,
  VisualizerType,
} from '../types';
import { buildSafeYoutubeEmbedUrl, extractYoutubeId } from '../lib/firebase';
import { useApp } from '../context/AppContext';

const VISUALIZER_OPTIONS: { value: VisualizerType; label: string }[] = [
  { value: 'none', label: 'Tanpa Simulator Khusus' },
  { value: 'binary-sql', label: 'Bab 1: Biner & Pemilih SQL/NoSQL' },
  { value: 'erd-norm', label: 'Bab 2: ERD & Normalisasi 1NF–3NF' },
  { value: 'setup-wizard', label: 'Bab 3: Asisten Setup & Simulator DBeaver' },
  { value: 'sql-sandbox', label: 'Bab 4: Lab SQL Sandbox (SQLite WASM)' },
  { value: 'acid-btree', label: 'Bab 5: B-Tree Index, ACID & SQL Injection' },
  { value: 'api-flow', label: 'Bab 6: Alur Client–Server REST API' },
  { value: 'career-tracks', label: 'Bab 7: 3 Jalur Karier (Backend/DBA/Data)' },
];

export function AdminDashboard() {
  const {
    firebaseUser,
    isAdmin,
    chapters,
    videos,
    isCloudSeeded,
    seedCurriculumToCloud,
    saveChapter,
    removeChapter,
    saveVideo,
    removeVideo,
    setActiveView,
  } = useApp();

  const [adminTab, setAdminTab] = useState<'chapters' | 'videos'>('chapters');
  const [seeding, setSeeding] = useState(false);

  // Chapter Form State
  const [editingChapter, setEditingChapter] = useState<ChapterData | null>(null);
  const [isNewChapter, setIsNewChapter] = useState(false);
  const [savingChapter, setSavingChapter] = useState(false);
  const [confirmDeleteChapterId, setConfirmDeleteChapterId] = useState<string | null>(null);

  // Video Form State
  const [editingVideo, setEditingVideo] = useState<VideoResource | null>(null);
  const [youtubeInput, setYoutubeInput] = useState('');
  const [isNewVideo, setIsNewVideo] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoFormError, setVideoFormError] = useState<string | null>(null);
  const [confirmDeleteVideoId, setConfirmDeleteVideoId] = useState<string | null>(null);

  // Guard 1: Not signed in or not Admin
  if (!firebaseUser || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-zinc-900">
            Akses Dibatasi — Khusus Admin
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Halaman CRUD Materi dan Video hanya dapat diakses oleh akun berstatus <strong>Admin</strong> yang terverifikasi di server Firestore. Akun Siswa hanya memiliki izin membaca materi dan menyimpan progres belajarnya sendiri.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveView('learn')}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
            >
              Kembali ke Ruang Belajar Siswa
            </button>
            {!firebaseUser && (
              <button
                type="button"
                onClick={() => setActiveView('login')}
                className="px-5 py-2.5 text-xs font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-xl cursor-pointer"
              >
                Masuk Akun
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- Chapter Handlers ---
  const startNewChapter = () => {
    const nextOrder = chapters.length > 0 ? Math.max(...chapters.map((c) => c.order)) + 1 : 1;
    const slug = `bab-${nextOrder}-${Date.now().toString().slice(-4)}`;
    setEditingChapter({
      id: slug,
      order: nextOrder,
      title: 'Judul Bab Baru',
      weekLabel: `Minggu ${nextOrder}`,
      target: 'Target pembelajaran bab baru.',
      summary: 'Ringkasan singkat materi bab ini.',
      visualizerType: 'none',
      isPublished: true,
      lessons: [
        {
          id: `${slug}-1`,
          title: '1. Sub-Materi Pertama',
          content: 'Tuliskan penjelasan materi lengkap dan ramah pemula di sini.',
          analogy: 'Tuliskan analogi sederhana agar mudah dipahami.',
          keyTakeaway: 'Tuliskan poin inti penting.',
          codeExample: '',
          codeLanguage: 'sql',
        },
      ],
      exerciseTitle: 'Latihan Wajib Bab Ini',
      exerciseDescription: 'Jelaskan tugas praktik untuk siswa.',
      exerciseChecklist: ['Langkah latihan pertama'],
      quizQuestions: [
        {
          id: `${slug}-q1`,
          category: 'konsep',
          question: 'Pertanyaan evaluasi pemahaman pertama?',
          options: ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'],
          correctIndex: 0,
          explanation: 'Penjelasan mengapa Pilihan A benar.',
        },
      ],
    });
    setIsNewChapter(true);
  };

  const startEditChapter = (ch: ChapterData) => {
    setEditingChapter(JSON.parse(JSON.stringify(ch)) as ChapterData);
    setIsNewChapter(false);
  };

  const handleSaveChapter = async () => {
    if (!editingChapter) return;
    if (!editingChapter.title.trim()) return;
    setSavingChapter(true);
    try {
      await saveChapter(editingChapter, isNewChapter);
      setEditingChapter(null);
    } finally {
      setSavingChapter(false);
    }
  };

  const addLessonToForm = () => {
    if (!editingChapter || editingChapter.lessons.length >= SCHEMA_LIMITS.MAX_LESSONS) return;
    const idx = editingChapter.lessons.length + 1;
    const newLesson: LessonSection = {
      id: `${editingChapter.id}-l-${Date.now().toString().slice(-4)}`,
      title: `${idx}. Sub-Materi Baru`,
      content: '',
      analogy: '',
      keyTakeaway: '',
      codeExample: '',
      codeLanguage: 'sql',
    };
    setEditingChapter({
      ...editingChapter,
      lessons: [...editingChapter.lessons, newLesson],
    });
  };

  const addQuizToForm = () => {
    if (!editingChapter || editingChapter.quizQuestions.length >= SCHEMA_LIMITS.MAX_QUIZ_QUESTIONS) return;
    const newQ: QuizQuestion = {
      id: `${editingChapter.id}-q-${Date.now().toString().slice(-4)}`,
      category: 'konsep',
      question: 'Pertanyaan baru?',
      options: ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'],
      correctIndex: 0,
      explanation: 'Penjelasan jawaban benar.',
    };
    setEditingChapter({
      ...editingChapter,
      quizQuestions: [...editingChapter.quizQuestions, newQ],
    });
  };

  // --- Video Handlers ---
  const startNewVideo = () => {
    const id = `vid-${Date.now().toString().slice(-6)}`;
    const defaultChapterId = chapters[0]?.id || 'bab-1';
    setEditingVideo({
      id,
      chapterId: defaultChapterId,
      youtubeId: 'S4igMZFCvh8',
      title: '',
      channelName: 'Programmer Zaman Now',
      durationLabel: '15 menit',
      description: '',
      timestamps: [{ label: 'Mulai Materi', seconds: 0 }],
      order: videos.length + 1,
      isPublished: true,
    });
    setYoutubeInput('https://www.youtube.com/watch?v=S4igMZFCvh8');
    setVideoFormError(null);
    setIsNewVideo(true);
  };

  const startEditVideo = (v: VideoResource) => {
    setEditingVideo(JSON.parse(JSON.stringify(v)) as VideoResource);
    setYoutubeInput(`https://www.youtube.com/watch?v=${v.youtubeId}`);
    setVideoFormError(null);
    setIsNewVideo(false);
  };

  const handleSaveVideo = async () => {
    if (!editingVideo) return;
    setVideoFormError(null);
    const parsedId = extractYoutubeId(youtubeInput);
    if (!parsedId) {
      setVideoFormError(
        'URL atau ID YouTube tidak valid. Masukkan tautan YouTube yang benar atau ID 11 karakter.'
      );
      return;
    }
    if (!editingVideo.title.trim()) {
      setVideoFormError('Judul video wajib diisi.');
      return;
    }

    setSavingVideo(true);
    try {
      await saveVideo({ ...editingVideo, youtubeId: parsedId }, isNewVideo);
      setEditingVideo(null);
    } finally {
      setSavingVideo(false);
    }
  };

  const previewYoutubeId = extractYoutubeId(youtubeInput);
  const previewEmbedUrl = previewYoutubeId ? buildSafeYoutubeEmbedUrl(previewYoutubeId, 0) : null;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Cloud Sync Banner */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Lock className="w-3.5 h-3.5" />
            <span>Panel Pengelola Kurikulum (Admin Mode)</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-zinc-900">
            CRUD Materi Bab, Kuis & Video YouTube
          </h1>
          <p className="text-sm text-zinc-600">
            Semua perubahan yang disimpan di sini langsung tersinkron ke akun seluruh Siswa melalui Cloud Firestore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isCloudSeeded && (
            <button
              type="button"
              disabled={seeding}
              onClick={async () => {
                setSeeding(true);
                try {
                  await seedCurriculumToCloud();
                } finally {
                  setSeeding(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl cursor-pointer"
            >
              <Database className="w-4 h-4" />
              {seeding
                ? 'Menyinkronkan...'
                : 'Inisialisasi 7 Bab & 10 Video ke Firestore'}
            </button>
          )}
          {isCloudSeeded && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              Database Firestore Aktif ({chapters.length} Bab · {videos.length} Video)
            </span>
          )}
        </div>
      </div>

      {/* Admin Sub-Navigation */}
      <div className="flex items-center gap-2 p-1 bg-zinc-200/70 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => {
            setAdminTab('chapters');
            setEditingVideo(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            adminTab === 'chapters' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Kelola Bab, Materi & Kuis ({chapters.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setAdminTab('videos');
            setEditingChapter(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            adminTab === 'videos' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
          }`}
        >
          <Film className="w-4 h-4" />
          Kelola Video YouTube ({videos.length})
        </button>
      </div>

      {/* TAB 1: CRUD BAB & MATERI */}
      {adminTab === 'chapters' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chapter List */}
          <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-semibold text-base text-zinc-900">
                Daftar Bab Kurikulum
              </h2>
              <button
                type="button"
                onClick={startNewChapter}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Bab
              </button>
            </div>

            <div className="divide-y divide-zinc-100">
              {chapters.map((ch) => (
                <div key={ch.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-zinc-500 tabular-nums">
                      Bab {ch.order} · {ch.weekLabel} ·{' '}
                      <span className={ch.isPublished ? 'text-emerald-700' : 'text-amber-700'}>
                        {ch.isPublished ? 'Terbit' : 'Draft'}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-zinc-900 truncate">{ch.title}</div>
                    <div className="text-xs text-zinc-500 tabular-nums mt-0.5">
                      {ch.lessons.length} sub-materi · {ch.quizQuestions.length} soal kuis
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditChapter(ch)}
                      className="px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteChapterId === ch.id ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await removeChapter(ch.id);
                          setConfirmDeleteChapterId(null);
                          if (editingChapter?.id === ch.id) setEditingChapter(null);
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                      >
                        Yakin Hapus?
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Hapus ${ch.title}`}
                        onClick={() => setConfirmDeleteChapterId(ch.id)}
                        className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chapter Editor Form */}
          <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6">
            {!editingChapter ? (
              <div className="py-12 text-center text-sm text-zinc-500">
                Pilih salah satu bab di sebelah kiri untuk mengedit materi dan kuisnya, atau klik <strong>Tambah Bab</strong> untuk membuat modul baru.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <h3 className="font-display font-semibold text-lg text-zinc-900">
                    {isNewChapter ? 'Buat Bab Baru' : `Edit Bab ${editingChapter.order}`}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingChapter(null)}
                    className="text-xs text-zinc-500 hover:text-zinc-800 cursor-pointer"
                  >
                    Tutup Editor
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Urutan Bab</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={editingChapter.order}
                      onChange={(e) =>
                        setEditingChapter({ ...editingChapter, order: Number(e.target.value) || 1 })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-medium text-zinc-700 mb-1">Judul Bab</label>
                    <input
                      type="text"
                      maxLength={SCHEMA_LIMITS.TITLE_MAX}
                      value={editingChapter.title}
                      onChange={(e) =>
                        setEditingChapter({ ...editingChapter, title: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Label Minggu</label>
                    <input
                      type="text"
                      maxLength={SCHEMA_LIMITS.WEEK_LABEL_MAX}
                      value={editingChapter.weekLabel}
                      onChange={(e) =>
                        setEditingChapter({ ...editingChapter, weekLabel: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Visualisasi Bab</label>
                    <select
                      value={editingChapter.visualizerType}
                      onChange={(e) =>
                        setEditingChapter({
                          ...editingChapter,
                          visualizerType: e.target.value as VisualizerType,
                        })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                    >
                      {VISUALIZER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="text-xs space-y-3">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Target Belajar</label>
                    <input
                      type="text"
                      maxLength={SCHEMA_LIMITS.TARGET_MAX}
                      value={editingChapter.target}
                      onChange={(e) =>
                        setEditingChapter({ ...editingChapter, target: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Ringkasan Bab</label>
                    <textarea
                      rows={2}
                      maxLength={SCHEMA_LIMITS.SUMMARY_MAX}
                      value={editingChapter.summary}
                      onChange={(e) =>
                        setEditingChapter({ ...editingChapter, summary: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 font-medium text-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingChapter.isPublished}
                      onChange={(e) =>
                        setEditingChapter({ ...editingChapter, isPublished: e.target.checked })
                      }
                      className="rounded accent-blue-600"
                    />
                    Terbitkan agar tampil untuk semua Siswa
                  </label>
                </div>

                {/* Sub-Materi Editor */}
                <div className="pt-3 border-t border-zinc-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900">
                      Sub-Materi ({editingChapter.lessons.length}/{SCHEMA_LIMITS.MAX_LESSONS})
                    </span>
                    <button
                      type="button"
                      onClick={addLessonToForm}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      + Tambah Sub-Materi
                    </button>
                  </div>

                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {editingChapter.lessons.map((l, idx) => (
                      <div
                        key={l.id}
                        className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={l.title}
                            onChange={(e) => {
                              const next = [...editingChapter.lessons];
                              next[idx] = { ...l, title: e.target.value };
                              setEditingChapter({ ...editingChapter, lessons: next });
                            }}
                            className="flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = editingChapter.lessons.filter((_, i) => i !== idx);
                              setEditingChapter({ ...editingChapter, lessons: next });
                            }}
                            className="text-red-600 hover:underline px-2 cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                        <textarea
                          rows={3}
                          placeholder="Isi materi..."
                          value={l.content}
                          onChange={(e) => {
                            const next = [...editingChapter.lessons];
                            next[idx] = { ...l, content: e.target.value };
                            setEditingChapter({ ...editingChapter, lessons: next });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg"
                        />
                        <input
                          type="text"
                          placeholder="Analogi sederhana..."
                          value={l.analogy}
                          onChange={(e) => {
                            const next = [...editingChapter.lessons];
                            next[idx] = { ...l, analogy: e.target.value };
                            setEditingChapter({ ...editingChapter, lessons: next });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Contoh kode SQL/kode (opsional)..."
                          value={l.codeExample || ''}
                          onChange={(e) => {
                            const next = [...editingChapter.lessons];
                            next[idx] = { ...l, codeExample: e.target.value };
                            setEditingChapter({ ...editingChapter, lessons: next });
                          }}
                          className="w-full px-2.5 py-1.5 bg-zinc-950 text-zinc-100 rounded-lg font-mono"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quiz Questions Editor */}
                <div className="pt-3 border-t border-zinc-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900">
                      Soal Kuis Modul ({editingChapter.quizQuestions.length}/
                      {SCHEMA_LIMITS.MAX_QUIZ_QUESTIONS})
                    </span>
                    <button
                      type="button"
                      onClick={addQuizToForm}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      + Tambah Soal Kuis
                    </button>
                  </div>

                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {editingChapter.quizQuestions.map((q, qIdx) => (
                      <div
                        key={q.id}
                        className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-zinc-600">
                            Soal #{qIdx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = editingChapter.quizQuestions.filter(
                                (_, i) => i !== qIdx
                              );
                              setEditingChapter({ ...editingChapter, quizQuestions: next });
                            }}
                            className="text-red-600 hover:underline cursor-pointer"
                          >
                            Hapus Soal
                          </button>
                        </div>
                        <input
                          type="text"
                          value={q.question}
                          onChange={(e) => {
                            const next = [...editingChapter.quizQuestions];
                            next[qIdx] = { ...q, question: e.target.value };
                            setEditingChapter({ ...editingChapter, quizQuestions: next });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg font-medium"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex items-center gap-1.5">
                              <input
                                type="radio"
                                name={`correct-${q.id}`}
                                checked={q.correctIndex === oIdx}
                                onChange={() => {
                                  const next = [...editingChapter.quizQuestions];
                                  next[qIdx] = { ...q, correctIndex: oIdx };
                                  setEditingChapter({ ...editingChapter, quizQuestions: next });
                                }}
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  const nextOpts = [...q.options];
                                  nextOpts[oIdx] = e.target.value;
                                  const next = [...editingChapter.quizQuestions];
                                  next[qIdx] = { ...q, options: nextOpts };
                                  setEditingChapter({ ...editingChapter, quizQuestions: next });
                                }}
                                className="flex-1 px-2 py-1 bg-white border border-zinc-200 rounded"
                              />
                            </div>
                          ))}
                        </div>
                        <input
                          type="text"
                          placeholder="Pembahasan jawaban benar..."
                          value={q.explanation}
                          onChange={(e) => {
                            const next = [...editingChapter.quizQuestions];
                            next[qIdx] = { ...q, explanation: e.target.value };
                            setEditingChapter({ ...editingChapter, quizQuestions: next });
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-200 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingChapter(null)}
                    className="px-4 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={savingChapter}
                    onClick={handleSaveChapter}
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingChapter ? 'Menyimpan...' : 'Simpan Bab ke Database'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CRUD VIDEO YOUTUBE */}
      {adminTab === 'videos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Video List */}
          <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-semibold text-base text-zinc-900">
                Daftar Video YouTube
              </h2>
              <button
                type="button"
                onClick={startNewVideo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Video
              </button>
            </div>

            <div className="divide-y divide-zinc-100">
              {videos.map((v) => {
                const linkedChapter = chapters.find((c) => c.id === v.chapterId);
                return (
                  <div key={v.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-zinc-500">
                        {linkedChapter ? `Bab ${linkedChapter.order}` : v.chapterId} · ID:{' '}
                        {v.youtubeId}
                      </div>
                      <div className="text-sm font-semibold text-zinc-900 truncate">{v.title}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {v.channelName} · {v.timestamps.length} timestamps
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditVideo(v)}
                        className="px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                      >
                        Edit
                      </button>
                      {confirmDeleteVideoId === v.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await removeVideo(v.id);
                            setConfirmDeleteVideoId(null);
                            if (editingVideo?.id === v.id) setEditingVideo(null);
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                        >
                          Yakin Hapus?
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Hapus video ${v.title}`}
                          onClick={() => setConfirmDeleteVideoId(v.id)}
                          className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Video Editor + Live Preview */}
          <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6">
            {!editingVideo ? (
              <div className="py-12 text-center text-sm text-zinc-500">
                Pilih video di sebelah kiri untuk mengedit atau klik <strong>Tambah Video</strong> untuk menautkan video YouTube baru ke bab tertentu.
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <h3 className="font-display font-semibold text-lg text-zinc-900">
                    {isNewVideo ? 'Tambah Video YouTube Baru' : 'Edit Video YouTube'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingVideo(null)}
                    className="text-xs text-zinc-500 hover:text-zinc-800 cursor-pointer"
                  >
                    Tutup Editor
                  </button>
                </div>

                {videoFormError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800">
                    {videoFormError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Tautan atau ID YouTube
                    </label>
                    <input
                      type="text"
                      value={youtubeInput}
                      onChange={(e) => setYoutubeInput(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... atau 11-char ID"
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">
                      Hubungkan ke Bab
                    </label>
                    <select
                      value={editingVideo.chapterId}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, chapterId: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                    >
                      {chapters.map((c) => (
                        <option key={c.id} value={c.id}>
                          Bab {c.order}: {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Judul Video</label>
                  <input
                    type="text"
                    maxLength={SCHEMA_LIMITS.VIDEO_TITLE_MAX}
                    value={editingVideo.title}
                    onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Nama Channel</label>
                    <input
                      type="text"
                      maxLength={SCHEMA_LIMITS.CHANNEL_MAX}
                      value={editingVideo.channelName}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, channelName: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Durasi</label>
                    <input
                      type="text"
                      maxLength={SCHEMA_LIMITS.DURATION_MAX}
                      value={editingVideo.durationLabel}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, durationLabel: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-zinc-700 mb-1">Urutan Tampil</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={editingVideo.order}
                      onChange={(e) =>
                        setEditingVideo({
                          ...editingVideo,
                          order: Number(e.target.value) || 1,
                        })
                      }
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-zinc-700 mb-1">Deskripsi Singkat</label>
                  <textarea
                    rows={2}
                    maxLength={SCHEMA_LIMITS.VIDEO_DESC_MAX}
                    value={editingVideo.description}
                    onChange={(e) =>
                      setEditingVideo({ ...editingVideo, description: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg"
                  />
                </div>

                {/* Timestamps Editor */}
                <div className="space-y-2 pt-2 border-t border-zinc-100">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-900">
                      Daftar Chapter Timestamps
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingVideo.timestamps.length >= SCHEMA_LIMITS.MAX_TIMESTAMPS) return;
                        const nextTs: VideoTimestamp = { label: 'Bagian Baru', seconds: 0 };
                        setEditingVideo({
                          ...editingVideo,
                          timestamps: [...editingVideo.timestamps, nextTs],
                        });
                      }}
                      className="text-blue-600 font-semibold hover:underline cursor-pointer"
                    >
                      + Tambah Timestamp
                    </button>
                  </div>
                  <div className="space-y-2">
                    {editingVideo.timestamps.map((ts, tIdx) => (
                      <div key={tIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={ts.label}
                          placeholder="Label bagian..."
                          onChange={(e) => {
                            const next = [...editingVideo.timestamps];
                            next[tIdx] = { ...ts, label: e.target.value };
                            setEditingVideo({ ...editingVideo, timestamps: next });
                          }}
                          className="flex-1 px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg"
                        />
                        <input
                          type="number"
                          min={0}
                          value={ts.seconds}
                          placeholder="Detik"
                          onChange={(e) => {
                            const next = [...editingVideo.timestamps];
                            next[tIdx] = { ...ts, seconds: Math.max(0, Number(e.target.value) || 0) };
                            setEditingVideo({ ...editingVideo, timestamps: next });
                          }}
                          className="w-24 px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                        />
                        <span className="text-zinc-400">detik</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = editingVideo.timestamps.filter((_, i) => i !== tIdx);
                            setEditingVideo({ ...editingVideo, timestamps: next });
                          }}
                          className="text-red-600 hover:underline cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Video Preview */}
                {previewEmbedUrl && (
                  <div className="space-y-1.5 pt-2 border-t border-zinc-100">
                    <div className="font-semibold text-zinc-700">Pratinjau Video YouTube</div>
                    <div className="aspect-video w-full max-w-md rounded-xl overflow-hidden border border-zinc-200 bg-zinc-950">
                      <iframe
                        src={previewEmbedUrl}
                        title="Pratinjau video YouTube"
                        className="w-full h-full border-0"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-zinc-200 flex justify-between items-center">
                  <label className="inline-flex items-center gap-2 font-medium text-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingVideo.isPublished}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, isPublished: e.target.checked })
                      }
                      className="rounded accent-blue-600"
                    />
                    Terbitkan Video
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingVideo(null)}
                      className="px-4 py-2 font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={savingVideo}
                      onClick={handleSaveVideo}
                      className="inline-flex items-center gap-1.5 px-5 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingVideo ? 'Menyimpan...' : 'Simpan Video'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
