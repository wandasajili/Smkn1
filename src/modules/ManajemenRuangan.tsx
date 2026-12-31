import { FormEvent, useMemo, useState } from 'react';
import {
  Building2,
  CalendarClock,
  Edit2,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { ClassroomRecord } from '../types';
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

const STATUS_STYLE: Record<ClassroomRecord['status'], string> = {
  Tersedia: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Digunakan: 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300',
  Perawatan: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
};

const EMPTY_FORM: Omit<ClassroomRecord, 'id'> = {
  code: '',
  name: '',
  capacity: 32,
  building: 'Gedung A',
  floor: 'Lantai 1',
  status: 'Tersedia',
  facilities: '',
};

export const ManajemenRuangan = () => {
  const {
    classrooms,
    schedules,
    teachers,
    addClassroom,
    updateClassroom,
    deleteClassroom,
    currentUser,
    language,
  } = useApp();
  const { showToast } = useToast();
  const isAdmin = currentUser?.role === 'admin';

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClassroomRecord | null>(null);
  const [deleting, setDeleting] = useState<ClassroomRecord | null>(null);
  const [scheduleRoom, setScheduleRoom] = useState<ClassroomRecord | null>(null);
  const [form, setForm] = useState<Omit<ClassroomRecord, 'id'>>(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return classrooms.filter(c => {
      const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.building.toLowerCase().includes(q) ||
        c.facilities.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [classrooms, query, statusFilter]);

  const getLinkedSchedules = (room: ClassroomRecord) =>
    schedules.filter(s => {
      const roomText = (s.room || '').toLowerCase();
      return (
        roomText === room.code.toLowerCase() ||
        roomText === room.name.toLowerCase() ||
        room.name.toLowerCase().includes(s.className.toLowerCase())
      );
    });

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (room: ClassroomRecord) => {
    setEditing(room);
    setForm({
      code: room.code,
      name: room.name,
      capacity: room.capacity,
      building: room.building,
      floor: room.floor,
      status: room.status,
      facilities: room.facilities,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim()) {
      showToast('Kode ruangan dan nama ruangan wajib diisi.', 'error');
      return;
    }
    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      capacity: Number(form.capacity) || 30,
    };
    if (editing) {
      updateClassroom(editing.id, payload);
      showToast(`Ruangan ${payload.name} berhasil diperbarui.`, 'success');
    } else {
      addClassroom(payload);
      showToast(`Ruangan ${payload.name} berhasil ditambahkan.`, 'success');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Classroom Directory' : 'Manajemen Ruang Kelas'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Manage rooms, capacity, building locations, facilities, and linked lesson schedules.'
              : 'Kelola kapasitas, gedung, fasilitas ruangan, serta lihat jadwal pelajaran yang menggunakan ruang.'}
          </p>
        </div>
        {isAdmin && (
          <button type="button" onClick={openAdd} className={btnPrimaryClass}>
            <Plus size={16} />
            Tambah Ruang
          </button>
        )}
      </div>

      {/* Filters */}
      <div className={`${cardClass} p-4 flex flex-col sm:flex-row gap-3`}>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Cari kode ruang, nama, gedung, atau fasilitas..."
          className={`${inputClass} flex-1`}
        />
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className={`${inputClass} sm:w-48`}
        >
          <option value="ALL">Semua Status</option>
          <option value="Tersedia">Tersedia</option>
          <option value="Digunakan">Digunakan</option>
          <option value="Perawatan">Perawatan</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState
            title="Ruangan tidak ditemukan"
            description="Coba ubah filter pencarian atau tambahkan ruang kelas baru."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(room => {
            const linked = getLinkedSchedules(room);
            return (
              <div
                key={room.id}
                className={`${cardClass} p-5 flex flex-col gap-4 hover:border-primary-300 dark:hover:border-primary-700 transition-colors`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {room.code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">
                      {room.name}
                    </h3>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${STATUS_STYLE[room.status]}`}>
                    {room.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Building2 size={14} className="text-slate-400" />
                    <span>{room.building}, {room.floor}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono tabular-nums">
                    <Users size={14} className="text-slate-400" />
                    <span>{room.capacity} siswa</span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed flex-1">
                  <strong className="text-slate-700 dark:text-slate-300">Fasilitas:</strong>{' '}
                  {room.facilities || '-'}
                </p>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setScheduleRoom(room)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                  >
                    <CalendarClock size={14} />
                    Jadwal ({linked.length})
                  </button>

                  {isAdmin && (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(room)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-slate-800 cursor-pointer"
                        aria-label="Edit ruangan"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(room)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                        aria-label="Hapus ruangan"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Room Form Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Ruang Kelas' : 'Tambah Ruang Kelas'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Kode Ruang *</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
                placeholder="R-7A"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kapasitas (Siswa) *</label>
              <input
                type="number"
                required
                min={5}
                max={200}
                value={form.capacity}
                onChange={e => setForm(f => ({ ...f, capacity: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Nama Ruangan *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Ruang Kelas 7A"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Gedung</label>
              <input
                type="text"
                value={form.building}
                onChange={e => setForm(f => ({ ...f, building: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Lantai</label>
              <input
                type="text"
                value={form.floor}
                onChange={e => setForm(f => ({ ...f, floor: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Status Penggunaan</label>
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value as ClassroomRecord['status'] }))}
                className={inputClass}
              >
                <option value="Tersedia">Tersedia</option>
                <option value="Digunakan">Digunakan</option>
                <option value="Perawatan">Perawatan</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Fasilitas Ruangan</label>
              <textarea
                rows={2}
                value={form.facilities}
                onChange={e => setForm(f => ({ ...f, facilities: e.target.value }))}
                placeholder="AC, Proyektor LCD, Papan Tulis Kaca, Meja Kursi..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Tambah Ruangan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Schedule Viewer Modal */}
      <Modal
        open={Boolean(scheduleRoom)}
        onClose={() => setScheduleRoom(null)}
        title={`Jadwal Penggunaan — ${scheduleRoom?.name || ''}`}
        subtitle={`Kode ${scheduleRoom?.code || ''} • ${scheduleRoom?.building || ''}, ${scheduleRoom?.floor || ''}`}
        maxWidth="max-w-xl"
      >
        {scheduleRoom && getLinkedSchedules(scheduleRoom).length === 0 ? (
          <EmptyState
            title="Belum ada jadwal terhubung"
            description="Tidak ditemukan slot jadwal pelajaran yang terhubung ke kode ruangan atau kelas ini."
          />
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {scheduleRoom &&
              getLinkedSchedules(scheduleRoom).map(s => {
                const teacher = teachers.find(t => t.id === s.teacherId);
                return (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {s.subject} <span className="text-xs font-normal text-slate-500">({s.className})</span>
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {teacher?.name || 'Guru Pengampu'}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold text-primary-600 dark:text-primary-400 shrink-0">
                      {s.day} • Jam ke-{s.hour}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteClassroom(deleting.id);
            showToast(`Ruangan ${deleting.name} dihapus.`, 'info');
          }
        }}
        title="Hapus Ruang Kelas?"
        message={`Data ruangan ${deleting?.name} (${deleting?.code}) akan dihapus.`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </div>
  );
};
