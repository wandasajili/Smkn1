import { useState, useEffect, useMemo, FormEvent } from 'react';
import { Clock, Plus, Trash2, MapPin, Calendar } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { ExamSchedule } from '../types';
import { formatDateID, offsetDaysISO } from '../utils/helpers';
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

const EXAM_TYPES: Array<'Semua' | ExamSchedule['type']> = ['Semua', 'UTS', 'UAS', 'Praktik'];

function formatCountdown(targetIso: string, startTime: string): string {
  const target = new Date(`${targetIso}T${startTime || '07:30'}:00`).getTime();
  const diff = target - Date.now();
  if (diff <= 0) return 'Sedang berlangsung / Selesai';
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  const secs = Math.floor((diff % 60_000) / 1000);
  return `${days}h ${String(hours).padStart(2, '0')}j ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}d`;
}

export default function JadwalUjian() {
  const { currentUser, exams, schoolClasses, subjectItems, addExam, deleteExam } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';
  const [typeFilter, setTypeFilter] = useState<'Semua' | ExamSchedule['type']>('Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExamSchedule | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const [form, setForm] = useState<Omit<ExamSchedule, 'id'>>({
    type: 'UTS',
    subject: subjectItems[0]?.name || 'Matematika',
    className: schoolClasses[0]?.name || '7A',
    date: offsetDaysISO(10),
    startTime: '07:30',
    endTime: '09:30',
    room: 'Ruang 7A',
    supervisor: '',
  });

  const filtered = useMemo(
    () =>
      exams
        .filter(e => (typeFilter === 'Semua' ? true : e.type === typeFilter))
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
    [exams, typeFilter]
  );

  const nextExam = useMemo(() => {
    const now = Date.now();
    return exams
      .filter(e => new Date(`${e.date}T${e.startTime}:00`).getTime() > now)
      .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))[0];
  }, [exams]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.room.trim()) {
      showToast('Ruang ujian wajib diisi.', 'error');
      return;
    }
    addExam({ ...form, room: form.room.trim() });
    showToast(`Jadwal ${form.type} ${form.subject} berhasil ditambahkan.`);
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Jadwal Ujian"
      subtitle="Jadwal UTS, UAS, dan Ujian Praktik dilengkapi hitung mundur otomatis menuju ujian terdekat"
      action={
        canManage && (
          <button type="button" onClick={() => setFormOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} /> Tambah Jadwal Ujian
          </button>
        )
      }
    >
      {/* Live Countdown Banner */}
      {nextExam && (
        <div className="rounded-2xl bg-gradient-to-br from-[#1a73e8] to-[#0d47a1] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-blue-100 font-medium mb-1">
              Ujian Terdekat · {nextExam.type} · Kelas {nextExam.className}
            </div>
            <h3 className="text-2xl font-bold tracking-tight">{nextExam.subject}</h3>
            <div className="text-xs text-blue-100 mt-1 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1"><Calendar size={13} /> {formatDateID(nextExam.date)}</span>
              <span className="inline-flex items-center gap-1"><Clock size={13} /> {nextExam.startTime} – {nextExam.endTime}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={13} /> {nextExam.room}</span>
            </div>
          </div>
          <div className="bg-white/15 border border-white/25 rounded-xl px-5 py-3 text-center shrink-0">
            <div className="text-[11px] text-blue-100 mb-0.5">Hitung Mundur</div>
            <div className="font-mono text-2xl font-bold tabular-nums tracking-tight">
              {formatCountdown(nextExam.date, nextExam.startTime)}
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className={`${cardClass} p-4 flex items-center gap-1`}>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {EXAM_TYPES.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                typeFilter === t
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className={`${cardClass} overflow-hidden`}>
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Belum ada jadwal ujian" description="Tambahkan jadwal UTS, UAS, atau ujian praktik." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[740px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Jenis</th>
                  <th className="px-4 py-3 font-semibold">Mata Pelajaran</th>
                  <th className="px-4 py-3 font-semibold">Kelas</th>
                  <th className="px-4 py-3 font-semibold">Tanggal</th>
                  <th className="px-4 py-3 font-semibold">Waktu</th>
                  <th className="px-4 py-3 font-semibold">Ruang</th>
                  <th className="px-4 py-3 font-semibold">Countdown</th>
                  {canManage && <th className="px-4 py-3 text-right font-semibold">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map(ex => (
                  <tr key={ex.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-bold text-primary-600 dark:text-primary-400">{ex.type}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">{ex.subject}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{ex.className}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">{formatDateID(ex.date)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">{ex.startTime} – {ex.endTime}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{ex.room}</td>
                    <td className="px-4 py-3 font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                      {formatCountdown(ex.date, ex.startTime)}
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(ex)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Tambah Jadwal Ujian">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Jenis Ujian</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value as ExamSchedule['type'] })}
                className={inputClass}
              >
                <option value="UTS">UTS</option>
                <option value="UAS">UAS</option>
                <option value="Praktik">Praktik</option>
              </select>
            </div>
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
              <label className={labelClass}>Kelas</label>
              <select
                value={form.className}
                onChange={e => setForm({ ...form, className: e.target.value })}
                className={inputClass}
              >
                {schoolClasses.map(c => <option key={c.id} value={c.name}>Kelas {c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Tanggal</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Jam Mulai</label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={e => setForm({ ...form, startTime: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Jam Selesai</label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={e => setForm({ ...form, endTime: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Ruang Ujian *</label>
              <input
                type="text"
                required
                value={form.room}
                onChange={e => setForm({ ...form, room: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Pengawas</label>
              <input
                type="text"
                value={form.supervisor}
                onChange={e => setForm({ ...form, supervisor: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan Jadwal</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteExam(deleteTarget.id);
            showToast('Jadwal ujian dihapus.', 'info');
          }
        }}
        title="Hapus Jadwal Ujian"
        message={`Hapus jadwal ${deleteTarget?.type} ${deleteTarget?.subject}?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
