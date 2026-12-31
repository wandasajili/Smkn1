import { FormEvent, useState } from 'react';
import {
  CalendarCheck,
  MapPin,
  Plus,
  Trash2,
  Edit3,
  User,
  Calendar,
  Clock,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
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
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { formatDateID, todayISO } from '../utils/helpers';
import { SchoolEvent } from '../types';

function getCountdownLabel(dateStr: string): string {
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  const now = new Date(`${todayISO()}T00:00:00`).getTime();
  const days = Math.round((target - now) / 86400000);
  if (days === 0) return 'Hari Ini';
  if (days > 0) return `${days} hari lagi`;
  return `${Math.abs(days)} hari lalu`;
}

const STATUS_STYLES: Record<SchoolEvent['status'], string> = {
  Mendatang: 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300',
  Berlangsung: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  Selesai: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
  Dibatalkan: 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300',
};

export default function ManajemenKegiatan() {
  const {
    currentUser,
    schoolEvents,
    addSchoolEvent,
    updateSchoolEvent,
    deleteSchoolEvent,
    navigate,
  } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolEvent | null>(null);
  const [deleting, setDeleting] = useState<SchoolEvent | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState('08:00 WIB');
  const [location, setLocation] = useState('Aula SMPN 1');
  const [pic, setPic] = useState(currentUser?.name || '');
  const [category, setCategory] = useState<SchoolEvent['category']>('Rapat');
  const [status, setStatus] = useState<SchoolEvent['status']>('Mendatang');
  const [description, setDescription] = useState('');

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setDate(todayISO());
    setTime('08:00 WIB');
    setLocation('Aula SMPN 1');
    setPic(currentUser?.name || '');
    setCategory('Rapat');
    setStatus('Mendatang');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (ev: SchoolEvent) => {
    setEditing(ev);
    setTitle(ev.title);
    setDate(ev.date);
    setTime(ev.time || '');
    setLocation(ev.location);
    setPic(ev.pic);
    setCategory(ev.category);
    setStatus(ev.status);
    setDescription(ev.description);
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !location.trim()) {
      showToast('Nama acara, tanggal, dan lokasi wajib diisi.', 'error');
      return;
    }
    if (editing) {
      updateSchoolEvent(editing.id, {
        title: title.trim(),
        date,
        time: time.trim(),
        location: location.trim(),
        pic: pic.trim(),
        category,
        status,
        description: description.trim(),
      });
      showToast('Kegiatan diperbarui & disinkronkan ke Kalender Akademik.', 'success');
    } else {
      addSchoolEvent({
        title: title.trim(),
        date,
        time: time.trim(),
        location: location.trim(),
        pic: pic.trim() || 'Panitia Sekolah',
        category,
        status,
        description: description.trim(),
      });
      showToast('Kegiatan ditambahkan & otomatis masuk ke Kalender Akademik.', 'success');
    }
    setModalOpen(false);
  };

  const sorted = [...schoolEvents].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Manajemen Kegiatan Sekolah
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kelola agenda acara sekolah lengkap dengan hitung mundur. Setiap perubahan otomatis tersinkron ke Kalender Akademik.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button type="button" onClick={() => navigate('kalender')} className={btnSecondaryClass}>
            <Calendar size={15} /> Buka Kalender
          </button>
          {canManage && (
            <button type="button" onClick={openAdd} className={btnPrimaryClass}>
              <Plus size={15} /> Tambah Kegiatan
            </button>
          )}
        </div>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          title="Belum ada agenda kegiatan"
          description="Tambahkan kegiatan sekolah pertama agar tampil dengan countdown dan masuk ke Kalender Akademik."
          action={
            canManage ? (
              <button type="button" onClick={openAdd} className={btnPrimaryClass}>
                <Plus size={15} /> Tambah Kegiatan
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {sorted.map(ev => {
            const countdown = getCountdownLabel(ev.date);
            const isUpcoming = ev.status === 'Mendatang' && ev.date >= todayISO();
            return (
              <div key={ev.id} className={`${cardClass} interactive-card p-5 flex flex-col`}>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${STATUS_STYLES[ev.status]}`}>
                    {ev.status}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded ${
                      isUpcoming
                        ? 'bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-300'
                        : 'text-slate-400'
                    }`}
                  >
                    {countdown}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {ev.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2">
                  {ev.description || 'Agenda kegiatan resmi sekolah.'}
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <CalendarCheck size={14} className="text-primary-500 shrink-0" />
                    <span>{formatDateID(ev.date)}</span>
                    {ev.time && (
                      <span className="text-slate-400 flex items-center gap-1 ml-1">
                        <Clock size={12} /> {ev.time}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-slate-400 shrink-0" />
                    <span className="truncate">{ev.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-slate-400 shrink-0" />
                    <span className="truncate">PJ: {ev.pic}</span>
                  </div>
                </div>

                {canManage && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400">
                      {ev.calendarEventId ? 'Tersinkron ke kalender' : 'Arsip kegiatan'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(ev)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        aria-label="Edit kegiatan"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(ev)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        aria-label="Hapus kegiatan"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Kegiatan Sekolah' : 'Tambah Kegiatan Sekolah'}
        subtitle="Otomatis disinkronkan dengan Kalender Akademik."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Nama Acara *</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className={inputClass} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Tanggal *</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Waktu</label>
              <input type="text" value={time} onChange={e => setTime(e.target.value)} placeholder="08:00 WIB" className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Lokasi *</label>
              <input type="text" value={location} onChange={e => setLocation(e.target.value)} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Penanggung Jawab</label>
              <input type="text" value={pic} onChange={e => setPic(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Kategori Kalender</label>
              <select value={category} onChange={e => setCategory(e.target.value as SchoolEvent['category'])} className={inputClass}>
                <option value="Rapat">Rapat</option>
                <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                <option value="Ujian">Ujian</option>
                <option value="Libur">Libur</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Status Kegiatan</label>
              <select value={status} onChange={e => setStatus(e.target.value as SchoolEvent['status'])} className={inputClass}>
                <option value="Mendatang">Mendatang</option>
                <option value="Berlangsung">Berlangsung</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Deskripsi</label>
            <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Tambahkan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteSchoolEvent(deleting.id);
            showToast('Kegiatan dihapus dari agenda & kalender.', 'info');
          }
        }}
        title="Hapus Kegiatan"
        message={`Yakin ingin menghapus "${deleting?.title}"? Item terkait di Kalender Akademik juga akan dihapus.`}
        confirmLabel="Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
