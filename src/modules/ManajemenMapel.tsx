import { useState, useMemo, FormEvent } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { SubjectItem } from '../types';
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

export default function ManajemenMapel() {
  const { subjectItems, teachers, addSubjectItem, updateSubjectItem, deleteSubjectItem } = useApp();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SubjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SubjectItem | null>(null);

  const [form, setForm] = useState<Omit<SubjectItem, 'id'>>({
    name: '',
    code: '',
    teacherId: '',
    hoursPerWeek: 3,
    kkm: 75,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjectItems.filter(s => {
      if (!q) return true;
      const teacher = teachers.find(t => t.id === s.teacherId)?.name || '';
      return s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || teacher.toLowerCase().includes(q);
    });
  }, [subjectItems, teachers, query]);

  const totalHours = subjectItems.reduce((sum, s) => sum + s.hoursPerWeek, 0);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', code: '', teacherId: teachers[0]?.id || '', hoursPerWeek: 3, kkm: 75 });
    setFormOpen(true);
  };

  const openEdit = (s: SubjectItem) => {
    setEditing(s);
    setForm({
      name: s.name,
      code: s.code,
      teacherId: s.teacherId || '',
      hoursPerWeek: s.hoursPerWeek,
      kkm: s.kkm,
    });
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      showToast('Nama dan kode mata pelajaran wajib diisi.', 'error');
      return;
    }
    const payload = {
      ...form,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      hoursPerWeek: Math.max(1, Number(form.hoursPerWeek) || 1),
      kkm: Math.min(100, Math.max(0, Number(form.kkm) || 75)),
    };
    if (editing) {
      updateSubjectItem(editing.id, payload);
      showToast(`Mata pelajaran ${payload.name} berhasil diperbarui.`);
    } else {
      addSubjectItem(payload);
      showToast(`Mata pelajaran ${payload.name} berhasil ditambahkan.`);
    }
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Manajemen Mata Pelajaran"
      subtitle="Atur daftar mata pelajaran, guru pengampu, jam pelajaran per minggu, dan standar KKM"
      action={
        <button type="button" onClick={openAdd} className={btnPrimaryClass}>
          <Plus size={16} /> Tambah Mapel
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
            placeholder="Cari mapel, kode, atau guru pengampu..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Total: <strong className="font-mono text-slate-800 dark:text-slate-100 tabular-nums">{subjectItems.length}</strong> mapel ·{' '}
          <strong className="font-mono text-primary-600 dark:text-primary-400 tabular-nums">{totalHours}</strong> JP/minggu
        </div>
      </div>

      <div className={`${cardClass} overflow-hidden`}>
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Mata pelajaran tidak ditemukan" description="Coba ubah kata kunci pencarian atau tambah mapel baru." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Kode</th>
                  <th className="px-4 py-3 font-semibold">Mata Pelajaran</th>
                  <th className="px-4 py-3 font-semibold">Guru Pengampu</th>
                  <th className="px-4 py-3 text-center font-semibold">Jam / Minggu</th>
                  <th className="px-4 py-3 text-center font-semibold">KKM</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map(item => {
                  const teacher = teachers.find(t => t.id === item.teacherId);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-mono font-semibold text-primary-600 dark:text-primary-400">{item.code}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">{item.name}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{teacher?.name || '-'}</td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">{item.hoursPerWeek} JP</td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">{item.kkm}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Nama Mata Pelajaran *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Informatika"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kode *</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value })}
                placeholder="INF"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Guru Pengampu</label>
            <select
              value={form.teacherId}
              onChange={e => setForm({ ...form, teacherId: e.target.value })}
              className={inputClass}
            >
              <option value="">-- Pilih Guru --</option>
              {teachers.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Jam / Minggu</label>
              <input
                type="number"
                min={1}
                max={12}
                value={form.hoursPerWeek}
                onChange={e => setForm({ ...form, hoursPerWeek: Number(e.target.value) })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>KKM (0–100)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.kkm}
                onChange={e => setForm({ ...form, kkm: Number(e.target.value) })}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Tambahkan Mapel'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteSubjectItem(deleteTarget.id);
            showToast(`Mata pelajaran ${deleteTarget.name} dihapus.`, 'info');
          }
        }}
        title="Hapus Mata Pelajaran"
        message={`Hapus mata pelajaran "${deleteTarget?.name}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
