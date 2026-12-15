import { useState } from 'react';
import { CheckCircle2, Cpu, DatabaseZap, Filter, Server } from 'lucide-react';
import { SpecializationTrack } from '../../types';
import { useApp } from '../../context/AppContext';

export function Bab7Visualizer() {
  const { profile, selectTrack } = useApp();
  const [activeTrackTab, setActiveTrackTab] = useState<'backend' | 'dba' | 'data-engineer'>(
    profile?.selectedTrack && profile.selectedTrack !== 'none'
      ? profile.selectedTrack
      : 'backend'
  );

  // Jalur A: Cinema Seat Lock Simulator
  const [useRowLock, setUseRowLock] = useState(true);
  const [seatStatus, setSeatStatus] = useState<'TERSEDIA' | 'DIPESAN (User A)' | 'BENTROK (Double Booked!)'>('TERSEDIA');
  const [seatLog, setSeatLog] = useState<string>('Kursi A1 masih kosong. Klik Simulasi Pesan Bersamaan.');

  const simulateConcurrentBooking = () => {
    if (useRowLock) {
      setSeatStatus('DIPESAN (User A)');
      setSeatLog(
        'Aman! SELECT ... FOR UPDATE mengunci Kursi A1. User A sukses bayar & COMMIT; User B menerima respon "409 Conflict — Kursi baru saja diambil".'
      );
    } else {
      setSeatStatus('BENTROK (Double Booked!)');
      setSeatLog(
        'BAHAYA: Tanpa Row Locking, User A & User B sama-sama membaca status TERSEDIA lalu menimpa pesanan yang sama!'
      );
    }
  };

  // Jalur B: Master-Replica Failover Simulator
  const [masterAlive, setMasterAlive] = useState(true);
  const [replicaPromoted, setReplicaPromoted] = useState(false);

  // Jalur C: ETL Data Cleansing Simulator
  const [etlRan, setEtlRan] = useState(false);

  const rawOltpRows = [
    { id: 1, produk: 'Kopi Susu', total: 36000, status: 'valid' },
    { id: 2, produk: null, total: 12000, status: 'kotor (produk NULL)' },
    { id: 3, produk: 'Air Mineral', total: -4500, status: 'kotor (total negatif)' },
    { id: 4, produk: 'Roti Tawar', total: 16500, status: 'valid' },
  ];

  const cleanOlapRows = rawOltpRows.filter((r) => r.produk !== null && r.total > 0);

  return (
    <div className="space-y-6">
      {/* Track Selector Strip */}
      <div className="bg-white border border-zinc-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTrackTab('backend')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTrackTab === 'backend' ? 'bg-white text-blue-700 shadow-sm' : 'text-zinc-600'
            }`}
          >
            Jalur A: Backend Developer
          </button>
          <button
            type="button"
            onClick={() => setActiveTrackTab('dba')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTrackTab === 'dba' ? 'bg-white text-emerald-700 shadow-sm' : 'text-zinc-600'
            }`}
          >
            Jalur B: Database Admin (DBA)
          </button>
          <button
            type="button"
            onClick={() => setActiveTrackTab('data-engineer')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTrackTab === 'data-engineer'
                ? 'bg-white text-amber-700 shadow-sm'
                : 'text-zinc-600'
            }`}
          >
            Jalur C: Data Engineer
          </button>
        </div>

        <button
          type="button"
          onClick={() => void selectTrack(activeTrackTab as SpecializationTrack)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {profile?.selectedTrack === activeTrackTab
            ? 'Jalur Fokus Tersimpan'
            : 'Pilih sebagai Fokus Karier Saya'}
        </button>
      </div>

      {/* Jalur A Simulator */}
      {activeTrackTab === 'backend' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-600" />
              <h3 className="font-display font-semibold text-lg text-zinc-900">
                Simulasi Proyek Jalur A: Anti-Bentrok Kursi Bioskop (Concurrency)
              </h3>
            </div>
            <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setUseRowLock(false);
                  setSeatStatus('TERSEDIA');
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  !useRowLock ? 'bg-white text-red-700 shadow-sm' : 'text-zinc-600'
                }`}
              >
                Tanpa Lock
              </button>
              <button
                type="button"
                onClick={() => {
                  setUseRowLock(true);
                  setSeatStatus('TERSEDIA');
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  useRowLock ? 'bg-white text-emerald-700 shadow-sm' : 'text-zinc-600'
                }`}
              >
                Pakai Row Lock (FOR UPDATE)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl text-center">
              <div className="text-xs text-zinc-500">Status Kursi A1</div>
              <div
                className={`font-mono text-sm font-bold mt-1 ${
                  seatStatus.includes('BENTROK')
                    ? 'text-red-700'
                    : seatStatus.includes('DIPESAN')
                    ? 'text-emerald-700'
                    : 'text-zinc-900'
                }`}
              >
                {seatStatus}
              </div>
            </div>
            <div className="md:col-span-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={simulateConcurrentBooking}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Simulasikan User A & User B Klik Pesan Bersamaan
              </button>
              <button
                type="button"
                onClick={() => {
                  setSeatStatus('TERSEDIA');
                  setSeatLog('Kursi A1 di-reset menjadi TERSEDIA.');
                }}
                className="px-3.5 py-2.5 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
              >
                Reset Kursi
              </button>
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border text-xs leading-relaxed ${
              seatStatus.includes('BENTROK')
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-zinc-50 border-zinc-200 text-zinc-800'
            }`}
          >
            {seatLog}
          </div>
        </div>
      )}

      {/* Jalur B Simulator */}
      {activeTrackTab === 'dba' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-600" />
            <h3 className="font-display font-semibold text-lg text-zinc-900">
              Simulasi Proyek Jalur B: Replikasi Master–Replica & Failover Server
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`p-4 rounded-xl border ${
                masterAlive
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-red-50 border-red-200 text-red-950'
              }`}
            >
              <div className="text-xs font-semibold">Server 1 (Primary Master)</div>
              <div className="text-sm font-mono mt-1">
                Status: {masterAlive ? 'AKTIF (Menerima Tulis & Baca)' : 'MATI (Server Down)'}
              </div>
            </div>
            <div className="p-4 rounded-xl border bg-blue-50 border-blue-200 text-blue-950">
              <div className="text-xs font-semibold">Server 2 (Standby Replica)</div>
              <div className="text-sm font-mono mt-1">
                Status:{' '}
                {replicaPromoted
                  ? 'DIPROMOSIKAN JADI MASTER BARU (Zero Data Loss)'
                  : 'SINKRON REAL-TIME (Melayani Query Baca)'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setMasterAlive(false);
                setReplicaPromoted(true);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
            >
              Simulasikan Server Utama Mati (Trigger Failover)
            </button>
            <button
              type="button"
              onClick={() => {
                setMasterAlive(true);
                setReplicaPromoted(false);
              }}
              className="px-4 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
            >
              Pulihkan Topologi Awal
            </button>
          </div>
        </div>
      )}

      {/* Jalur C Simulator */}
      {activeTrackTab === 'data-engineer' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <DatabaseZap className="w-5 h-5 text-amber-600" />
              <h3 className="font-display font-semibold text-lg text-zinc-900">
                Simulasi Proyek Jalur C: Pipeline ETL (OLTP → Pembersihan → OLAP Warehouse)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEtlRan((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5" />
              {etlRan ? 'Lihat Data Mentah OLTP' : 'Jalankan Transform & Load ke OLAP'}
            </button>
          </div>

          <div className="overflow-x-auto border border-zinc-200 rounded-xl">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-600">
                <tr>
                  <th className="px-4 py-2.5">id</th>
                  <th className="px-4 py-2.5">produk</th>
                  <th className="px-4 py-2.5">total</th>
                  <th className="px-4 py-2.5">status_kualitas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {(etlRan ? cleanOlapRows : rawOltpRows).map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5">{r.id}</td>
                    <td className="px-4 py-2.5">
                      {r.produk ?? <span className="text-red-600 italic">NULL</span>}
                    </td>
                    <td className="px-4 py-2.5">Rp{r.total.toLocaleString('id-ID')}</td>
                    <td
                      className={`px-4 py-2.5 font-semibold ${
                        r.status === 'valid' ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {etlRan ? 'Siap Laporan OLAP' : r.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
