import { useState, useMemo, useEffect, FormEvent } from 'react';
import { Plus, Search, Pencil, Trash2, Mail, Phone } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { CLASSES, SUBJECTS } from '../data/mockData';
import { ClassName, Subject, Teacher } from '../types';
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

const emptyForm: Omit<Teacher, 'id'> = {
  nip: '',
  name: '',
  subject: 'Matematika',
  classesTaught: ['7A'],
  homeroomClass: undefined,
  phone: '',
  email: '',
};

export default function DataGuru() {
  const { teachers, schedules, addTeacher, updateTeacher, deleteTeacher, navPayload, clearNavPayload } = useApp();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'Semua' | Subject>('Semua');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [form, setForm] = useState<Omit<Teacher, 'id'>>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);

  useEffect(() => {
    if (navPayload?.searchQuery) {
      setQuery(navPayload.searchQuery);
      clearNavPayload();
    }
  }, [navPayload, clearNavPayload]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teachers
      .filter(t => (subjectFilter === 'Semua' ? true : t.subject === subjectFilter))
      .filter(
        t =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.nip.toLowerCase().includes(q)
      );
  }, [teachers, query, subjectFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditing(t);
    setForm({
      nip: t.nip,
      name: t.name,
      subject: t.subject,
      classesTaught: [...t.classesTaught],
      homeroomClass: t.homeroomClass,
      phone: t.phone || '',
      email: t.email || '',
    });
    setFormOpen(true);
  };

  const toggleClass = (cls: ClassName) => {
    setForm(prev => {
      const exists = prev.classesTaught.includes(cls);
      return {
        ...prev,
        classesTaught: exists
          ? prev.classesTaught.filter(c => c !== cls)
          : [...prev.classesTaught, cls].sort(),
      };
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.nip.trim()) {
      showToast('NIP dan Nama guru wajib diisi.', 'error');
      return;
    }
    if (form.classesTaught.length === 0) {
      showToast('Pilih minimal satu kelas yang diajar.', 'error');
      return;
    }
    if (editing) {
      updateTeacher(editing.id, { ...form, name: form.name.trim(), nip: form.nip.trim() });
      showToast(`Profil guru ${form.name} berhasil diperbarui.`);
    } else {
      addTeacher({ ...form, name: form.name.trim(), nip: form.nip.trim() });
      showToast(`Guru ${form.name} berhasil ditambahkan.`);
    }
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Manajemen Data Guru"
      subtitle={`Total ${teachers.length} tenaga pendidik · Terhubung langsung dengan Jadwal Pelajaran & Komunikasi Wali Kelas`}
      action={
        <button type="button" onClick={openAdd} className={btnPrimaryClass}>
          <Plus size={16} /> Tambah Guru
        </button>
      }
    >
      {/* Filters */}
      <div className={`${cardClass} p-4 flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center`}>
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Cari nama, NIP, atau mapel..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <select
          value={subjectFilter}
          onChange={e => setSubjectFilter(e.target.value as 'Semua' | Subject)}
          className={`${inputClass} md:w-56`}
        >
          <option value="Semua">Semua Mata Pelajaran</option>
          {SUBJECTS.map(sub => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState
            title="Guru tidak ditemukan"
            description="Coba ubah kata kunci pencarian atau filter mata pelajaran."
          />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(t => {
            const slotCount = schedules.filter(s => s.teacherId === t.id).length;
            return (
              <div key={t.id} className={`${cardClass} p-5 flex flex-col gap-4 hover:border-primary-300 dark:hover:border-primary-700 transition-colors`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={t.name} size="md" />
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                        {t.name}
                      </h4>
                      <p className="text-xs font-medium text-primary-600 dark:text-primary-400">
                        {t.subject}
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
                        NIP {t.nip}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(t)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                      title="Edit Guru"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(t)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                      title="Hapus Guru"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Kelas diajar</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">
                      {t.classesTaught.join(', ')}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Wali kelas</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {t.homeroomClass ? `Kelas ${t.homeroomClass}` : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 dark:text-slate-400">Beban jadwal</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {slotCount} jam/minggu
                    </span>
                  </div>
                </div>

                {(t.email || t.phone) && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t.phone && (
                      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                        <Phone size={12} /> {t.phone}
                      </span>
                    )}
                    {t.email && (
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <Mail size={12} /> {t.email}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Teacher Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Profil Guru' : 'Tambah Guru Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>NIP *</label>
              <input
                type="text"
                required
                value={form.nip}
                onChange={e => setForm({ ...form, nip: e.target.value })}
                className={`${inputClass} font-mono`}
                placeholder="198501012010011001"
              />
            </div>
            <div>
              <label className={labelClass}>Mata Pelajaran *</label>
              <select
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value as Subject })}
                className={inputClass}
              >
                {SUBJECTS.map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Nama Lengkap & Gelar *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              placeholder="Contoh: Dra. Maya Kartika, M.Pd"
            />
          </div>

          <div>
            <label className={labelClass}>Kelas yang Diajar *</label>
            <div className="flex flex-wrap gap-2">
              {CLASSES.map(cls => {
                const active = form.classesTaught.includes(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => toggleClass(cls)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary-500 border-primary-500 text-white'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Wali Kelas (Opsional)</label>
              <select
                value={form.homeroomClass || ''}
                onChange={e =>
                  setForm({ ...form, homeroomClass: (e.target.value || undefined) as ClassName | undefined })
                }
                className={inputClass}
              >
                <option value="">Bukan Wali Kelas</option>
                {CLASSES.map(cls => (
                  <option key={cls} value={cls}>Wali Kelas {cls}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>No. Telepon</label>
              <input
                type="text"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
                placeholder="0812-xxxx-xxxx"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className={inputClass}
              placeholder="nama@smpn1.sch.id"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Tambahkan Guru'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTeacher(deleteTarget.id);
            showToast(`Guru ${deleteTarget.name} telah dihapus.`, 'info');
          }
        }}
        title="Hapus Data Guru"
        message={`Hapus guru "${deleteTarget?.name}"? Slot jadwal pelajaran yang diasuh guru ini juga akan ikut dihapus.`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
