import { useState } from 'react';
import { Gauge, ShieldAlert, ShieldCheck, Wallet } from 'lucide-react';

export function Bab5Visualizer() {
  // 1. B-Tree vs Full Scan State
  const [rowCount, setRowCount] = useState<number>(1000000);
  const [useIndex, setUseIndex] = useState<boolean>(true);

  const btreeSteps = Math.max(2, Math.ceil(Math.log2(rowCount) / 4));
  const scannedRows = useIndex ? btreeSteps : rowCount;
  const estMs = useIndex
    ? Number((0.4 + btreeSteps * 0.25).toFixed(2))
    : Number((rowCount / 1800).toFixed(1));

  // 2. ACID Transaction Transfer Simulator
  const [budiSaldo, setBudiSaldo] = useState(500000);
  const [aniSaldo, setAniSaldo] = useState(200000);
  const [txState, setTxState] = useState<'idle' | 'begun' | 'debited' | 'committed' | 'rolledback'>('idle');
  const [txLogs, setTxLogs] = useState<string[]>([
    'Saldo awal siap: Rekening Budi Rp500.000, Rekening Ani Rp200.000.',
  ]);

  const appendLog = (msg: string) => setTxLogs((prev) => [...prev, msg]);

  const handleBegin = () => {
    setBudiSaldo(500000);
    setAniSaldo(200000);
    setTxState('begun');
    setTxLogs(['BEGIN; — Transaksi atomik dimulai. Saldo terkunci sementara.']);
  };

  const handleDebitBudi = () => {
    if (txState !== 'begun') return;
    setBudiSaldo(350000);
    setTxState('debited');
    appendLog('UPDATE rekening SET saldo = saldo - 150000 WHERE id = 1; (Pending belum di-COMMIT)');
  };

  const handleSimulateCrashRollback = () => {
    if (txState !== 'debited') return;
    setBudiSaldo(500000);
    setAniSaldo(200000);
    setTxState('rolledback');
    appendLog('ERROR: Jaringan ke rekening tujuan terputus di tengah proses!');
    appendLog('ROLLBACK; — Seluruh perubahan dibatalkan. Saldo Budi kembali utuh Rp500.000!');
  };

  const handleCommitSuccess = () => {
    if (txState !== 'debited') return;
    setAniSaldo(350000);
    setTxState('committed');
    appendLog('UPDATE rekening SET saldo = saldo + 150000 WHERE id = 2;');
    appendLog('COMMIT; — Transaksi sukses permanen (ACID terpenuhi).');
  };

  // 3. SQL Injection Demo
  const [sqliInput, setSqliInput] = useState("' OR '1'='1");
  const [preparedMode, setPreparedMode] = useState(false);

  const isInjectionPayload = sqliInput.includes("'") || sqliInput.toUpperCase().includes('OR');
  const exposedByConcat = !preparedMode && isInjectionPayload;

  return (
    <div className="space-y-8">
      {/* 1. B-Tree Index vs Full Table Scan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-blue-600" />
              <h3 className="font-display font-semibold text-lg text-zinc-900">
                Simulator B-Tree Index vs Full Table Scan
              </h3>
            </div>
            <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
              <button
                type="button"
                onClick={() => setUseIndex(false)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  !useIndex ? 'bg-white text-red-700 shadow-sm' : 'text-zinc-600'
                }`}
              >
                Tanpa Index
              </button>
              <button
                type="button"
                onClick={() => setUseIndex(true)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  useIndex ? 'bg-white text-emerald-700 shadow-sm' : 'text-zinc-600'
                }`}
              >
                Pakai B-Tree Index
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-zinc-700 tabular-nums">
              <label htmlFor="row-slider">Jumlah Baris di Tabel Transaksi</label>
              <span className="font-mono">{rowCount.toLocaleString('id-ID')} baris</span>
            </div>
            <input
              id="row-slider"
              type="range"
              min={10000}
              max={5000000}
              step={10000}
              value={rowCount}
              onChange={(e) => setRowCount(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl">
              <div className="text-xs text-zinc-500">Node / Baris yang Diperiksa</div>
              <div
                className={`text-2xl font-mono font-bold mt-1 tabular-nums ${
                  useIndex ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {scannedRows.toLocaleString('id-ID')}
              </div>
              <div className="text-xs text-zinc-600 mt-1">
                {useIndex ? 'Index Scan (Loncat B-Tree)' : 'Seq Scan (Baca Satu per Satu)'}
              </div>
            </div>
            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl">
              <div className="text-xs text-zinc-500">Estimasi Waktu Eksekusi</div>
              <div
                className={`text-2xl font-mono font-bold mt-1 tabular-nums ${
                  useIndex ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {estMs} ms
              </div>
              <div className="text-xs text-zinc-600 mt-1">
                {useIndex ? 'Sangat Cepat (Stabil di jutaan baris)' : 'Melambat linear seiring data'}
              </div>
            </div>
          </div>
        </div>

        {/* EXPLAIN ANALYZE Live Output */}
        <div className="lg:col-span-5 bg-zinc-950 text-zinc-100 rounded-xl p-5 space-y-3 border border-zinc-800">
          <div className="text-xs font-semibold text-zinc-400">
            Simulasi Output EXPLAIN ANALYZE
          </div>
          <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap text-zinc-200 tabular-nums">
            {useIndex
              ? `Index Scan using idx_users_email on users\n  Index Cond: (email = 'dina@email.com')\n  Buffers: shared hit=${btreeSteps}\n  Execution Time: ${estMs} ms\nStatus: OPTIMAL`
              : `Seq Scan on users\n  Filter: (email = 'dina@email.com')\n  Rows Removed by Filter: ${(rowCount - 1).toLocaleString('id-ID')}\n  Execution Time: ${estMs} ms\nPeringatan: Pertimbangkan CREATE INDEX!`}
          </pre>
        </div>
      </div>

      {/* 2. Lab Simulasi Transfer Saldo ACID */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-600" />
            <h3 className="font-display font-semibold text-lg text-zinc-900">
              Latihan Wajib Bab 5: Simulasi Transfer Saldo ACID (BEGIN & ROLLBACK)
            </h3>
          </div>
          <span className="text-xs font-mono text-zinc-600">
            Status Transaksi:{' '}
            <strong className="text-zinc-900 uppercase">{txState}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl flex items-center justify-between">
            <div>
              <div className="text-xs text-zinc-500">Rekening 1 (Pengirim)</div>
              <div className="font-semibold text-zinc-900">Budi Santoso</div>
            </div>
            <div className="font-mono text-xl font-bold text-zinc-900 tabular-nums">
              Rp{budiSaldo.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl flex items-center justify-between">
            <div>
              <div className="text-xs text-zinc-500">Rekening 2 (Penerima)</div>
              <div className="font-semibold text-zinc-900">Ani Wijaya</div>
            </div>
            <div className="font-mono text-xl font-bold text-zinc-900 tabular-nums">
              Rp{aniSaldo.toLocaleString('id-ID')}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleBegin}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
          >
            1. Mulai Transaksi (BEGIN)
          </button>
          <button
            type="button"
            disabled={txState !== 'begun'}
            onClick={handleDebitBudi}
            className="px-4 py-2 text-xs font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 disabled:opacity-40 rounded-lg cursor-pointer"
          >
            2. Potong Saldo Budi (-Rp150.000)
          </button>
          <button
            type="button"
            disabled={txState !== 'debited'}
            onClick={handleSimulateCrashRollback}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-40 rounded-lg cursor-pointer"
          >
            3A. Simulasi Gagal di Tengah → ROLLBACK
          </button>
          <button
            type="button"
            disabled={txState !== 'debited'}
            onClick={handleCommitSuccess}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 rounded-lg cursor-pointer"
          >
            3B. Tambah Saldo Ani → COMMIT
          </button>
        </div>

        <div className="p-4 bg-zinc-950 rounded-xl font-mono text-xs text-zinc-200 space-y-1">
          {txLogs.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      </div>

      {/* 3. Demo SQL Injection vs Prepared Statement */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {preparedMode ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-red-600" />
            )}
            <h3 className="font-display font-semibold text-lg text-zinc-900">
              Demo Keamanan: SQL Injection vs Prepared Statement
            </h3>
          </div>
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
            <button
              type="button"
              onClick={() => setPreparedMode(false)}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                !preparedMode ? 'bg-white text-red-700 shadow-sm' : 'text-zinc-600'
              }`}
            >
              String Concat (Rentan)
            </button>
            <button
              type="button"
              onClick={() => setPreparedMode(true)}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                preparedMode ? 'bg-white text-emerald-700 shadow-sm' : 'text-zinc-600'
              }`}
            >
              Prepared Statement (Aman)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="space-y-2">
            <label htmlFor="sqli-box" className="block text-xs font-medium text-zinc-600">
              Coba input username (bawaan berisi serangan klasik):
            </label>
            <input
              id="sqli-box"
              type="text"
              value={sqliInput}
              onChange={(e) => setSqliInput(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-zinc-50 border border-zinc-200 rounded-lg"
            />
            <div className="p-3 bg-zinc-950 rounded-lg font-mono text-xs text-zinc-200 break-all">
              {preparedMode
                ? `SELECT * FROM users WHERE username = $1;\n-- Parameter $1 diikat murni sebagai teks: "${sqliInput}"`
                : `SELECT * FROM users WHERE username = '${sqliInput}';`}
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border text-xs space-y-1.5 ${
              exposedByConcat
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <div className="font-semibold text-sm">
              {exposedByConcat
                ? 'BAHAYA: Serangan SQL Injection Berhasil Membobol!'
                : preparedMode
                ? 'AMAN: Serangan Diblokir oleh Prepared Statement'
                : 'Input Normal (Tetap Rentan Jika Diserang)'}
            </div>
            <p className="leading-relaxed">
              {exposedByConcat
                ? "Kondisi '1'='1' selalu bernilai TRUE, sehingga database membocorkan seluruh daftar akun & saldo tanpa password yang sah!"
                : preparedMode
                ? 'Database mencari pengguna yang namanya persis sama dengan teks input—tanda kutip dan kata kunci OR tidak dieksekusi sebagai perintah SQL.'
                : 'Coba masukkan tanda kutip \' OR \'1\'=\'1 untuk melihat bahayanya.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
