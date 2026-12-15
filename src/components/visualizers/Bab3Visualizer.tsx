import { useState } from 'react';
import { CheckCircle2, Laptop, PlugZap, ServerCrash } from 'lucide-react';

type OsType = 'windows' | 'macos' | 'linux';
type RamTier = '4gb' | '8gb';

export function Bab3Visualizer() {
  const [os, setOs] = useState<OsType>('windows');
  const [ram, setRam] = useState<RamTier>('8gb');
  const [dbType, setDbType] = useState<'postgres' | 'mysql' | 'sqlite'>('postgres');
  const [serviceRunning, setServiceRunning] = useState(true);
  const [dbName, setDbName] = useState('db_latihan');
  const [connResult, setConnResult] = useState<'idle' | 'ok' | 'err'>('idle');

  const getRecommendation = () => {
    if (ram === '4gb') {
      return {
        engine: 'SQLite + DBeaver Community',
        why: 'RAM 4 GB tetap ringan dan lancar karena SQLite tidak menjalankan server background—cukup 1 file .db dan langsung bisa dibuka di DBeaver.',
        steps: [
          'Unduh & pasang DBeaver Community Edition gratis dari dbeaver.io.',
          'Di DBeaver, klik New Database Connection → pilih SQLite.',
          'Klik Create untuk membuat file baru bernama db_latihan.db.',
        ],
      };
    }
    if (os === 'windows') {
      return {
        engine: 'PostgreSQL 16 (atau Laragon untuk MySQL) + DBeaver',
        why: 'Di Windows dengan RAM ≥ 8 GB, PostgreSQL berjalan stabil sebagai Windows Service. Jika terbiasa PHP/Laravel, Laragon memberi MySQL super ringan.',
        steps: [
          'Pasang PostgreSQL installer (catat password user postgres dan port 5432).',
          'Pasang DBeaver Community Edition dan buat koneksi PostgreSQL ke localhost:5432.',
          'Jalankan CREATE DATABASE db_latihan; di SQL Editor DBeaver.',
        ],
      };
    }
    if (os === 'macos') {
      return {
        engine: 'Postgres.app / Homebrew PostgreSQL + DBeaver',
        why: 'Postgres.app memudahkan kamu menyalakan dan mematikan server PostgreSQL hanya dari menu bar macOS dalam satu klik.',
        steps: [
          'Install Postgres.app atau jalankan brew install postgresql@16.',
          'Buka terminal dan ketik createdb db_latihan.',
          'Hubungkan DBeaver ke localhost port 5432 dengan database db_latihan.',
        ],
      };
    }
    return {
      engine: 'PostgreSQL Server (apt/dnf) + DBeaver',
      why: 'Linux adalah lingkungan asli server database produksi; layanan postgresql berjalan sangat hemat memori.',
      steps: [
        'Jalankan sudo apt install postgresql postgresql-contrib.',
        'Buat database dengan sudo -u postgres createdb db_latihan.',
        'Buka DBeaver dan arahkan koneksi ke localhost:5432.',
      ],
    };
  };

  const rec = getRecommendation();

  const runTestConnection = () => {
    if (!dbName.trim()) {
      setConnResult('err');
      return;
    }
    if (dbType !== 'sqlite' && !serviceRunning) {
      setConnResult('err');
      return;
    }
    setConnResult('ok');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Asisten Rekomendasi Setup */}
      <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Laptop className="w-5 h-5 text-blue-600" />
          <h3 className="font-display font-semibold text-lg text-zinc-900">
            Asisten Rekomendasi Setup Perangkat
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-zinc-600">Sistem Operasi</span>
            <div className="flex flex-wrap gap-1.5">
              {(['windows', 'macos', 'linux'] as OsType[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setOs(item)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border capitalize cursor-pointer ${
                    os === item
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200'
                  }`}
                >
                  {item === 'macos' ? 'macOS' : item}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-zinc-600">Kapasitas RAM</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setRam('4gb')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  ram === '4gb'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200'
                }`}
              >
                ≤ 4 GB
              </button>
              <button
                type="button"
                onClick={() => setRam('8gb')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  ram === '8gb'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200'
                }`}
              >
                8 GB+
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-3">
          <div>
            <div className="text-xs text-zinc-500">Rekomendasi Terbaik Untukmu</div>
            <div className="text-base font-display font-semibold text-blue-700 mt-0.5">
              {rec.engine}
            </div>
          </div>
          <p className="text-sm text-zinc-700 leading-relaxed">{rec.why}</p>
          <ol className="list-decimal list-inside space-y-1.5 text-xs text-zinc-700 pt-1">
            {rec.steps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Right: Simulator Koneksi DBeaver */}
      <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PlugZap className="w-5 h-5 text-emerald-600" />
            <h3 className="font-display font-semibold text-lg text-zinc-900">
              Simulator Koneksi DBeaver
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setServiceRunning((v) => !v);
              setConnResult('idle');
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              serviceRunning
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {serviceRunning ? 'Service DB: Menyala' : 'Service DB: Mati'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-medium text-zinc-600 mb-1">Driver DBMS</label>
            <select
              value={dbType}
              onChange={(e) => {
                setDbType(e.target.value as 'postgres' | 'mysql' | 'sqlite');
                setConnResult('idle');
              }}
              className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg font-medium"
            >
              <option value="postgres">PostgreSQL (Port 5432)</option>
              <option value="mysql">MySQL (Port 3306)</option>
              <option value="sqlite">SQLite (File Lokal)</option>
            </select>
          </div>
          <div>
            <label className="block font-medium text-zinc-600 mb-1">Nama Database</label>
            <input
              type="text"
              value={dbName}
              onChange={(e) => {
                setDbName(e.target.value);
                setConnResult('idle');
              }}
              className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
            />
          </div>
        </div>

        <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono text-xs text-zinc-700 space-y-1 tabular-nums">
          <div>Host: {dbType === 'sqlite' ? 'File Sistem Lokal' : 'localhost'}</div>
          <div>
            Port:{' '}
            {dbType === 'postgres' ? '5432' : dbType === 'mysql' ? '3306' : 'Tidak perlu port'}
          </div>
          <div>Database: {dbName || '(kosong)'}</div>
        </div>

        <button
          type="button"
          onClick={runTestConnection}
          className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
        >
          Test Connection (Simulasi DBeaver)
        </button>

        {connResult === 'ok' && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-2.5 text-xs text-emerald-900">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Connected! Koneksi ke "{dbName}" berhasil.</p>
              <p className="mt-0.5">
                Server merespons normal. Kamu siap membuka SQL Editor di DBeaver.
              </p>
            </div>
          </div>
        )}

        {connResult === 'err' && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-900">
            <ServerCrash className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Connection Refused — Gagal Terhubung</p>
              <p className="mt-0.5">
                {!dbName.trim()
                  ? 'Nama database tidak boleh kosong.'
                  : 'Layanan server database sedang mati! Klik tombol "Service DB" di atas menjadi Menyala lalu coba Test Connection lagi.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
