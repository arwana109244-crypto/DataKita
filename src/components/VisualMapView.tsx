import { ArrowRight, Eye } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function VisualMapView() {
  const { chapters, openChapter } = useApp();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-xs font-semibold text-blue-700">Pusat Simulator & Diagram</div>
        <h1 className="font-display text-3xl font-bold text-zinc-900">
          Peta Visualisasi Interaktif
        </h1>
        <p className="text-sm text-zinc-600 max-w-2xl">
          Eksplorasi konsep abstrak database secara visual—dari biner 8-bit, stepper normalisasi 3NF, simulasi transaksi ACID, hingga pipeline Data Engineer.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {chapters.map((ch) => (
          <div
            key={ch.id}
            className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                <Eye className="w-3.5 h-3.5 text-blue-600" />
                <span>Bab {String(ch.order).padStart(2, '0')} · {ch.weekLabel}</span>
              </div>
              <h2 className="font-display text-lg font-semibold text-zinc-900">{ch.title}</h2>
              <p className="text-xs text-zinc-600 leading-relaxed">{ch.target}</p>
            </div>

            <button
              type="button"
              onClick={() => openChapter(ch.id, 'visualisasi')}
              className="w-fit inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
            >
              Jalankan Visualisasi
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
