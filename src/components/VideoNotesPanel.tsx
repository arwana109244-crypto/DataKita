import { useEffect, useState } from 'react';
import { Clock, PlayCircle, Save, StickyNote } from 'lucide-react';
import { ChapterData, SCHEMA_LIMITS, VideoResource } from '../types';
import { buildSafeYoutubeEmbedUrl } from '../lib/firebase';
import { useApp } from '../context/AppContext';

interface VideoNotesPanelProps {
  chapter: ChapterData;
  videos: VideoResource[];
}

export function VideoNotesPanel({ chapter, videos }: VideoNotesPanelProps) {
  const { firebaseUser, getChapterProgress, saveNotes, setActiveView } = useApp();
  const progress = getChapterProgress(chapter.id);

  const [selectedVideoId, setSelectedVideoId] = useState<string>(videos[0]?.id || '');
  const [startSeconds, setStartSeconds] = useState<number>(0);
  const [notesText, setNotesText] = useState<string>(progress.notes || '');
  const [savingNotes, setSavingNotes] = useState(false);

  useEffect(() => {
    setSelectedVideoId(videos[0]?.id || '');
    setStartSeconds(videos[0]?.timestamps?.[0]?.seconds || 0);
  }, [chapter.id, videos]);

  useEffect(() => {
    setNotesText(progress.notes || '');
  }, [chapter.id, progress.notes]);

  const activeVideo = videos.find((v) => v.id === selectedVideoId) || videos[0];
  const embedUrl = activeVideo
    ? buildSafeYoutubeEmbedUrl(activeVideo.youtubeId, startSeconds)
    : null;

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      await saveNotes(chapter.id, notesText);
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Video Player + Chapter Timestamps (65%) */}
      <div className="lg:col-span-8 space-y-4">
        {videos.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {videos.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelectedVideoId(v.id);
                  setStartSeconds(v.timestamps?.[0]?.seconds || 0);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  activeVideo?.id === v.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span className="truncate max-w-[240px]">{v.title}</span>
              </button>
            ))}
          </div>
        )}

        {activeVideo && embedUrl ? (
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="aspect-video w-full bg-zinc-950">
              <iframe
                key={`${activeVideo.id}-${startSeconds}`}
                src={embedUrl}
                title={activeVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>

            <div className="p-5 space-y-4">
              <div>
                <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
                  <span>{activeVideo.channelName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeVideo.durationLabel}</span>
                </div>
                <h3 className="font-display font-semibold text-lg text-zinc-900 mt-1">
                  {activeVideo.title}
                </h3>
                <p className="text-sm text-zinc-600 mt-1 leading-relaxed">
                  {activeVideo.description}
                </p>
              </div>

              {activeVideo.timestamps.length > 0 && (
                <div className="pt-3 border-t border-zinc-100 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Lompat ke Bagian Materi (Timestamps)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeVideo.timestamps.map((ts, idx) => {
                      const mins = Math.floor(ts.seconds / 60);
                      const secs = ts.seconds % 60;
                      const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
                      return (
                        <button
                          key={`${ts.label}-${idx}`}
                          type="button"
                          onClick={() => setStartSeconds(ts.seconds)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            startSeconds === ts.seconds
                              ? 'bg-blue-50 text-blue-700 border-blue-300'
                              : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                          }`}
                        >
                          <span className="font-mono tabular-nums mr-1.5">{formatted}</span>
                          {ts.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-8 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-600">
            Belum ada video yang ditautkan pada bab ini. Admin dapat menambahkan video YouTube langsung dari Panel Admin.
          </div>
        )}
      </div>

      {/* Right: Personal Study Notes (35%) */}
      <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-amber-600" />
            <h4 className="font-display font-semibold text-base text-zinc-900">
              Catatan Belajar Bab Ini
            </h4>
          </div>
          <span className="text-xs font-mono text-zinc-400 tabular-nums">
            {notesText.length}/{SCHEMA_LIMITS.NOTES_MAX}
          </span>
        </div>

        <p className="text-xs text-zinc-600 leading-relaxed">
          Tulis ringkasan materi, jawaban Latihan Wajib, atau catatan penting dari video di samping.
        </p>

        <textarea
          aria-label="Catatan pribadi siswa"
          rows={11}
          maxLength={SCHEMA_LIMITS.NOTES_MAX}
          value={notesText}
          onChange={(e) => setNotesText(e.target.value)}
          placeholder="Contoh: Perbandingan SQL vs NoSQL untuk 3 aplikasi..."
          className="w-full p-3 text-sm bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
        />

        {firebaseUser ? (
          <button
            type="button"
            disabled={savingNotes}
            onClick={handleSaveNotes}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {savingNotes ? 'Menyimpan...' : 'Simpan Catatan ke Akun'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setActiveView('login')}
            className="w-full py-2.5 px-4 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
          >
            Masuk dengan Google untuk Simpan Catatan
          </button>
        )}
      </div>
    </div>
  );
}
