import { useState, useMemo, FormEvent } from 'react';
import { Plus, CheckCircle2, Clock, AlertTriangle, Trash2 } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { Assignment } from '../types';
import { formatDateID, offsetDaysISO, todayISO } from '../utils/helpers';
import {
  ConfirmModal,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

export default function TugasSiswa() {
  const {
    currentUser,
    students,
    schoolClasses,
    subjectItems,
    assignments,
    addAssignment,
    deleteAssignment,
    toggleAssignmentDone,
  } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';
  const linkedStudent = currentUser?.linkedStudentId
    ? students.find(s => s.id === currentUser.linkedStudentId)
    : undefined;

  const [classFilter, setClassFilter] = useState<string>(linkedStudent?.class || 'Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);

  const [form, setForm] = useState({
    title: '',
    subject: subjectItems[0]?.name || 'Matematika',
    className: schoolClasses[0]?.name || '7A',
    description: '',
    dueDate: offsetDaysISO(7),
  });

  const visibleAssignments = useMemo(() => {
    const today = todayISO();
    return assignments
      .filter(a => {
        if (currentUser?.role === 'siswa' && linkedStudent) {
          return a.className === linkedStudent.class;
        }
        return classFilter === 'Semua' ? true : a.className === classFilter;
      })
      .map(a => {
        const isStudentDone = linkedStudent
          ? a.completedByStudentIds.includes(linkedStudent.id)
          : false;
        const status: 'Selesai' | 'Terlambat' | 'Belum Dikerjakan' = isStudentDone
          ? 'Selesai'
          : a.dueDate < today
          ? 'Terlambat'
          : 'Belum Dikerjakan';
        return { ...a, studentStatus: status, isStudentDone };
      });
  }, [assignments, classFilter, currentUser, linkedStudent]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      showToast('Judul dan deskripsi tugas wajib diisi.', 'error');
      return;
    }
    addAssignment({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      createdBy: currentUser?.name || 'Guru',
    });
    showToast(`Tugas "${form.title}" berhasil dibuat & dikirim ke notifikasi.`);
    setForm({
      title: '',
      subject: subjectItems[0]?.name || 'Matematika',
      className: schoolClasses[0]?.name || '7A',
      description: '',
      dueDate: offsetDaysISO(7),
    });
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Tugas Siswa"
      subtitle={
        canManage
          ? 'Buat dan pantau tugas mata pelajaran per kelas beserta tenggat pengumpulan'
          : `Daftar tugas kelas ${linkedStudent?.class || '-'} — tandai tugas yang telah Anda selesaikan`
      }
      action={
        canManage && (
          <button type="button" onClick={() => setFormOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} /> Buat Tugas
          </button>
        )
      }
    >
      {canManage && (
        <div className={`${cardClass} p-4 flex items-center gap-2 overflow-x-auto`}>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 shrink-0">Filter Kelas:</span>
          {['Semua', ...schoolClasses.map(c => c.name)].map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setClassFilter(c)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                classFilter === c
                  ? 'bg-primary-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {c === 'Semua' ? 'Semua' : `Kelas ${c}`}
            </button>
          ))}
        </div>
      )}

      {visibleAssignments.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState title="Belum ada tugas" description="Tugas mata pelajaran untuk kelas yang dipilih akan tampil di sini." />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {visibleAssignments.map(a => {
            const classCount = students.filter(s => s.class === a.className).length;
            const doneCount = a.completedByStudentIds.length;
            return (
              <div key={a.id} className={`${cardClass} p-5 flex flex-col gap-3`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                      {a.subject} · Kelas {a.className}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                      {a.title}
                    </h3>
                  </div>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(a)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer shrink-0"
                      title="Hapus tugas"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {a.description}
                </p>

                <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-slate-500 dark:text-slate-400">
                    Tenggat: <strong className="font-mono text-slate-800 dark:text-slate-100">{formatDateID(a.dueDate)}</strong>
                    {canManage && (
                      <span className="ml-2">
                        · Selesai: <strong className="font-mono text-emerald-600 dark:text-emerald-400">{doneCount}/{classCount}</strong>
                      </span>
                    )}
                  </div>

                  {currentUser?.role === 'siswa' && linkedStudent ? (
                    <button
                      type="button"
                      onClick={() => {
                        toggleAssignmentDone(a.id, linkedStudent.id);
                        showToast(
                          a.isStudentDone
                            ? 'Status tugas diubah menjadi Belum Dikerjakan.'
                            : 'Tugas berhasil ditandai Selesai!',
                          'info'
                        );
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        a.studentStatus === 'Selesai'
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : a.studentStatus === 'Terlambat'
                          ? 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300'
                          : 'bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-300'
                      }`}
                    >
                      {a.studentStatus === 'Selesai' ? (
                        <CheckCircle2 size={14} />
                      ) : a.studentStatus === 'Terlambat' ? (
                        <AlertTriangle size={14} />
                      ) : (
                        <Clock size={14} />
                      )}
                      {a.studentStatus}
                    </button>
                  ) : (
                    <span
                      className={`text-xs font-semibold ${
                        a.dueDate < todayISO() ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {a.dueDate < todayISO() ? 'Lewat Tenggat' : 'Aktif'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Buat Tugas Baru">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Judul Tugas *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Contoh: Latihan Soal Aljabar Bab 3"
              className={inputClass}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Mata Pelajaran</label>
              <select
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
                className={inputClass}
              >
                {subjectItems.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Kelas Tujuan</label>
              <select
                value={form.className}
                onChange={e => setForm({ ...form, className: e.target.value })}
                className={inputClass}
              >
                {schoolClasses.map(c => <option key={c.id} value={c.name}>Kelas {c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Tanggal Pengumpulan *</label>
            <input
              type="date"
              required
              value={form.dueDate}
              onChange={e => setForm({ ...form, dueDate: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Deskripsi Tugas *</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Jelaskan instruksi pengerjaan dan pengumpulan..."
              className={`${inputClass} resize-none`}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Publikasikan Tugas</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteAssignment(deleteTarget.id);
            showToast('Tugas berhasil dihapus.', 'info');
          }
        }}
        title="Hapus Tugas"
        message={`Hapus tugas "${deleteTarget?.title}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
