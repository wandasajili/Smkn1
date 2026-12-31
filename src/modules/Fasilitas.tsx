import { useState, ChangeEvent, FormEvent } from 'react';
import { Landmark, Plus, Trash2, MapPin, Users, Upload } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { FacilityItem } from '../types';
import {
  ConfirmModal,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

const CATEGORIES: FacilityItem['category'][] = [
  'Ruang Kelas',
  'Laboratorium',
  'Perpustakaan',
  'Kantor',
  'Kesehatan',
  'Olahraga',
];

export default function Fasilitas() {
  const { currentUser, facilities, addFacility, deleteFacility } = useApp();
  const { showToast } = useToast();

  const isAdmin = currentUser?.role === 'admin';
  const [catFilter, setCatFilter] = useState<'Semua' | FacilityItem['category']>('Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FacilityItem | null>(null);

  const [form, setForm] = useState<Omit<FacilityItem, 'id'>>({
    name: '',
    category: 'Ruang Kelas',
    condition: 'Baik',
    capacity: '',
    location: '',
    description: '',
    photoUrl: '',
  });

  const filtered = facilities.filter(f => (catFilter === 'Semua' ? true : f.category === catFilter));

  const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      showToast('Ukuran foto maksimal 1.5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm(prev => ({ ...prev, photoUrl: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Nama fasilitas wajib diisi.', 'error');
      return;
    }
    addFacility({ ...form, name: form.name.trim() });
    showToast(`Fasilitas ${form.name} berhasil ditambahkan.`);
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Informasi Fasilitas Sekolah"
      subtitle="Daftar ruang kelas, laboratorium komputer, perpustakaan, ruang guru, UKS, lapangan olahraga, dan kondisinya"
      action={
        isAdmin && (
          <button
            type="button"
            onClick={() => {
              setForm({
                name: '',
                category: 'Ruang Kelas',
                condition: 'Baik',
                capacity: '',
                location: '',
                description: '',
                photoUrl: '',
              });
              setFormOpen(true);
            }}
            className={btnPrimaryClass}
          >
            <Plus size={16} /> Tambah Fasilitas
          </button>
        )
      }
    >
      <div className={`${cardClass} p-4 flex items-center gap-1 overflow-x-auto`}>
        {(['Semua', ...CATEGORIES] as const).map(c => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              catFilter === c
                ? 'bg-primary-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map(item => (
          <div key={item.id} className={`${cardClass} overflow-hidden flex flex-col`}>
            {item.photoUrl ? (
              <img
                src={item.photoUrl}
                alt={item.name}
                className="h-44 w-full object-cover bg-slate-100 dark:bg-slate-800"
              />
            ) : (
              <div className="h-32 bg-gradient-to-br from-slate-700 to-slate-900 text-white p-5 flex items-end justify-between">
                <div>
                  <div className="text-[11px] text-slate-300">{item.category}</div>
                  <div className="text-lg font-bold">{item.name}</div>
                </div>
                <Landmark size={28} className="text-white/30" />
              </div>
            )}
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{item.name}</h3>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer shrink-0"
                    title="Hapus"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <div className="text-xs font-semibold mb-2">
                <span className="text-slate-500 dark:text-slate-400">{item.category} · Kondisi: </span>
                <span
                  className={
                    item.condition === 'Baik'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : item.condition === 'Perlu Perbaikan'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-red-600 dark:text-red-400'
                  }
                >
                  {item.condition}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                {item.description}
              </p>
              <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <MapPin size={13} /> {item.location || '-'}
                </div>
                <div className="flex items-center gap-2">
                  <Users size={13} /> Kapasitas: {item.capacity || '-'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Tambah Fasilitas Sekolah">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Nama Fasilitas *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Kategori</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value as FacilityItem['category'] })}
                className={inputClass}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Kondisi</label>
              <select
                value={form.condition}
                onChange={e => setForm({ ...form, condition: e.target.value as FacilityItem['condition'] })}
                className={inputClass}
              >
                <option value="Baik">Baik</option>
                <option value="Perlu Perbaikan">Perlu Perbaikan</option>
                <option value="Rusak">Rusak</option>
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Lokasi</label>
              <input
                type="text"
                value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kapasitas</label>
              <input
                type="text"
                value={form.capacity}
                onChange={e => setForm({ ...form, capacity: e.target.value })}
                placeholder="Contoh: 32 siswa"
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Deskripsi</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className={`${inputClass} resize-none`}
            />
          </div>
          <div>
            <label className={labelClass}>Dokumentasi Foto (Opsional)</label>
            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 cursor-pointer">
              <Upload size={15} /> {form.photoUrl ? 'Ganti foto' : 'Unggah foto fasilitas'}
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteFacility(deleteTarget.id);
            showToast('Fasilitas dihapus.', 'info');
          }
        }}
        title="Hapus Fasilitas"
        message={`Hapus fasilitas "${deleteTarget?.name}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
