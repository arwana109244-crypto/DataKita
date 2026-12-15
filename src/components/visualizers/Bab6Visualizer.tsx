import { useState } from 'react';
import { ArrowRight, Code2, Globe, Server } from 'lucide-react';

interface ApiScenario {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  requestBody: string;
  sqlExecuted: string;
  responseStatus: string;
  responseJson: string;
}

const API_SCENARIOS: ApiScenario[] = [
  {
    method: 'GET',
    endpoint: '/api/produk?kategori=Minuman',
    requestBody: '(Tidak ada body pada GET)',
    sqlExecuted: `SELECT id, nama, harga, stok FROM produk WHERE kategori = $1 ORDER BY nama ASC;`,
    responseStatus: '200 OK',
    responseJson: `{
  "data": [
    { "id": 1, "nama": "Kopi Susu Gula Aren", "harga": 18000, "stok": 45 },
    { "id": 2, "nama": "Air Mineral 600ml", "harga": 4500, "stok": 120 }
  ]
}`,
  },
  {
    method: 'POST',
    endpoint: '/api/produk',
    requestBody: `{ "sku": "MIN-009", "nama": "Matcha Latte", "harga": 22000, "stok": 20 }`,
    sqlExecuted: `INSERT INTO produk (sku, nama, harga, stok) VALUES ($1, $2, $3, $4) RETURNING id;`,
    responseStatus: '201 Created',
    responseJson: `{
  "message": "Produk baru berhasil disimpan",
  "id": 9
}`,
  },
  {
    method: 'PUT',
    endpoint: '/api/produk/1',
    requestBody: `{ "harga": 19000, "stok": 50 }`,
    sqlExecuted: `UPDATE produk SET harga = $1, stok = $2 WHERE id = $3;`,
    responseStatus: '200 OK',
    responseJson: `{
  "message": "Data produk #1 berhasil diperbarui"
}`,
  },
  {
    method: 'DELETE',
    endpoint: '/api/produk/9',
    requestBody: '(Target ID dikirim di URL parameter)',
    sqlExecuted: `DELETE FROM produk WHERE id = $1;`,
    responseStatus: '200 OK',
    responseJson: `{
  "message": "Produk #9 dihapus"
}`,
  },
];

export function Bab6Visualizer() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [hopStep, setHopStep] = useState<number>(3);
  const [codeTab, setCodeTab] = useState<'raw' | 'orm'>('raw');

  const scenario = API_SCENARIOS[selectedIdx];
  const hops = [
    { label: '1. Frontend (Web/HP)', detail: `${scenario.method} ${scenario.endpoint}` },
    { label: '2. REST API (Backend)', detail: 'Validasi token login & input JSON' },
    { label: '3. Driver / Pool SQL', detail: 'Parameterized Query ($1, $2)' },
    { label: '4. Database Server', detail: `Respon ${scenario.responseStatus} kembali sebagai JSON` },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            <h3 className="font-display font-semibold text-lg text-zinc-900">
              Visualizer Alur Client–Server (Frontend ↔ REST API ↔ Backend ↔ DB)
            </h3>
          </div>
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
            {API_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.method}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setHopStep(3);
                }}
                className={`px-3 py-1 text-xs font-mono font-semibold rounded-md cursor-pointer ${
                  selectedIdx === idx ? 'bg-white text-blue-700 shadow-sm' : 'text-zinc-600'
                }`}
              >
                {sc.method}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {hops.map((h, i) => (
            <button
              key={h.label}
              type="button"
              onClick={() => setHopStep(i)}
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                i <= hopStep
                  ? 'bg-blue-50/70 border-blue-300 text-zinc-900'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-500'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>{h.label}</span>
                {i < 3 && <ArrowRight className="w-3.5 h-3.5 text-blue-500 hidden md:block" />}
              </div>
              <div className="text-xs mt-1.5 font-mono text-zinc-700 break-words">{h.detail}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-zinc-950 rounded-xl text-zinc-100 space-y-1.5">
            <div className="text-xs text-zinc-400">Request JSON (Dari Client)</div>
            <pre className="font-mono text-xs whitespace-pre-wrap text-amber-300">
              {scenario.requestBody}
            </pre>
          </div>
          <div className="p-4 bg-zinc-950 rounded-xl text-zinc-100 space-y-1.5">
            <div className="text-xs text-zinc-400">Query SQL (Oleh Backend)</div>
            <pre className="font-mono text-xs whitespace-pre-wrap text-blue-300">
              {scenario.sqlExecuted}
            </pre>
          </div>
          <div className="p-4 bg-zinc-950 rounded-xl text-zinc-100 space-y-1.5">
            <div className="text-xs text-zinc-400">Response ({scenario.responseStatus})</div>
            <pre className="font-mono text-xs whitespace-pre-wrap text-emerald-300">
              {scenario.responseJson}
            </pre>
          </div>
        </div>
      </div>

      {/* Raw SQL vs ORM Comparison */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-emerald-600" />
            <h3 className="font-display font-semibold text-lg text-zinc-900">
              Perbandingan Kode: Raw SQL vs ORM (Node.js)
            </h3>
          </div>
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
            <button
              type="button"
              onClick={() => setCodeTab('raw')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                codeTab === 'raw' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
              }`}
            >
              Raw SQL (pg)
            </button>
            <button
              type="button"
              onClick={() => setCodeTab('orm')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                codeTab === 'orm' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
              }`}
            >
              ORM (Prisma)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-zinc-950 text-zinc-100 p-4 rounded-xl font-mono text-xs overflow-x-auto">
            <pre className="leading-relaxed">
              {codeTab === 'raw'
                ? `import { Pool } from 'pg';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Ambil 3 produk terlaris dengan Raw SQL
const { rows } = await pool.query(\`
  SELECT p.nama, SUM(dt.qty) AS total_terjual
  FROM detail_transaksi dt
  JOIN produk p ON p.id = dt.produk_id
  GROUP BY p.id, p.nama
  ORDER BY total_terjual DESC
  LIMIT $1
\`, [3]);`
                : `import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// Ambil daftar produk tersedia dengan Type-Safety penuh
const produkTersedia = await prisma.produk.findMany({
  where: { stok: { gt: 0 } },
  orderBy: { harga: 'asc' },
  take: 10,
});`}
            </pre>
          </div>

          <div className="lg:col-span-5 p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2 text-xs text-zinc-700">
            <div className="flex items-center gap-2 font-semibold text-zinc-900">
              <Server className="w-4 h-4 text-blue-600" />
              <span>{codeTab === 'raw' ? 'Kelebihan Raw SQL' : 'Kelebihan ORM'}</span>
            </div>
            <p className="leading-relaxed">
              {codeTab === 'raw'
                ? 'Sangat transparan untuk query laporan analitik rumit, CTE, Window Functions, dan optimasi indeks tanpa terhalang abstraksi ORM.'
                : 'Cepat untuk fitur CRUD harian, memberi autocomplete tipe data otomatis di editor, serta membantu migrasi struktur tabel secara teratur.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
