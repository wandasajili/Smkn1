import { useState, useMemo, useRef, ChangeEvent } from 'react';
import { Download, Upload, RotateCcw, Search, AlertTriangle } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { ResettableModule, useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { formatDateTimeID, todayISO } from '../utils/helpers';
import {
  ConfirmModal,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
} from '../components/UI';

const RESET_OPTIONS: Array<{ id: ResettableModule; label: string }> = [
  { id: 'students', label: 'Data Siswa' },
  { id: 'teachers', label: 'Data Guru' },
  { id: 'schedules', label: 'Jadwal Pelajaran' },
  { id: 'attendances', label: 'Absensi Siswa' },
  { id: 'grades', label: 'Nilai & Rapor' },
  { id: 'news', label: 'Berita & Pengumuman' },
  { id: 'books', label: 'Katalog Buku' },
  { id: 'loans', label: 'Riwayat Peminjaman' },
  { id: 'calendarEvents', label: 'Kalender Akademik' },
  { id: 'chat', label: 'Riwayat Pesan' },
  { id: 'notifications', label: 'Notifikasi' },
  { id: 'activityLogs', label: 'Riwayat Aktivitas' },
  { id: 'quizHistory', label: 'Riwayat Kuis' },
  { id: 'users', label: 'Akun Pengguna' },
];

export default function AktivitasData() {
  const { activityLogs, exportBackupSnapshot, importBackupSnapshot, resetData } = useApp();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('Semua');

  // Restore confirmation
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingRestoreJson, setPendingRestoreJson] = useState<string | null>(null);
  const [pendingFileName, setPendingFileName] = useState('');

  // Reset modal
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetMode, setResetMode] = useState<'all' | 'selected'>('selected');
  const [selectedModules, setSelectedModules] = useState<ResettableModule[]>([]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activityLogs
      .filter(l => (actionFilter === 'Semua' ? true : l.action === actionFilter))
      .filter(
        l =>
          !q ||
          l.userName.toLowerCase().includes(q) ||
          l.module.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q)
      );
  }, [activityLogs, query, actionFilter]);

  const handleExportJSON = () => {
    const snapshot = exportBackupSnapshot();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_SMPN1_${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup seluruh data berhasil diekspor ke JSON.');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      try {
        const parsed = JSON.parse(content);
        if (!parsed?.data || typeof parsed.data !== 'object') {
          showToast('File JSON tidak sesuai format backup aplikasi.', 'error');
          return;
        }
        setPendingFileName(file.name);
        setPendingRestoreJson(content);
      } catch {
        showToast('Gagal membaca file JSON. Pastikan berkas tidak rusak.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmRestore = () => {
    if (!pendingRestoreJson) return;
    const res = importBackupSnapshot(pendingRestoreJson);
    if (res.ok) {
      showToast('Restore berhasil! Seluruh data telah dipulihkan.');
    } else {
      showToast(res.error || 'Restore gagal.', 'error');
    }
    setPendingRestoreJson(null);
  };

  const toggleResetModule = (id: ResettableModule) => {
    setSelectedModules(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const handleExecuteReset = () => {
    if (resetMode === 'all') {
      resetData('all');
      showToast('Seluruh data aplikasi berhasil direset ke awal.', 'info');
    } else {
      if (selectedModules.length === 0) {
        showToast('Pilih minimal satu modul untuk direset.', 'error');
        return;
      }
      resetData(selectedModules);
      showToast(`${selectedModules.length} modul berhasil direset.`, 'info');
    }
    setSelectedModules([]);
    setResetModalOpen(false);
  };

  return (
    <ModuleWrapper
      title="Riwayat Aktivitas & Manajemen Data"
      subtitle="Pantau log aktivitas pengguna, ekspor/impor backup JSON, atau reset data aplikasi secara selektif"
    >
      {/* Backup, Restore & Reset Cards */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className={`${cardClass} p-5 flex flex-col justify-between gap-4`}>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Backup Data (Ekspor JSON)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Unduh seluruh isi localStorage aplikasi (siswa, guru, nilai, absensi, buku, pesan, dan lainnya) ke satu file JSON.
            </p>
          </div>
          <button type="button" onClick={handleExportJSON} className={btnPrimaryClass}>
            <Download size={16} /> Ekspor Backup JSON
          </button>
        </div>

        <div className={`${cardClass} p-5 flex flex-col justify-between gap-4`}>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Restore Data (Impor JSON)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Pulihkan data dari file backup JSON sebelumnya. Struktur file akan divalidasi sebelum mengganti data aktif.
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={btnSecondaryClass}
          >
            <Upload size={16} /> Pilih File Backup
          </button>
        </div>

        <div className={`${cardClass} p-5 flex flex-col justify-between gap-4`}>
          <div>
            <h3 className="text-sm font-bold text-red-600 dark:text-red-400">
              Reset Data Aplikasi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Kembalikan seluruh data atau modul tertentu ke data awal demo. Tindakan ini membutuhkan konfirmasi eksplisit.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setResetMode('selected');
              setSelectedModules([]);
              setResetModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
          >
            <RotateCcw size={16} /> Reset Data
          </button>
        </div>
      </div>

      {/* Activity Log */}
      <div className={`${cardClass} overflow-hidden`}>
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Riwayat Aktivitas Sistem ({filteredLogs.length})
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Mencatat login, logout, penambahan, perubahan, dan penghapusan data
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Cari pengguna/aktivitas..."
                className={`${inputClass} pl-9 sm:w-56`}
              />
            </div>
            <select
              value={actionFilter}
              onChange={e => setActionFilter(e.target.value)}
              className={`${inputClass} sm:w-36`}
            >
              <option value="Semua">Semua Aksi</option>
              <option value="Login">Login</option>
              <option value="Logout">Logout</option>
              <option value="Tambah">Tambah</option>
              <option value="Edit">Edit</option>
              <option value="Hapus">Hapus</option>
              <option value="Pinjam">Pinjam</option>
              <option value="Kembali">Kembali</option>
              <option value="Backup">Backup</option>
              <option value="Restore">Restore</option>
              <option value="Reset">Reset</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[720px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold w-40">Tanggal & Waktu</th>
                <th className="px-4 py-3 font-semibold">Pengguna</th>
                <th className="px-4 py-3 font-semibold w-24">Aksi</th>
                <th className="px-4 py-3 font-semibold w-36">Modul</th>
                <th className="px-4 py-3 font-semibold">Keterangan Aktivitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredLogs.slice(0, 80).map(log => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {formatDateTimeID(log.timestamp)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{log.userName}</div>
                    <div className="text-[10px] text-slate-400 capitalize">{log.userRole}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-primary-600 dark:text-primary-400">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{log.module}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{log.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Restore Modal */}
      <ConfirmModal
        open={!!pendingRestoreJson}
        onClose={() => setPendingRestoreJson(null)}
        onConfirm={confirmRestore}
        title="Konfirmasi Restore Data"
        message={`Berkas "${pendingFileName}" valid. Apakah Anda yakin ingin mengganti seluruh data aplikasi saat ini dengan isi backup tersebut?`}
        confirmLabel="Ya, Restore Sekarang"
      />

      {/* Reset Data Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Data Aplikasi"
        subtitle="Pilih reset seluruh data atau hanya modul tertentu."
      >
        <div className="space-y-4">
          <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setResetMode('selected')}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                resetMode === 'selected'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              Modul Tertentu
            </button>
            <button
              type="button"
              onClick={() => setResetMode('all')}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                resetMode === 'all'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              Seluruh Data
            </button>
          </div>

          {resetMode === 'all' ? (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-3 text-xs text-red-700 dark:text-red-300">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Seluruh data siswa, guru, jadwal, absensi, nilai, berita, perpustakaan, kalender, pesan, aktivitas, dan akun akan dikembalikan ke setelan awal demo. Pastikan Anda sudah melakukan Backup JSON jika diperlukan.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {RESET_OPTIONS.map(opt => (
                <label
                  key={opt.id}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedModules.includes(opt.id)}
                    onChange={() => toggleResetModule(opt.id)}
                    className="w-4 h-4 accent-red-600"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setResetModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button
              type="button"
              onClick={handleExecuteReset}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
            >
              {resetMode === 'all' ? 'Reset Seluruh Data' : `Reset (${selectedModules.length} Modul)`}
            </button>
          </div>
        </div>
      </Modal>
    </ModuleWrapper>
  );
}
