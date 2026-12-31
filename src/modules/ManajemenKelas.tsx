import { useState, useMemo, FormEvent } from 'react';
import { Building2, Plus, Pencil, Trash2, Users, Search } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { SchoolClass } from '../types';
import {
  Avatar,
  ConfirmModal,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

export default function ManajemenKelas() {
  const {
    schoolClasses,
    teachers,
    students,
    addSchoolClass,
    updateSchoolClass,
    deleteSchoolClass,
  } = useApp();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'Semua' | 7 | 8 | 9>('Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SchoolClass | null>(null);
  const [detailClass, setDetailClass] = useState<SchoolClass | null>(null);

  const [form, setForm] = useState<Omit<SchoolClass, 'id'>>({
    name: '',
    gradeLevel: 7,
    homeroomTeacherId: '',
    capacity: 32,
    room: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schoolClasses
      .filter(c => (gradeFilter === 'Semua' ? true : c.gradeLevel === gradeFilter))
      .filter(c => {
        if (!q) return true;
        const wali = teachers.find(t => t.id === c.homeroomTeacherId)?.name || '';
        return c.name.toLowerCase().includes(q) || wali.toLowerCase().includes(q) || (c.room || '').toLowerCase().includes(q);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [schoolClasses, gradeFilter, query, teachers]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', gradeLevel: 7, homeroomTeacherId: teachers[0]?.id || '', capacity: 32, room: '' });
    setFormOpen(true);
  };

  const openEdit = (c: SchoolClass) => {
    setEditing(c);
    setForm({
      name: c.name,
      gradeLevel: c.gradeLevel,
      homeroomTeacherId: c.homeroomTeacherId || '',
      capacity: c.capacity,
      room: c.room || '',
    });
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Nama kelas wajib diisi.', 'error');
      return;
    }
    const payload = { ...form, name: form.name.trim().toUpperCase(), capacity: Math.max(1, Number(form.capacity) || 32) };
    if (editing) {
      updateSchoolClass(editing.id, payload);
      showToast(`Kelas ${payload.name} berhasil diperbarui.`);
    } else {
      addSchoolClass(payload);
      showToast(`Kelas ${payload.name} berhasil ditambahkan.`);
    }
    setFormOpen(false);
  };

  const detailStudents = detailClass
    ? students.filter(s => s.class === detailClass.name).sort((a, b) => a.name.localeCompare(b.name))
    : [];

  return (
    <ModuleWrapper
      title="Manajemen Kelas"
      subtitle="Kelola rombongan belajar, wali kelas, kapasitas ruang, dan daftar siswa per kelas"
      action={
        <button type="button" onClick={openAdd} className={btnPrimaryClass}>
          <Plus size={16} /> Tambah Kelas
        </button>
      }
    >
      <div className={`${cardClass} p-4 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center`}>
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Cari nama kelas, wali kelas, atau ruang..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {(['Semua', 7, 8, 9] as const).map(lvl => (
            <button
              key={lvl}
              type="button"
              onClick={() => setGradeFilter(lvl)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                gradeFilter === lvl
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lvl === 'Semua' ? 'Semua' : `Tingkat ${lvl}`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState title="Belum ada kelas ditemukan" description="Tambahkan rombongan belajar baru atau ubah kata kunci pencarian." />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(cls => {
            const wali = teachers.find(t => t.id === cls.homeroomTeacherId);
            const count = students.filter(s => s.class === cls.name).length;
            const fillPct = Math.min(100, Math.round((count / Math.max(1, cls.capacity)) * 100));
            return (
              <div
                key={cls.id}
                className={`${cardClass} p-5 flex flex-col hover:border-primary-300 dark:hover:border-primary-700 transition-colors`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        Kelas {cls.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Tingkat {cls.gradeLevel} · {cls.room || 'Ruang belum diatur'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(cls)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                      title="Edit Kelas"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cls)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                      title="Hapus Kelas"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 mb-3">
                  <span className="text-slate-400 dark:text-slate-500">Wali Kelas: </span>
                  <span className="font-semibold">{wali?.name || 'Belum ditentukan'}</span>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Terisi</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                      {count} / {cls.capacity} siswa
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full" style={{ width: `${fillPct}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDetailClass(cls)}
                  className={`${btnSecondaryClass} mt-auto w-full text-xs py-2`}
                >
                  <Users size={14} /> Lihat Daftar Siswa ({count})
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Kelas ${editing.name}` : 'Tambah Kelas Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nama Kelas *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: 7C"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tingkat</label>
              <select
                value={form.gradeLevel}
                onChange={e => setForm({ ...form, gradeLevel: Number(e.target.value) as 7 | 8 | 9 })}
                className={inputClass}
              >
                <option value={7}>Kelas 7</option>
                <option value={8}>Kelas 8</option>
                <option value={9}>Kelas 9</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Wali Kelas</label>
            <select
              value={form.homeroomTeacherId}
              onChange={e => setForm({ ...form, homeroomTeacherId: e.target.value })}
              className={inputClass}
            >
              <option value="">-- Pilih Wali Kelas --</option>
              {teachers.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.subject})
                </option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Kapasitas Maksimal</label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.capacity}
                onChange={e => setForm({ ...form, capacity: Number(e.target.value) })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Ruang Kelas</label>
              <input
                type="text"
                value={form.room}
                onChange={e => setForm({ ...form, room: e.target.value })}
                placeholder="Contoh: Gedung A Lt. 1"
                className={inputClass}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Buat Kelas'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Students List Modal */}
      <Modal
        open={!!detailClass}
        onClose={() => setDetailClass(null)}
        title={`Daftar Siswa Kelas ${detailClass?.name || ''}`}
        subtitle={`${detailStudents.length} dari ${detailClass?.capacity || 0} kursi terisi`}
      >
        {detailStudents.length === 0 ? (
          <EmptyState
            title="Belum ada siswa di kelas ini"
            description="Tambahkan atau pindahkan siswa melalui menu Data Siswa."
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
            {detailStudents.map(s => (
              <div key={s.id} className="py-3 flex items-center gap-3">
                <Avatar name={s.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{s.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    NIS <span className="font-mono tabular-nums">{s.nis}</span> · {s.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteSchoolClass(deleteTarget.id);
            showToast(`Kelas ${deleteTarget.name} berhasil dihapus.`, 'info');
          }
        }}
        title="Hapus Kelas"
        message={`Hapus kelas ${deleteTarget?.name}? Data siswa yang ada tidak ikut terhapus.`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
