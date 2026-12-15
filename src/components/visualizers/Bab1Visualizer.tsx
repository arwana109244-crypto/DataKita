import { useState } from 'react';
import { Binary, Database, HardDrive, Layers } from 'lucide-react';

const APP_SCENARIOS = [
  {
    id: 'kasir',
    label: 'Kasir & Akuntansi Keuangan',
    recommended: 'PostgreSQL / MySQL (SQL Relasional)',
    category: 'Relasional (SQL)',
    reason:
      'Membutuhkan skema tabel konsisten, Foreign Key antar struk dan produk, serta transaksi ACID agar saldo dan stok tidak pernah selisih.',
    alternative: 'SQLite untuk aplikasi kasir desktop/offline tunggal.',
  },
  {
    id: 'cache',
    label: 'Sesi Login & Antrean Kilat',
    recommended: 'Redis (NoSQL Key-Value)',
    category: 'NoSQL Key-Value',
    reason:
      'Menyimpan data pasangan kunci-nilai langsung di RAM (in-memory) sehingga baca-tulis berlangsung dalam sub-milidetik dengan fitur kedaluwarsa otomatis (TTL).',
    alternative: 'Memcached untuk caching sederhana.',
  },
  {
    id: 'katalog',
    label: 'Katalog Produk dengan Atribut Beragam',
    recommended: 'MongoDB (NoSQL Dokumen)',
    category: 'NoSQL Dokumen',
    reason:
      'Spesifikasi laptop (RAM, prosesor) berbeda jauh dengan baju (ukuran, bahan). Format dokumen mirip JSON membuat struktur tiap item fleksibel.',
    alternative: 'PostgreSQL dengan kolom JSONB jika masih butuh join transaksi ketat.',
  },
  {
    id: 'sosial',
    label: 'Jejaring Pertemanan & Rekomendasi',
    recommended: 'Neo4j (NoSQL Grafik)',
    category: 'NoSQL Grafik',
    reason:
      'Menelusuri hubungan bertingkat ("teman dari temannya teman") jauh lebih cepat dan alami menggunakan node & edge dibanding JOIN tabel berulang.',
    alternative: 'PostgreSQL Recursive CTE untuk graf skala kecil-menengah.',
  },
  {
    id: 'iot',
    label: 'Log Sensor IoT Jutaan Baris/Detik',
    recommended: 'Apache Cassandra (NoSQL Kolom Lebar)',
    category: 'NoSQL Kolom Lebar',
    reason:
      'Dirancang untuk menampung penulisan data bervolume raksasa secara terdistribusi di banyak server tanpa satu titik kegagalan.',
    alternative: 'TimescaleDB untuk analitik deret waktu berbasis SQL.',
  },
];

export function Bab1Visualizer() {
  const [sampleText, setSampleText] = useState('DATA');
  const [selectedScenario, setSelectedScenario] = useState(APP_SCENARIOS[0]);
  const [rawMode, setRawMode] = useState<'data' | 'informasi'>('data');

  const safeChars = sampleText.slice(0, 12).split('');
  const totalBytes = safeChars.length;
  const totalBits = totalBytes * 8;

  return (
    <div className="space-y-8">
      {/* 1. Simulator Bit & Byte */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Binary className="w-5 h-5 text-blue-600" />
              <h3 className="font-display font-semibold text-lg text-zinc-900">
                Simulator Biner: Bagaimana Komputer Menyimpan Teks
              </h3>
            </div>
            <span className="text-xs font-mono text-zinc-500 tabular-nums">
              {totalBytes} Byte · {totalBits} Bit
            </span>
          </div>

          <div className="space-y-2">
            <label htmlFor="binary-input" className="block text-xs font-medium text-zinc-600">
              Ketik teks pendek (maksimal 12 karakter) untuk melihat wujud 8-bit ASCII-nya:
            </label>
            <input
              id="binary-input"
              type="text"
              maxLength={12}
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Contoh: SQL123"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {safeChars.length === 0 ? (
              <p className="col-span-full text-sm text-zinc-500">
                Ketik minimal satu huruf di atas untuk melihat representasi Bit dan Byte-nya.
              </p>
            ) : (
              safeChars.map((ch, idx) => {
                const code = ch.charCodeAt(0);
                const bits = code.toString(2).padStart(8, '0').slice(-8);
                return (
                  <div
                    key={`${ch}-${idx}`}
                    className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-base font-bold text-zinc-900">
                        {ch === ' ' ? '(Spasi)' : ch}
                      </span>
                      <span className="text-xs font-mono text-zinc-500 tabular-nums">
                        ASCII {code}
                      </span>
                    </div>
                    <div className="flex gap-0.5 font-mono text-xs tabular-nums">
                      {bits.split('').map((b, bIdx) => (
                        <span
                          key={bIdx}
                          className={`flex-1 text-center py-1 rounded ${
                            b === '1'
                              ? 'bg-blue-600 text-white font-semibold'
                              : 'bg-white text-zinc-500 border border-zinc-200'
                          }`}
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Zone: Data vs Informasi & Evolusi Storage */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600" />
                <h4 className="font-display font-semibold text-base text-zinc-900">
                  Data vs Informasi
                </h4>
              </div>
              <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setRawMode('data')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rawMode === 'data' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
                  }`}
                >
                  Data Mentah
                </button>
                <button
                  type="button"
                  onClick={() => setRawMode('informasi')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rawMode === 'informasi' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
                  }`}
                >
                  Informasi
                </button>
              </div>
            </div>

            {rawMode === 'data' ? (
              <div className="space-y-2 text-xs font-mono bg-zinc-50 p-3.5 rounded-lg border border-zinc-200 text-zinc-700 tabular-nums">
                <div>('Kopi Susu', 18000, '08:12')</div>
                <div>('Kopi Susu', 18000, '08:19')</div>
                <div>('Roti Tawar', 16500, '08:25')</div>
                <div>('Kopi Susu', 18000, '08:41')</div>
                <p className="font-sans text-zinc-500 pt-1">
                  Masih berupa catatan mentah per struk—belum terlihat produk mana yang harus segera ditambah stoknya.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 bg-emerald-50/70 p-3.5 rounded-lg border border-emerald-200 text-xs text-emerald-950">
                <div className="font-semibold">Ringkasan Pukul 08:00–09:00</div>
                <div className="flex justify-between font-mono tabular-nums">
                  <span>1. Kopi Susu</span>
                  <span>3 terjual · Rp54.000</span>
                </div>
                <div className="flex justify-between font-mono tabular-nums">
                  <span>2. Roti Tawar</span>
                  <span>1 terjual · Rp16.500</span>
                </div>
                <p className="text-emerald-800 pt-1">
                  Keputusan: Siapkan stok bahan Kopi Susu lebih banyak sebelum jam 8 pagi!
                </p>
              </div>
            )}
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-amber-600" />
              <h4 className="font-display font-semibold text-base text-zinc-900">
                Perbandingan Media Simpan
              </h4>
            </div>
            <div className="space-y-2 text-xs text-zinc-700">
              <div className="flex items-center justify-between py-1.5 border-b border-zinc-100">
                <span className="font-medium">HDD (Piringan Magnetik)</span>
                <span className="font-mono text-zinc-500 tabular-nums">~120 MB/s · Murah</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-zinc-100">
                <span className="font-medium">SSD NVMe (Chip Flash)</span>
                <span className="font-mono text-blue-700 tabular-nums">~3.500+ MB/s · Database Utama</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-medium">Cloud Storage (Terdistribusi)</span>
                <span className="font-mono text-emerald-700 tabular-nums">Replikasi Multi-Zona</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Peta Pemilih SQL vs NoSQL */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Database className="w-5 h-5 text-blue-600" />
          <h3 className="font-display font-semibold text-lg text-zinc-900">
            Asisten Peta Jenis Database: SQL vs NoSQL
          </h3>
        </div>
        <p className="text-sm text-zinc-600">
          Pilih contoh kasus aplikasi di bawah ini untuk melihat jenis database mana yang paling cocok beserta alasannya:
        </p>

        <div className="flex flex-wrap gap-2">
          {APP_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelectedScenario(sc)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedScenario.id === sc.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>

        <div className="p-5 bg-zinc-50 border border-zinc-200 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-zinc-500">Rekomendasi Utama</div>
            <div className="text-base font-display font-semibold text-blue-700 mt-1">
              {selectedScenario.recommended}
            </div>
            <div className="text-xs text-zinc-600 mt-1">Kategori: {selectedScenario.category}</div>
          </div>
          <div className="md:col-span-2 space-y-2">
            <div className="text-xs font-semibold text-zinc-800">Mengapa Memilih Ini?</div>
            <p className="text-sm text-zinc-700 leading-relaxed">{selectedScenario.reason}</p>
            <p className="text-xs text-zinc-500">Alternatif: {selectedScenario.alternative}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
