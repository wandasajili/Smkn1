import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { StudentTransfer } from '../types';
import { AdvancedDataTable, TableColumn } from '../components/AdvancedDataTable';
import {
  ConfirmModal,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';
import { formatDateID, todayISO } from '../utils/helpers';

const STATUS_BADGE: Record<StudentTransfer['status'], string> = {
  Menunggu: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  Disetujui: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Ditolak: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
};

export const MutasiSiswa = () => {
  const {
    studentTransfers,
    schoolClasses,
    addStudentTransfer,
    updateStudentTransferStatus,
    deleteStudentTransfer,
    currentUser,
    language,
  } = useApp();
  const { showToast } = useToast();
  const isAdmin = currentUser?.role === 'admin';

  const [typeFilter, setTypeFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<StudentTransfer | null>(null);
  const [form, setForm] = useState<{
    studentName: string;
    nis: string;
    type: StudentTransfer['type'];
    date: string;
    schoolName: string;
    reason: string;
    targetClass: string;
  }>({
    studentName: '',
    nis: '',
    type: 'Pindah Masuk',
    date: todayISO(),
    schoolName: '',
    reason: '',
    targetClass: schoolClasses[0]?.name || '7A',
  });

  const filtered = useMemo(() => {
    if (typeFilter === 'ALL') return studentTransfers;
    return studentTransfers.filter(t => t.type === typeFilter || t.status === typeFilter);
  }, [studentTransfers, typeFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.studentName.trim() || !form.schoolName.trim() || !form.reason.trim()) {
      showToast('Lengkapi nama siswa, sekolah asal/tujuan, dan alasan mutasi.', 'error');
      return;
    }
    addStudentTransfer({
      studentName: form.studentName.trim(),
      nis: form.nis.trim() || undefined,
      type: form.type,
      date: form.date,
      schoolName: form.schoolName.trim(),
      reason: form.reason.trim(),
      targetClass: form.type === 'Pindah Masuk' ? form.targetClass : undefined,
      status: 'Menunggu',
    });
    showToast(`Pengajuan mutasi ${form.studentName} berhasil dicatat.`, 'success');
    setModalOpen(false);
    setForm({
      studentName: '',
      nis: '',
      type: 'Pindah Masuk',
      date: todayISO(),
      schoolName: '',
      reason: '',
      targetClass: schoolClasses[0]?.name || '7A',
    });
  };

  const columns: TableColumn<StudentTransfer>[] = [
    {
      key: 'studentName',
      label: 'Nama Siswa',
      sortable: true,
      sortValue: r => r.studentName,
      render: r => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-slate-100">{r.studentName}</p>
          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {r.nis ? `NIS: ${r.nis}` : 'NIS menyusul'}
            {r.targetClass ? ` • Kelas ${r.targetClass}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Jenis Mutasi',
      sortable: true,
      sortValue: r => r.type,
      render: r => (
        <span
          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            r.type === 'Pindah Masuk'
              ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {r.type}
        </span>
      ),
    },
    {
      key: 'schoolName',
      label: 'Sekolah Asal / Tujuan',
      render: r => <span className="text-slate-700 dark:text-slate-300">{r.schoolName}</span>,
    },
    {
      key: 'date',
      label: 'Tanggal',
      sortable: true,
      sortValue: r => r.date,
      render: r => (
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
          {formatDateID(r.date)}
        </span>
      ),
    },
    {
      key: 'reason',
      label: 'Alasan',
      render: r => (
        <span className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{r.reason}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortValue: r => r.status,
      render: r => (
        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_BADGE[r.status]}`}>
          {r.status}
        </span>
      ),
    },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            label: 'Aksi',
            align: 'right' as const,
            render: (r: StudentTransfer) => (
              <div className="inline-flex items-center gap-1">
                {r.status === 'Menunggu' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        updateStudentTransferStatus(r.id, 'Disetujui');
                        showToast(`Mutasi ${r.studentName} disetujui.`, 'success');
                      }}
                      className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                      title="Setujui"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateStudentTransferStatus(r.id, 'Ditolak');
                        showToast(`Mutasi ${r.studentName} ditolak.`, 'info');
                      }}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                      title="Tolak"
                    >
                      <X size={16} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setDeleting(r)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                  title="Hapus"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const stats = {
    masuk: studentTransfers.filter(t => t.type === 'Pindah Masuk').length,
    keluar: studentTransfers.filter(t => t.type === 'Pindah Keluar').length,
    menunggu: studentTransfers.filter(t => t.status === 'Menunggu').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Student Transfers' : 'Sistem Mutasi Siswa'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Record incoming and outgoing student transfers with admin approval workflow.'
              : 'Pencatatan siswa pindah masuk dan pindah keluar lengkap dengan persetujuan admin.'}
          </p>
        </div>
        {isAdmin && (
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} />
            Catat Mutasi
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <ArrowLeftRight size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Pindah Masuk</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {stats.masuk}
            </p>
          </div>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Pindah Keluar</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
            {stats.keluar}
          </p>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Menunggu Persetujuan</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1">
            {stats.menunggu}
          </p>
        </div>
      </div>

      <AdvancedDataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Cari nama siswa, sekolah, atau alasan..."
        searchKeys={r => `${r.studentName} ${r.schoolName} ${r.reason} ${r.type}`}
        filterLabel="Filter Mutasi"
        filterValue={typeFilter}
        onFilterChange={setTypeFilter}
        filterOptions={[
          { label: 'Semua Mutasi', value: 'ALL' },
          { label: 'Pindah Masuk', value: 'Pindah Masuk' },
          { label: 'Pindah Keluar', value: 'Pindah Keluar' },
          { label: 'Status: Menunggu', value: 'Menunggu' },
          { label: 'Status: Disetujui', value: 'Disetujui' },
        ]}
        emptyTitle="Belum ada riwayat mutasi"
        emptyDescription="Gunakan tombol Catat Mutasi untuk menambahkan data perpindahan siswa."
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Catat Mutasi Siswa">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Jenis Mutasi</label>
              <div className="grid grid-cols-2 gap-2">
                {(['Pindah Masuk', 'Pindah Keluar'] as const).map(opt => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, type: opt }))}
                    className={`py-2 px-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                      form.type === opt
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Nama Siswa *</label>
              <input
                type="text"
                required
                value={form.studentName}
                onChange={e => setForm(f => ({ ...f, studentName: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>NIS</label>
              <input
                type="text"
                value={form.nis}
                onChange={e => setForm(f => ({ ...f, nis: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tanggal Mutasi *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className={inputClass}
              />
            </div>
            {form.type === 'Pindah Masuk' && (
              <div>
                <label className={labelClass}>Kelas Penempatan</label>
                <select
                  value={form.targetClass}
                  onChange={e => setForm(f => ({ ...f, targetClass: e.target.value }))}
                  className={inputClass}
                >
                  {schoolClasses.map(c => (
                    <option key={c.id} value={c.name}>
                      Kelas {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label className={labelClass}>
                {form.type === 'Pindah Masuk' ? 'Sekolah Asal *' : 'Sekolah Tujuan *'}
              </label>
              <input
                type="text"
                required
                value={form.schoolName}
                onChange={e => setForm(f => ({ ...f, schoolName: e.target.value }))}
                placeholder="Contoh: SMP Negeri 5 Bandung"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Alasan Mutasi *</label>
              <textarea
                rows={3}
                required
                value={form.reason}
                onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                placeholder="Jelaskan alasan perpindahan siswa..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Pengajuan
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteStudentTransfer(deleting.id);
            showToast('Riwayat mutasi dihapus.', 'info');
          }
        }}
        title="Hapus Riwayat Mutasi?"
        message={`Catatan mutasi atas nama ${deleting?.studentName} akan dihapus.`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </div>
  );
};
