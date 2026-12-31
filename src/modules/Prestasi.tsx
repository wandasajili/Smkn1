import { useState, useMemo, ChangeEvent, FormEvent } from 'react';
import { Trophy, Plus, Trash2, Upload, Award } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { Achievement } from '../types';
import { formatDateID, todayISO } from '../utils/helpers';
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

const LEVELS: Achievement['level'][] = ['Sekolah', 'Kecamatan', 'Kota/Kabupaten', 'Provinsi', 'Nasional'];

export default function Prestasi() {
  const { currentUser, students, achievements, addAchievement, deleteAchievement } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';
  const [catFilter, setCatFilter] = useState<'Semua' | Achievement['category']>('Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);

  const [form, setForm] = useState<Omit<Achievement, 'id'>>({
    studentId: students[0]?.id || '',
    title: '',
    category: 'Akademik',
    competitionType: '',
    level: 'Kota/Kabupaten',
    rank: 'Juara 1',
    date: todayISO(),
    photoDataUrl: '',
    notes: '',
  });

  const filtered = useMemo(
    () => achievements.filter(a => (catFilter === 'Semua' ? true : a.category === catFilter)),
    [achievements, catFilter]
  );

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      showToast('Ukuran foto maksimal 1.5 MB untuk demo localStorage.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm(prev => ({ ...prev, photoDataUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.competitionType.trim()) {
      showToast('Nama prestasi dan jenis perlombaan wajib diisi.', 'error');
      return;
    }
    addAchievement({
      ...form,
      title: form.title.trim(),
      competitionType: form.competitionType.trim(),
    });
    showToast('Prestasi siswa berhasil dicatat.');
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Prestasi Siswa"
      subtitle="Dokumentasi penghargaan akademik dan nonakademik siswa lengkap dengan tingkat lomba dan foto"
      action={
        canManage && (
          <button
            type="button"
            onClick={() => {
              setForm({
                studentId: students[0]?.id || '',
                title: '',
                category: 'Akademik',
                competitionType: '',
                level: 'Kota/Kabupaten',
                rank: 'Juara 1',
                date: todayISO(),
                photoDataUrl: '',
                notes: '',
              });
              setFormOpen(true);
            }}
            className={btnPrimaryClass}
          >
            <Plus size={16} /> Catat Prestasi
          </button>
        )
      }
    >
      <div className={`${cardClass} p-4 flex items-center justify-between gap-3 flex-wrap`}>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(['Semua', 'Akademik', 'Nonakademik'] as const).map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                catFilter === c
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Total: <strong className="text-slate-800 dark:text-slate-100">{filtered.length}</strong> prestasi
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState title="Belum ada prestasi tercatat" description="Catat prestasi akademik atau nonakademik siswa." />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(item => {
            const student = students.find(s => s.id === item.studentId);
            return (
              <div key={item.id} className={`${cardClass} overflow-hidden flex flex-col`}>
                {item.photoDataUrl ? (
                  <img
                    src={item.photoDataUrl}
                    alt={item.title}
                    className="h-40 w-full object-cover bg-slate-100 dark:bg-slate-800"
                  />
                ) : (
                  <div className="h-28 bg-gradient-to-br from-amber-500 to-orange-600 text-white p-5 flex items-end justify-between">
                    <div>
                      <div className="text-[11px] font-medium text-amber-100">{item.category} · {item.level}</div>
                      <div className="text-xl font-bold">{item.rank}</div>
                    </div>
                    <Trophy size={32} className="text-white/40" />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {item.title}
                    </h3>
                    {canManage && (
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
                  <div className="text-xs font-semibold text-primary-600 dark:text-primary-400 mt-1 flex items-center gap-1.5">
                    <Award size={13} /> {item.rank} · {item.level}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                    Siswa: <strong>{student?.name || '-'}</strong> ({student?.class || '-'})
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.competitionType} · {formatDateID(item.date)}
                  </p>
                  {item.notes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                      {item.notes}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Catat Prestasi Siswa">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Siswa</label>
              <select
                value={form.studentId}
                onChange={e => setForm({ ...form, studentId: e.target.value })}
                className={inputClass}
              >
                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value as Achievement['category'] })}
                className={inputClass}
              >
                <option value="Akademik">Akademik</option>
                <option value="Nonakademik">Nonakademik</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Nama Prestasi / Judul *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Contoh: Olimpiade Matematika Tingkat Kota"
              className={inputClass}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Jenis Perlombaan *</label>
              <input
                type="text"
                required
                value={form.competitionType}
                onChange={e => setForm({ ...form, competitionType: e.target.value })}
                placeholder="OSN / FLS2N / O2SN"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tingkat</label>
              <select
                value={form.level}
                onChange={e => setForm({ ...form, level: e.target.value as Achievement['level'] })}
                className={inputClass}
              >
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Peringkat / Penghargaan</label>
              <input
                type="text"
                value={form.rank}
                onChange={e => setForm({ ...form, rank: e.target.value })}
                placeholder="Juara 1 / Medali Perak"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tanggal Pencapaian</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Dokumentasi Foto (Opsional, maks. 1.5 MB)</label>
            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 hover:border-primary-400 cursor-pointer">
              <Upload size={15} />
              {form.photoDataUrl ? 'Ganti foto dokumentasi' : 'Pilih foto dari perangkat'}
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            </label>
            {form.photoDataUrl && (
              <img src={form.photoDataUrl} alt="Preview" className="mt-2 h-24 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
            )}
          </div>
          <div>
            <label className={labelClass}>Catatan Tambahan</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              className={`${inputClass} resize-none`}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan Prestasi</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteAchievement(deleteTarget.id);
            showToast('Catatan prestasi dihapus.', 'info');
          }
        }}
        title="Hapus Prestasi"
        message={`Hapus prestasi "${deleteTarget?.title}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
