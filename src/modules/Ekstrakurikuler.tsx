import { useState, FormEvent } from 'react';
import { Compass, Plus, Users, Trash2, UserPlus, Power, MapPin, Clock } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { Extracurricular } from '../types';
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

const CATEGORIES: Extracurricular['category'][] = ['Wajib', 'Olahraga', 'Seni', 'Sains', 'Sosial'];

export default function Ekstrakurikuler() {
  const {
    currentUser,
    extracurriculars,
    students,
    addExtracurricular,
    deleteExtracurricular,
    registerExtracurricularMember,
    toggleExtracurricularMemberStatus,
    removeExtracurricularMember,
  } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';
  const [formOpen, setFormOpen] = useState(false);
  const [memberModalEx, setMemberModalEx] = useState<Extracurricular | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    currentUser?.role === 'siswa' && currentUser.linkedStudentId ? currentUser.linkedStudentId : students[0]?.id || ''
  );
  const [deleteTarget, setDeleteTarget] = useState<Extracurricular | null>(null);

  const [form, setForm] = useState<Omit<Extracurricular, 'id'>>({
    name: '',
    category: 'Olahraga',
    coachName: '',
    schedule: '',
    location: '',
    description: '',
    members: [],
  });

  const activeModalEx = memberModalEx
    ? extracurriculars.find(e => e.id === memberModalEx.id) || null
    : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.coachName.trim()) {
      showToast('Nama kegiatan dan pembina wajib diisi.', 'error');
      return;
    }
    addExtracurricular({ ...form, name: form.name.trim(), coachName: form.coachName.trim(), members: [] });
    showToast(`Ekstrakurikuler ${form.name} berhasil ditambahkan.`);
    setFormOpen(false);
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    if (!activeModalEx || !selectedStudentId) return;
    if (activeModalEx.members.some(m => m.studentId === selectedStudentId)) {
      showToast('Siswa sudah terdaftar di kegiatan ini.', 'info');
      return;
    }
    registerExtracurricularMember(activeModalEx.id, selectedStudentId);
    showToast('Pendaftaran anggota berhasil dicatat.');
  };

  return (
    <ModuleWrapper
      title="Ekstrakurikuler"
      subtitle="Daftar kegiatan Pramuka, PMR, Paskibra, Futsal, Pencak Silat, serta manajemen anggota aktif"
      action={
        canManage && (
          <button type="button" onClick={() => setFormOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} /> Tambah Kegiatan
          </button>
        )
      }
    >
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {extracurriculars.map(ex => {
          const activeCount = ex.members.filter(m => m.status === 'Aktif').length;
          return (
            <div key={ex.id} className={`${cardClass} p-5 flex flex-col`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <Compass size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{ex.name}</h3>
                    <p className="text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                      {ex.category} · Pembina: {ex.coachName}
                    </p>
                  </div>
                </div>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(ex)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                {ex.description}
              </p>

              <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4">
                <div className="flex items-center gap-2">
                  <Clock size={13} className="shrink-0" /> {ex.schedule}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={13} className="shrink-0" /> {ex.location}
                </div>
                <div className="flex items-center gap-2">
                  <Users size={13} className="shrink-0" />
                  <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-100">
                    {activeCount} aktif
                  </span>{' '}
                  / {ex.members.length} anggota terdaftar
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMemberModalEx(ex);
                  if (currentUser?.role === 'siswa' && currentUser.linkedStudentId) {
                    setSelectedStudentId(currentUser.linkedStudentId);
                  }
                }}
                className={`${btnSecondaryClass} mt-auto w-full text-xs py-2`}
              >
                <UserPlus size={14} /> {canManage ? 'Kelola Anggota & Daftar' : 'Lihat & Daftar Anggota'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Extracurricular Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Tambah Ekstrakurikuler Baru">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nama Kegiatan *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Robotic Club"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value as Extracurricular['category'] })}
                className={inputClass}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Pembina *</label>
            <input
              type="text"
              required
              value={form.coachName}
              onChange={e => setForm({ ...form, coachName: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Jadwal Latihan</label>
              <input
                type="text"
                value={form.schedule}
                onChange={e => setForm({ ...form, schedule: e.target.value })}
                placeholder="Rabu, 15.00 - 17.00"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Lokasi</label>
              <input
                type="text"
                value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })}
                placeholder="Lapangan / Lab"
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
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan Kegiatan</button>
          </div>
        </form>
      </Modal>

      {/* Member Management Modal */}
      <Modal
        open={!!activeModalEx}
        onClose={() => setMemberModalEx(null)}
        title={`Anggota: ${activeModalEx?.name || ''}`}
        subtitle={`Pembina: ${activeModalEx?.coachName || '-'}`}
        maxWidth="max-w-lg"
      >
        <div className="space-y-5">
          <form onSubmit={handleRegister} className="flex gap-2">
            <select
              value={selectedStudentId}
              disabled={currentUser?.role === 'siswa'}
              onChange={e => setSelectedStudentId(e.target.value)}
              className={inputClass}
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.class})
                </option>
              ))}
            </select>
            <button type="submit" className={btnPrimaryClass}>
              Daftar
            </button>
          </form>

          {activeModalEx && activeModalEx.members.length === 0 ? (
            <EmptyState title="Belum ada anggota" description="Daftarkan siswa menggunakan formulir di atas." />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
              {activeModalEx?.members.map(m => {
                const s = students.find(st => st.id === m.studentId);
                return (
                  <div key={m.studentId} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={s?.name || 'S'} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {s?.name || 'Siswa'} ({s?.class || '-'})
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Gabung {m.joinedAt} ·{' '}
                          <span className={m.status === 'Aktif' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-slate-400 font-semibold'}>
                            {m.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    {canManage && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleExtracurricularMemberStatus(activeModalEx.id, m.studentId)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/15 cursor-pointer"
                          title="Ubah status Aktif/Nonaktif"
                        >
                          <Power size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeExtracurricularMember(activeModalEx.id, m.studentId)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                          title="Keluarkan anggota"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteExtracurricular(deleteTarget.id);
            showToast(`Ekstrakurikuler ${deleteTarget.name} dihapus.`, 'info');
          }
        }}
        title="Hapus Ekstrakurikuler"
        message={`Hapus kegiatan "${deleteTarget?.name}" beserta daftar anggotanya?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
