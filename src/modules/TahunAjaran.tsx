import { useState, FormEvent } from 'react';
import { CalendarRange, Plus, CheckCircle2, Archive, Trash2, RotateCcw } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { AcademicYear } from '../types';
import { formatDateID, todayISO, offsetDaysISO } from '../utils/helpers';
import {
  ConfirmModal,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

export default function TahunAjaran() {
  const {
    academicYears,
    activeAcademicYear,
    addAcademicYear,
    setActiveAcademicYear,
    toggleArchiveAcademicYear,
    deleteAcademicYear,
  } = useApp();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AcademicYear | null>(null);
  const [form, setForm] = useState<Omit<AcademicYear, 'id'>>({
    year: '2027/2028',
    semester: 'Ganjil',
    isActive: false,
    isArchived: false,
    startDate: todayISO(),
    endDate: offsetDaysISO(180),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.year.trim()) {
      showToast('Tahun ajaran wajib diisi (contoh: 2026/2027).', 'error');
      return;
    }
    addAcademicYear({ ...form, year: form.year.trim() });
    showToast(`Periode ${form.year} (${form.semester}) berhasil ditambahkan.`);
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Manajemen Tahun Ajaran"
      subtitle="Tetapkan tahun ajaran & semester aktif serta arsipkan periode sebelumnya"
      action={
        <button type="button" onClick={() => setFormOpen(true)} className={btnPrimaryClass}>
          <Plus size={16} /> Tambah Periode
        </button>
      }
    >
      {/* Active Year Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1a73e8] to-[#0d47a1] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <CalendarRange size={24} />
          </div>
          <div>
            <div className="text-xs text-blue-100 font-medium">Periode Akademik Aktif Saat Ini</div>
            <div className="text-2xl font-bold tracking-tight mt-0.5 font-mono">
              {activeAcademicYear.year} — Semester {activeAcademicYear.semester}
            </div>
            <div className="text-xs text-blue-100 mt-0.5">
              {formatDateID(activeAcademicYear.startDate)} s.d. {formatDateID(activeAcademicYear.endDate)}
            </div>
          </div>
        </div>
        <div className="text-xs font-semibold text-white/90">
          Terhubung ke Dashboard, Rapor &amp; Portal Ortu
        </div>
      </div>

      {/* Table */}
      <div className={`${cardClass} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[680px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Tahun Ajaran</th>
                <th className="px-4 py-3 font-semibold">Semester</th>
                <th className="px-4 py-3 font-semibold">Rentang Tanggal</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {academicYears.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-slate-100">{item.year}</td>
                  <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-300">{item.semester}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {formatDateID(item.startDate)} – {formatDateID(item.endDate)}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {item.isActive ? (
                      <span className="text-emerald-600 dark:text-emerald-400">Aktif</span>
                    ) : item.isArchived ? (
                      <span className="text-slate-400">Diarsipkan</span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400">Nonaktif</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      {!item.isActive && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveAcademicYear(item.id);
                            showToast(`Tahun ajaran ${item.year} (${item.semester}) diaktifkan.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-500/15 cursor-pointer"
                        >
                          <CheckCircle2 size={13} /> Aktifkan
                        </button>
                      )}
                      {!item.isActive && (
                        <button
                          type="button"
                          onClick={() => {
                            toggleArchiveAcademicYear(item.id);
                            showToast(item.isArchived ? 'Arsip dipulihkan.' : 'Periode berhasil diarsipkan.', 'info');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          {item.isArchived ? <RotateCcw size={13} /> : <Archive size={13} />}
                          {item.isArchived ? 'Pulihkan' : 'Arsipkan'}
                        </button>
                      )}
                      {!item.isActive && academicYears.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Tambah Tahun Ajaran">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Tahun Ajaran *</label>
              <input
                type="text"
                required
                value={form.year}
                onChange={e => setForm({ ...form, year: e.target.value })}
                placeholder="2026/2027"
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Semester</label>
              <select
                value={form.semester}
                onChange={e => setForm({ ...form, semester: e.target.value as 'Ganjil' | 'Genap' })}
                className={inputClass}
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Tanggal Mulai</label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => setForm({ ...form, startDate: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tanggal Selesai</label>
              <input
                type="date"
                value={form.endDate}
                onChange={e => setForm({ ...form, endDate: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={e => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-slate-300"
            />
            Langsung jadikan tahun ajaran aktif
          </label>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan Periode</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteAcademicYear(deleteTarget.id);
            showToast('Periode tahun ajaran dihapus.', 'info');
          }
        }}
        title="Hapus Tahun Ajaran"
        message={`Hapus periode ${deleteTarget?.year} (${deleteTarget?.semester})?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
