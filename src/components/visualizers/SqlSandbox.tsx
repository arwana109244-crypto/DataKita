import { useCallback, useEffect, useRef, useState } from 'react';
import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import { CheckCircle2, Play, RotateCcw, Sparkles, Table as TableIcon, Terminal } from 'lucide-react';
import { INITIAL_MINIMARKET_SQL, SQL_PRESETS } from '../../data/defaultCurriculum';
import { useApp } from '../../context/AppContext';

interface QueryResultTable {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
}

interface SqlSandboxProps {
  chapterId?: string;
}

export function SqlSandbox({ chapterId = 'bab-4' }: SqlSandboxProps) {
  const { firebaseUser, getChapterProgress, saveSqlScript, showToast } = useApp();
  const progress = getChapterProgress(chapterId);

  const [sqlEngineReady, setSqlEngineReady] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [queryText, setQueryText] = useState<string>(
    progress.savedSql || SQL_PRESETS[2].sql
  );
  const [results, setResults] = useState<QueryResultTable[]>([]);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [execTimeMs, setExecTimeMs] = useState<number | null>(null);
  const [rowsModified, setRowsModified] = useState<number>(0);
  const [tablesSummary, setTablesSummary] = useState<{ name: string; count: number }[]>([]);
  const [challengeStatus, setChallengeStatus] = useState<'idle' | 'passed' | 'failed'>(
    progress.sqlChallengeSolved ? 'passed' : 'idle'
  );
  const [challengeFeedback, setChallengeFeedback] = useState<string>('');

  const sqlJsRef = useRef<SqlJsStatic | null>(null);
  const dbRef = useRef<Database | null>(null);

  const refreshTableSummary = useCallback((db: Database) => {
    try {
      const tableRes = db.exec(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
      );
      if (!tableRes[0]) {
        setTablesSummary([]);
        return;
      }
      const list: { name: string; count: number }[] = [];
      for (const row of tableRes[0].values) {
        const tableName = String(row[0]);
        if (/^[a-zA-Z0-9_]+$/.test(tableName)) {
          const cntRes = db.exec(`SELECT COUNT(*) FROM "${tableName}";`);
          const count = Number(cntRes[0]?.values[0]?.[0] ?? 0);
          list.push({ name: tableName, count });
        }
      }
      setTablesSummary(list);
    } catch {
      setTablesSummary([]);
    }
  }, []);

  const initializeDb = useCallback(
    async (runDefaultQuery = false) => {
      try {
        if (!sqlJsRef.current) {
          sqlJsRef.current = await initSqlJs({
            locateFile: () => `${import.meta.env.BASE_URL}sql-wasm.wasm`,
          });
        }
        if (dbRef.current) {
          dbRef.current.close();
        }
        const freshDb = new sqlJsRef.current.Database();
        freshDb.run(INITIAL_MINIMARKET_SQL);
        dbRef.current = freshDb;
        setSqlEngineReady(true);
        setEngineError(null);
        refreshTableSummary(freshDb);
        if (runDefaultQuery) {
          const initialOut = freshDb.exec(SQL_PRESETS[0].sql);
          setResults(initialOut);
          setQueryError(null);
        }
      } catch (err) {
        setEngineError(
          err instanceof Error ? err.message : 'Gagal memuat mesin SQLite WebAssembly.'
        );
      }
    },
    [refreshTableSummary]
  );

  useEffect(() => {
    void initializeDb(true);
    return () => {
      dbRef.current?.close();
    };
  }, [initializeDb]);

  const executeSql = (sqlToRun = queryText) => {
    const db = dbRef.current;
    if (!db) return;
    setQueryError(null);
    setChallengeFeedback('');

    const start = performance.now();
    try {
      const output = db.exec(sqlToRun);
      const elapsed = Math.max(0.1, Number((performance.now() - start).toFixed(2)));
      setExecTimeMs(elapsed);
      setResults(output);
      setRowsModified(db.getRowsModified());
      refreshTableSummary(db);
      if (firebaseUser) {
        void saveSqlScript(chapterId, sqlToRun);
      }
    } catch (err) {
      setResults([]);
      setExecTimeMs(null);
      setQueryError(err instanceof Error ? err.message : 'Kesalahan sintaks SQL.');
    }
  };

  const handleResetDb = async () => {
    await initializeDb(true);
    setQueryError(null);
    setChallengeFeedback('');
    showToast('Database Minimarket dikembalikan ke kondisi awal.');
  };

  const verifyBab4Challenge = () => {
    const db = dbRef.current;
    if (!db) return;
    setQueryError(null);

    try {
      const output = db.exec(queryText);
      setResults(output);
      refreshTableSummary(db);

      if (!output.length || output[0].values.length !== 3) {
        setChallengeStatus('failed');
        setChallengeFeedback(
          'Hasil query harus menampilkan tepat 3 baris produk teratas (gunakan LIMIT 3).'
        );
        return;
      }

      const rows = output[0].values;
      const joinedText = rows.map((r) => r.map((c) => String(c ?? '')).join(' ').toLowerCase());
      const hasTop1 = joinedText[0].includes('kopi susu') && joinedText[0].includes('12');
      const hasTop2 = joinedText[1].includes('air mineral') && joinedText[1].includes('16');
      // Wait: let's check actual totals in INITIAL_MINIMARKET_SQL!
      // Let's compute ground truth directly from the DB so verification is 100% accurate even if user added rows!
      const truth = db.exec(`
        SELECT p.nama, SUM(dt.qty) AS total_qty
        FROM detail_transaksi dt
        JOIN produk p ON p.id = dt.produk_id
        GROUP BY p.id, p.nama
        ORDER BY total_qty DESC
        LIMIT 3;
      `);

      const truthRows = truth[0]?.values || [];
      const matchesTruth =
        truthRows.length === 3 &&
        truthRows.every((tRow, idx) => {
          const expectedName = String(tRow[0]).toLowerCase();
          const expectedQty = String(tRow[1]);
          return joinedText[idx].includes(expectedName) && joinedText[idx].includes(expectedQty);
        });

      void hasTop1;
      void hasTop2;

      if (matchesTruth) {
        setChallengeStatus('passed');
        setChallengeFeedback(
          'Luar biasa! Query kamu akurat menampilkan 3 produk paling laris berurutan dari jumlah terjual terbanyak.'
        );
        if (firebaseUser) {
          void saveSqlScript(chapterId, queryText, true);
        }
        showToast('Tantangan Bab 4 berhasil diselesaikan!');
      } else {
        setChallengeStatus('failed');
        const expectedList = truthRows.map((r) => `${r[0]} (${r[1]})`).join(', ');
        setChallengeFeedback(
          `Urutan atau angka belum cocok. Pastikan JOIN produk & detail_transaksi, SUM(qty), GROUP BY produk, ORDER BY DESC, dan LIMIT 3. (Target: ${expectedList})`
        );
      }
    } catch (err) {
      setChallengeStatus('failed');
      setQueryError(err instanceof Error ? err.message : 'Query gagal dijalankan.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Zone (65%) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-zinc-50 border-b border-zinc-200">
              <div className="flex items-center gap-2 text-sm font-medium text-zinc-800">
                <Terminal className="w-4 h-4 text-blue-600" />
                <span>Editor SQL Interaktif (SQLite WASM)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDb}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Database
                </button>
                <button
                  type="button"
                  disabled={!sqlEngineReady}
                  onClick={() => executeSql(queryText)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Jalankan Query
                </button>
              </div>
            </div>

            <div className="p-4 bg-zinc-950">
              <textarea
                aria-label="Editor perintah SQL"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                spellCheck={false}
                rows={8}
                className="w-full bg-transparent text-zinc-100 font-mono text-sm leading-relaxed focus:outline-none resize-y"
                placeholder="Tulis perintah SQL di sini, misalnya: SELECT * FROM produk;"
              />
            </div>

            <div className="px-4 py-2.5 bg-zinc-50 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-600">
              <div className="flex items-center gap-4 tabular-nums">
                <span>
                  Status Mesin: {sqlEngineReady ? 'Siap digunakan' : 'Memuat WebAssembly...'}
                </span>
                {execTimeMs !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Waktu eksekusi: {execTimeMs} ms</span>
                  </>
                )}
                {rowsModified > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Baris berubah: {rowsModified}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                disabled={!sqlEngineReady}
                onClick={verifyBab4Challenge}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Verifikasi Tantangan Top 3
              </button>
            </div>
          </div>

          {engineError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
              {engineError}
            </div>
          )}

          {queryError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800 font-mono">
              Error SQL: {queryError}
            </div>
          )}

          {challengeFeedback && (
            <div
              className={`p-4 border rounded-xl text-sm flex items-start gap-2.5 ${
                challengeStatus === 'passed'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">
                  {challengeStatus === 'passed' ? 'Tantangan Lulus' : 'Perlu Penyesuaian'}
                </p>
                <p className="mt-0.5">{challengeFeedback}</p>
              </div>
            </div>
          )}

          {/* Output Table */}
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between text-sm font-medium text-zinc-800">
              <span>Hasil Query</span>
              <span className="text-xs text-zinc-500 tabular-nums">
                {results.length > 0 ? `${results[0].values.length} baris ditampilkan` : 'Tidak ada tabel hasil'}
              </span>
            </div>

            {results.length === 0 ? (
              <div className="p-6 text-sm text-zinc-500">
                {queryError
                  ? 'Perbaiki kesalahan SQL di atas lalu jalankan ulang.'
                  : 'Perintah DDL/DML berhasil dieksekusi (atau belum ada baris yang dikembalikan). Coba klik salah satu preset query atau jalankan SELECT.'}
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((table, tIdx) => (
                  <div key={tIdx} className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-zinc-50 border-b border-zinc-200">
                          {table.columns.map((col, cIdx) => (
                            <th
                              key={cIdx}
                              className="px-4 py-2.5 font-mono text-xs font-semibold text-zinc-700 whitespace-nowrap"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 font-mono text-xs tabular-nums">
                        {table.values.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-zinc-50">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-4 py-2.5 text-zinc-800 whitespace-nowrap">
                                {cell === null ? (
                                  <span className="text-zinc-400 italic">NULL</span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Zone: Control & Schema Deck (35%) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
            <h4 className="font-display font-semibold text-base text-zinc-900">
              Contoh Query Cepat
            </h4>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Klik salah satu template di bawah untuk langsung mengisi editor dan menjalankannya ke database Minimarket.
            </p>
            <div className="space-y-2">
              {SQL_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setQueryText(preset.sql);
                    executeSql(preset.sql);
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-zinc-800 bg-zinc-50 hover:bg-blue-50 hover:text-blue-700 border border-zinc-200 rounded-lg transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <TableIcon className="w-4 h-4 text-emerald-600" />
              <h4 className="font-display font-semibold text-base text-zinc-900">
                Daftar Tabel Minimarket
              </h4>
            </div>
            <div className="divide-y divide-zinc-100">
              {tablesSummary.map((tbl) => (
                <button
                  key={tbl.name}
                  type="button"
                  onClick={() => {
                    const q = `SELECT * FROM ${tbl.name} LIMIT 25;`;
                    setQueryText(q);
                    executeSql(q);
                  }}
                  className="w-full py-2.5 flex items-center justify-between text-xs hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <span className="font-mono font-medium text-zinc-800">{tbl.name}</span>
                  <span className="text-zinc-500 tabular-nums">{tbl.count} baris</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
