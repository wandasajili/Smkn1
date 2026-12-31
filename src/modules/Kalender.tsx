import { useState, useMemo, useEffect, FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { CalendarCategory, CalendarEvent } from '../types';
import { formatDateID, todayISO } from '../utils/helpers';
import {
  ConfirmModal,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

const CAT_COLORS: Record<CalendarCategory, { dot: string; bg: string; text: string }> = {
  Ujian: {
    dot: 'bg-red-500',
    bg: 'bg-red-50 dark:bg-red-500/15',
    text: 'text-red-700 dark:text-red-300',
  },
  Libur: {
    dot: 'bg-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-500/15',
    text: 'text-emerald-700 dark:text-emerald-300',
  },
  Ekstrakurikuler: {
    dot: 'bg-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-500/15',
    text: 'text-amber-700 dark:text-amber-300',
  },
  Rapat: {
    dot: 'bg-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-500/15',
    text: 'text-blue-700 dark:text-blue-300',
  },
};

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function KalenderAkademik() {
  const {
    currentUser,
    calendarEvents,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    navPayload,
    clearNavPayload,
  } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [catFilter, setCatFilter] = useState<'Semua' | CalendarCategory>('Semua');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [form, setForm] = useState<Omit<CalendarEvent, 'id'>>({
    title: '',
    date: todayISO(),
    category: 'Rapat',
    description: '',
    location: '',
  });
  const [deleteTarget, setDeleteTarget] = useState<CalendarEvent | null>(null);

  useEffect(() => {
    if (navPayload?.selectedId) {
      const ev = calendarEvents.find(e => e.id === navPayload.selectedId);
      if (ev) {
        setSelectedDate(ev.date);
        const d = new Date(`${ev.date}T00:00:00`);
        if (!isNaN(d.getTime())) {
          setViewYear(d.getFullYear());
          setViewMonth(d.getMonth());
        }
      }
      clearNavPayload();
    }
  }, [navPayload, calendarEvents, clearNavPayload]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const filteredEvents = useMemo(
    () =>
      calendarEvents.filter(e => (catFilter === 'Semua' ? true : e.category === catFilter)),
    [calendarEvents, catFilter]
  );

  // Build calendar cells
  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const arr: Array<{ day: number | null; dateStr: string }> = [];
    for (let i = 0; i < firstDay; i++) arr.push({ day: null, dateStr: '' });
    for (let d = 1; d <= daysInMonth; d++) {
      const m = String(viewMonth + 1).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      arr.push({ day: d, dateStr: `${viewYear}-${m}-${dayStr}` });
    }
    return arr;
  }, [viewYear, viewMonth]);

  const selectedDayEvents = useMemo(
    () => filteredEvents.filter(e => e.date === selectedDate),
    [filteredEvents, selectedDate]
  );

  const upcomingEvents = useMemo(
    () =>
      filteredEvents
        .filter(e => e.date >= todayISO())
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 6),
    [filteredEvents]
  );

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear(y => y - 1);
      setViewMonth(11);
    } else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear(y => y + 1);
      setViewMonth(0);
    } else setViewMonth(m => m + 1);
  };

  const openAdd = (dateStr?: string) => {
    setEditing(null);
    setForm({
      title: '',
      date: dateStr || selectedDate,
      category: 'Rapat',
      description: '',
      location: '',
    });
    setFormOpen(true);
  };

  const openEdit = (ev: CalendarEvent) => {
    setEditing(ev);
    setForm({
      title: ev.title,
      date: ev.date,
      category: ev.category,
      description: ev.description,
      location: ev.location || '',
    });
    setFormOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Judul agenda wajib diisi.', 'error');
      return;
    }
    if (editing) {
      updateCalendarEvent(editing.id, { ...form, title: form.title.trim() });
      showToast('Agenda kalender berhasil diperbarui.');
    } else {
      addCalendarEvent({ ...form, title: form.title.trim() });
      showToast('Agenda baru berhasil ditambahkan ke kalender.');
    }
    setSelectedDate(form.date);
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Kalender Akademik"
      subtitle="Jadwal ujian, hari libur sekolah, kegiatan ekstrakurikuler, dan rapat sekolah"
      action={
        canManage && (
          <button type="button" onClick={() => openAdd()} className={btnPrimaryClass}>
            <Plus size={16} /> Tambah Agenda
          </button>
        )
      }
    >
      {/* Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {(['Semua', 'Ujian', 'Libur', 'Ekstrakurikuler', 'Rapat'] as const).map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                catFilter === c
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          {(['Ujian', 'Libur', 'Ekstrakurikuler', 'Rapat'] as CalendarCategory[]).map(c => (
            <span key={c} className="inline-flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${CAT_COLORS[c].dot}`} />
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Grid */}
        <div className={`${cardClass} lg:col-span-8 p-5`}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 capitalize">
              {monthLabel}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const t = new Date();
                  setViewYear(t.getFullYear());
                  setViewMonth(t.getMonth());
                  setSelectedDate(todayISO());
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={prevMonth}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAY_NAMES.map(d => (
              <div key={d} className="text-center text-[11px] font-semibold text-slate-400 py-1.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, i) => {
              if (!cell.day) {
                return <div key={`empty-${i}`} className="h-16 sm:h-20 rounded-lg bg-slate-50/40 dark:bg-slate-800/20" />;
              }
              const dayEvents = filteredEvents.filter(e => e.date === cell.dateStr);
              const isToday = cell.dateStr === todayISO();
              const isSelected = cell.dateStr === selectedDate;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`h-16 sm:h-20 p-1.5 rounded-xl border text-left flex flex-col transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50/60 dark:bg-primary-500/15'
                      : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span
                    className={`text-xs font-mono tabular-nums w-6 h-6 rounded-full flex items-center justify-center ${
                      isToday
                        ? 'bg-primary-500 text-white font-bold'
                        : 'text-slate-700 dark:text-slate-200 font-medium'
                    }`}
                  >
                    {cell.day}
                  </span>
                  <div className="mt-auto space-y-0.5 w-full overflow-hidden">
                    {dayEvents.slice(0, 2).map(ev => (
                      <div
                        key={ev.id}
                        className={`text-[10px] font-medium truncate px-1 rounded ${CAT_COLORS[ev.category].bg} ${CAT_COLORS[ev.category].text}`}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[9px] text-slate-400 px-1">+{dayEvents.length - 2} lagi</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date + Upcoming List */}
        <div className="lg:col-span-4 space-y-5">
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Agenda {formatDateID(selectedDate)}
              </h4>
              {canManage && (
                <button
                  type="button"
                  onClick={() => openAdd(selectedDate)}
                  className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                >
                  + Tambah
                </button>
              )}
            </div>
            {selectedDayEvents.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                Tidak ada agenda pada tanggal ini.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDayEvents.map(ev => (
                  <div
                    key={ev.id}
                    className={`p-3 rounded-xl ${CAT_COLORS[ev.category].bg} space-y-1`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[11px] font-semibold ${CAT_COLORS[ev.category].text}`}>
                        {ev.category}
                      </span>
                      {canManage && (
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(ev)}
                            className="text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                            title="Edit Agenda"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ev)}
                            className="text-slate-500 hover:text-red-600 cursor-pointer"
                            title="Hapus Agenda"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{ev.title}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">{ev.description}</p>
                    {ev.location && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 pt-0.5">
                        <MapPin size={11} /> {ev.location}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`${cardClass} p-5`}>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              Agenda Mendatang
            </h4>
            <div className="space-y-2.5">
              {upcomingEvents.map(ev => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSelectedDate(ev.date);
                    const d = new Date(`${ev.date}T00:00:00`);
                    setViewYear(d.getFullYear());
                    setViewMonth(d.getMonth());
                  }}
                  className="w-full text-left flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                >
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${CAT_COLORS[ev.category].dot}`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {ev.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatDateID(ev.date)} · {ev.category}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Event Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Agenda Akademik' : 'Tambah Agenda Akademik'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={labelClass}>Judul Agenda *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className={inputClass}
              placeholder="Contoh: Ujian Akhir Semester"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Tanggal *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value as CalendarCategory })}
                className={inputClass}
              >
                <option value="Ujian">Ujian</option>
                <option value="Libur">Libur Sekolah</option>
                <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                <option value="Rapat">Rapat & Kegiatan</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Lokasi</label>
            <input
              type="text"
              value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })}
              className={inputClass}
              placeholder="Contoh: Aula SMPN 1"
            />
          </div>
          <div>
            <label className={labelClass}>Deskripsi</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className={`${inputClass} resize-none`}
              placeholder="Keterangan singkat agenda..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Tambahkan Agenda'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteCalendarEvent(deleteTarget.id);
            showToast('Agenda telah dihapus.', 'info');
          }
        }}
        title="Hapus Agenda"
        message={`Hapus agenda "${deleteTarget?.title}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
