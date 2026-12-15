import { useState } from 'react';
import { GitFork, KeyRound, Layers } from 'lucide-react';

interface ErdEntity {
  id: string;
  name: string;
  role: string;
  columns: { name: string; type: string; key?: 'PK' | 'FK'; note: string }[];
}

const ERD_ENTITIES: ErdEntity[] = [
  {
    id: 'users',
    name: 'users',
    role: 'Menyimpan akun kasir & pelanggan (Induk)',
    columns: [
      { name: 'id', type: 'INTEGER', key: 'PK', note: 'Identitas unik tiap pengguna' },
      { name: 'nama', type: 'VARCHAR(100)', note: 'NOT NULL' },
      { name: 'email', type: 'VARCHAR(160)', note: 'UNIQUE NOT NULL' },
      { name: 'peran', type: 'VARCHAR(20)', note: "CHECK ('kasir' / 'pelanggan')" },
    ],
  },
  {
    id: 'produk',
    name: 'produk',
    role: 'Katalog barang minimarket (Induk)',
    columns: [
      { name: 'id', type: 'INTEGER', key: 'PK', note: 'Identitas unik barang' },
      { name: 'sku', type: 'VARCHAR(30)', note: 'UNIQUE NOT NULL' },
      { name: 'nama', type: 'VARCHAR(120)', note: 'NOT NULL' },
      { name: 'harga', type: 'DECIMAL(12,2)', note: 'CHECK (harga >= 0)' },
      { name: 'stok', type: 'INTEGER', note: 'DEFAULT 0' },
    ],
  },
  {
    id: 'transaksi',
    name: 'transaksi',
    role: 'Header struk belanja (Relasi 1:N dari users)',
    columns: [
      { name: 'id', type: 'INTEGER', key: 'PK', note: 'Nomor struk transaksi' },
      { name: 'user_id', type: 'INTEGER', key: 'FK', note: 'Merujuk users.id (ON DELETE RESTRICT)' },
      { name: 'tanggal', type: 'TIMESTAMP', note: 'Waktu transaksi' },
      { name: 'total', type: 'DECIMAL(12,2)', note: 'Total nilai belanja' },
    ],
  },
  {
    id: 'detail_transaksi',
    name: 'detail_transaksi',
    role: 'Junction Table pemecah relasi Many-to-Many (M:N)',
    columns: [
      { name: 'id', type: 'INTEGER', key: 'PK', note: 'Identitas baris detail' },
      { name: 'transaksi_id', type: 'INTEGER', key: 'FK', note: 'Merujuk transaksi.id (ON DELETE CASCADE)' },
      { name: 'produk_id', type: 'INTEGER', key: 'FK', note: 'Merujuk produk.id (ON DELETE RESTRICT)' },
      { name: 'qty', type: 'INTEGER', note: 'CHECK (qty > 0)' },
      { name: 'subtotal', type: 'DECIMAL(12,2)', note: 'qty × harga_satuan' },
    ],
  },
];

const NORM_STAGES = [
  {
    step: 0,
    label: 'UNF (Belum Normal)',
    issue: 'Masalah: Banyak nilai menumpuk di satu sel ("Kopi, Roti") & data pelanggan berulang.',
    tables: [
      {
        title: 'tabel_kasir_berantakan',
        headers: ['no_struk', 'nama_pembeli', 'daftar_barang', 'qty', 'kategori_dan_kota_supplier'],
        rows: [
          ['101', 'Dina (dina@mail.com)', 'Kopi Susu, Air Mineral', '2, 1', 'Minuman - Bandung'],
          ['102', 'Dina (dina@mail.com)', 'Kopi Susu', '2', 'Minuman - Bandung'],
        ],
      },
    ],
  },
  {
    step: 1,
    label: '1NF (Nilai Atomik)',
    issue: 'Perbaikan 1NF: Setiap sel hanya berisi 1 nilai tunggal dan memiliki Primary Key unik.',
    tables: [
      {
        title: 'tabel_1nf',
        headers: ['no_struk', 'produk_id', 'nama_pembeli', 'nama_produk', 'qty', 'harga'],
        rows: [
          ['101', 'P-01', 'Dina', 'Kopi Susu', '2', '18000'],
          ['101', 'P-02', 'Dina', 'Air Mineral', '1', '4500'],
          ['102', 'P-01', 'Dina', 'Kopi Susu', '2', '18000'],
        ],
      },
    ],
  },
  {
    step: 2,
    label: '2NF (Pisah Ketergantungan Parsial)',
    issue: 'Perbaikan 2NF: Nama produk & harga bergantung penuh pada produk_id saja, sehingga dipindah ke tabel produk.',
    tables: [
      {
        title: 'produk',
        headers: ['id (PK)', 'nama', 'harga'],
        rows: [
          ['P-01', 'Kopi Susu', '18000'],
          ['P-02', 'Air Mineral', '4500'],
        ],
      },
      {
        title: 'detail_transaksi',
        headers: ['transaksi_id (FK)', 'produk_id (FK)', 'qty', 'nama_pembeli'],
        rows: [
          ['101', 'P-01', '2', 'Dina'],
          ['101', 'P-02', '1', 'Dina'],
          ['102', 'P-01', '2', 'Dina'],
        ],
      },
    ],
  },
  {
    step: 3,
    label: '3NF (Bebas Duplikasi Transitif)',
    issue: 'Hasil Akhir 3NF: Data pembeli dipisah ke tabel users & transaksi. Tidak ada duplikasi nama/email lagi!',
    tables: [
      {
        title: 'users',
        headers: ['id (PK)', 'nama', 'email'],
        rows: [['3', 'Dina', 'dina@mail.com']],
      },
      {
        title: 'transaksi',
        headers: ['id (PK)', 'user_id (FK)', 'tanggal'],
        rows: [
          ['101', '3', '2026-12-02'],
          ['102', '3', '2026-12-03'],
        ],
      },
      {
        title: 'detail_transaksi',
        headers: ['id (PK)', 'transaksi_id (FK)', 'produk_id (FK)', 'qty'],
        rows: [
          ['1', '101', 'P-01', '2'],
          ['2', '101', 'P-02', '1'],
        ],
      },
    ],
  },
];

export function Bab2Visualizer() {
  const [selectedEntityId, setSelectedEntityId] = useState<string>('detail_transaksi');
  const [normStep, setNormStep] = useState<number>(0);

  const selectedEntity =
    ERD_ENTITIES.find((e) => e.id === selectedEntityId) || ERD_ENTITIES[0];
  const currentNorm = NORM_STAGES[normStep];

  return (
    <div className="space-y-8">
      {/* 1. Interactive ERD Minimarket Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <GitFork className="w-5 h-5 text-blue-600" />
              <h3 className="font-display font-semibold text-lg text-zinc-900">
                Diagram ERD Kasir Minimarket (Klik Tabel untuk Inspeksi)
              </h3>
            </div>
          </div>

          <div className="relative bg-zinc-50 border border-zinc-200 rounded-xl p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ERD_ENTITIES.map((ent) => {
                const active = ent.id === selectedEntityId;
                return (
                  <button
                    key={ent.id}
                    type="button"
                    onClick={() => setSelectedEntityId(ent.id)}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-white border-blue-600 ring-2 ring-blue-100'
                        : 'bg-white border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-100">
                      <span className="font-mono text-sm font-bold text-zinc-900">
                        {ent.name}
                      </span>
                      <span className="text-xs font-mono text-blue-700">
                        {ent.id === 'detail_transaksi' ? 'Junction M:N' : 'Entitas'}
                      </span>
                    </div>
                    <ul className="mt-2.5 space-y-1 font-mono text-xs text-zinc-700">
                      {ent.columns.map((col) => (
                        <li key={col.name} className="flex items-center justify-between gap-2">
                          <span>
                            {col.key ? (
                              <strong
                                className={
                                  col.key === 'PK' ? 'text-amber-700' : 'text-emerald-700'
                                }
                              >
                                {col.key}
                              </strong>
                            ) : (
                              <span className="text-zinc-400">·</span>
                            )}{' '}
                            {col.name}
                          </span>
                          <span className="text-zinc-400">{col.type}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-200 flex flex-wrap gap-x-6 gap-y-1 text-xs text-zinc-600">
              <span>Relasi 1:N — 1 user mencatat banyak transaksi</span>
              <span>Relasi 1:N — 1 transaksi memiliki banyak detail_transaksi</span>
              <span>Relasi M:N — produk ↔ transaksi dihubungkan lewat detail_transaksi</span>
            </div>
          </div>
        </div>

        {/* Right Zone: Inspector */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-600" />
            <h4 className="font-display font-semibold text-base text-zinc-900">
              Detail Tabel: <span className="font-mono">{selectedEntity.name}</span>
            </h4>
          </div>
          <p className="text-xs text-zinc-600">{selectedEntity.role}</p>

          <div className="divide-y divide-zinc-100">
            {selectedEntity.columns.map((col) => (
              <div key={col.name} className="py-2.5 space-y-0.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-semibold text-zinc-900">
                    {col.name}{' '}
                    {col.key && (
                      <span
                        className={
                          col.key === 'PK' ? 'text-amber-700' : 'text-emerald-700'
                        }
                      >
                        [{col.key}]
                      </span>
                    )}
                  </span>
                  <span className="text-zinc-500">{col.type}</span>
                </div>
                <p className="text-xs text-zinc-600">{col.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Interactive Normalization Stepper */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-600" />
            <h3 className="font-display font-semibold text-lg text-zinc-900">
              Stepper Normalisasi: UNF → 1NF → 2NF → 3NF
            </h3>
          </div>

          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
            {NORM_STAGES.map((st) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setNormStep(st.step)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  normStep === st.step
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`p-3.5 rounded-lg border text-sm ${
            normStep === 3
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {currentNorm.issue}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentNorm.tables.map((tbl) => (
            <div
              key={tbl.title}
              className="border border-zinc-200 rounded-xl overflow-hidden bg-zinc-50"
            >
              <div className="px-3.5 py-2 bg-white border-b border-zinc-200 font-mono text-xs font-semibold text-zinc-800">
                {tbl.title}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-zinc-200 text-zinc-500">
                      {tbl.headers.map((h) => (
                        <th key={h} className="px-3 py-2 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 bg-white text-zinc-800">
                    {tbl.rows.map((r, rIdx) => (
                      <tr key={rIdx}>
                        {r.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3 py-2 whitespace-nowrap">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
