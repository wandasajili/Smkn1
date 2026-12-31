import { FormEvent, useMemo, useState } from 'react';
import { BellRing, Calendar, ChevronLeft, ChevronRight, Plus, Video } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../components/ToastProvider';
import { useELearning } from '../ELearningContext';
import { ELLiveSchedule } from '../types';
import {
  formatShortDate,
  getVisibleCourses,
  isTeacherOrAdmin,
  resolveLinkedStudent,
} from '../utils';
import { todayISO } from '../../utils/helpers';
import {
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
} from '../../components/UI';

// Feature 98: Jadwal Pembelajaran Online
export function ELScheduleView() {
  const { currentUser, students } = useApp();
  const {
    courses,
    liveSchedules,
    addLiveSchedule,
    updateScheduleStatus,
    remindLiveSchedule,
  } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));

  const [modalOpen, setModalOpen] = useState(false);
  const [courseId, setCourseId] = useState(visibleCourses[0]?.id || courses[0]?.id || '');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState('08:30');
  const [status, setStatus] = useState<ELLiveSchedule['status']>('Akan Datang');

  const scopedSchedules = liveSchedules.filter(s => visibleIds.has(s.courseId));

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const course = courses.find(c => c.id === courseId);
    if (!topic.trim() || !course) return;
    addLiveSchedule({
      courseId: course.id,
      subject: course.subject,
      topic: topic.trim(),
      teacherName: course.teacherName,
      targetClass: course.className,
      date,
      time,
      status,
    });
    showToast('Jadwal kelas online ditambahkan', 'success');
    setTopic('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Jadwal Pembelajaran Online</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Pantau jadwal kelas virtual mendatang dan aktifkan pengingat ke Notification Center.
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} />
            Tambah Jadwal Online
          </button>
        )}
      </div>

      {scopedSchedules.length === 0 ? (
        <EmptyState
          title="Belum ada jadwal kelas online"
          description="Jadwal pertemuan online akan tampil di sini."
          icon={<Video size={22} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scopedSchedules.map(sch => {
            const dt = formatShortDate(sch.date);
            const badge =
              sch.status === 'Berlangsung'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : sch.status === 'Selesai'
                ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300';

            return (
              <div
                key={sch.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-start gap-4"
              >
                <div className="w-14 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex flex-col items-center justify-center shrink-0 shadow-xs">
                  <span className="text-lg font-extrabold font-mono leading-none">{dt.day}</span>
                  <span className="text-[11px] font-semibold uppercase mt-1">{dt.month}</span>
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${badge}`}>
                      {sch.status}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {sch.subject} · Kelas {sch.targetClass}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">{sch.topic}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {sch.teacherName} · <span className="font-mono font-semibold">{sch.time} WIB</span>
                  </p>

                  <div className="flex items-center gap-2 flex-wrap pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        remindLiveSchedule(sch.id);
                        showToast('Pengingat dikirim ke Notification Center', 'success');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 text-xs font-semibold cursor-pointer"
                    >
                      <BellRing size={13} />
                      {sch.reminded ? 'Sudah Diingatkan' : 'Ingatkan Saya'}
                    </button>

                    {canManage && (
                      <select
                        value={sch.status}
                        onChange={e => updateScheduleStatus(sch.id, e.target.value as ELLiveSchedule['status'])}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
                      >
                        <option value="Akan Datang">Akan Datang</option>
                        <option value="Berlangsung">Berlangsung</option>
                        <option value="Selesai">Selesai</option>
                      </select>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Jadwal Kelas Online">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className={labelClass}>Kelas Digital</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)} className={inputClass}>
              {courses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.subject} ({c.className})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Topik Pertemuan</label>
            <input required value={topic} onChange={e => setTopic(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Tanggal</label>
              <input type="date" required value={date} onChange={e => setDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Jam (WIB)</label>
              <input type="time" required value={time} onChange={e => setTime(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as ELLiveSchedule['status'])}
              className={inputClass}
            >
              <option value="Akan Datang">Akan Datang</option>
              <option value="Berlangsung">Berlangsung</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Jadwal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// Feature 103: Kalender Pembelajaran (warna beda per Materi, Tugas, Ujian, Diskusi, Deadline)
type CalEventType = 'materi' | 'tugas' | 'ujian' | 'diskusi' | 'deadline';

interface CalEvent {
  date: string;
  label: string;
  type: CalEventType;
}

const CAL_STYLES: Record<CalEventType, { label: string; dot: string; chip: string }> = {
  materi: { label: 'Materi', dot: 'bg-blue-500', chip: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-200' },
  tugas: { label: 'Tugas', dot: 'bg-emerald-500', chip: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200' },
  ujian: { label: 'Ujian', dot: 'bg-violet-500', chip: 'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-200' },
  diskusi: { label: 'Diskusi', dot: 'bg-amber-500', chip: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-200' },
  deadline: { label: 'Deadline', dot: 'bg-rose-500', chip: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200' },
};

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function ELCalendarView() {
  const { materials, assignments, exams, liveSchedules, forumPosts } = useELearning();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<string>(todayISO());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const events = useMemo<CalEvent[]>(() => {
    const list: CalEvent[] = [];
    materials.forEach(m => list.push({ date: m.createdAt, label: m.title, type: 'materi' }));
    assignments.forEach(a => {
      list.push({ date: a.createdAt, label: `Rilis: ${a.title}`, type: 'tugas' });
      list.push({ date: a.dueDate, label: `Batas: ${a.title}`, type: 'deadline' });
    });
    exams.forEach(e => list.push({ date: e.date, label: e.title, type: 'ujian' }));
    liveSchedules.forEach(s => list.push({ date: s.date, label: `Live: ${s.topic}`, type: 'materi' }));
    forumPosts.forEach(p => {
      const d = p.createdAt.slice(0, 10);
      list.push({ date: d, label: `Diskusi: ${p.title}`, type: 'diskusi' });
    });
    return list;
  }, [materials, assignments, exams, liveSchedules, forumPosts]);

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 Sun..6 Sat
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; // Mon start

  const cells: (string | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }

  const selectedEvents = events.filter(e => e.date === selectedDay);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Kalender Pembelajaran</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Pantau jadwal materi, tugas, ujian, diskusi, dan tenggat waktu dalam satu tampilan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 min-w-[140px] text-center">
            {MONTHS_ID[month]} {year}
          </span>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap">
        {(Object.keys(CAL_STYLES) as CalEventType[]).map(k => (
          <div key={k} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className={`w-2.5 h-2.5 rounded-full ${CAL_STYLES[k].dot}`} />
            {CAL_STYLES[k].label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="grid grid-cols-7 gap-1 mb-2 text-center text-[11px] font-bold text-slate-400">
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(d => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((iso, idx) => {
              if (!iso) return <div key={`empty-${idx}`} className="h-20 rounded-xl bg-slate-50/40 dark:bg-slate-800/20" />;
              const dayNum = Number(iso.slice(8, 10));
              const dayEvents = events.filter(e => e.date === iso);
              const isSelected = iso === selectedDay;
              const isToday = iso === todayISO();

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDay(iso)}
                  className={`h-20 p-1.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                      : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold font-mono ${
                      isToday
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {dayNum}
                  </span>
                  <div className="flex items-center gap-1 flex-wrap">
                    {dayEvents.slice(0, 4).map((ev, i) => (
                      <span key={i} className={`w-2 h-2 rounded-full ${CAL_STYLES[ev.type].dot}`} />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Agenda {selectedDay}
            </h2>
          </div>

          {selectedEvents.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              Tidak ada kegiatan belajar pada tanggal ini.
            </p>
          ) : (
            <div className="space-y-2.5">
              {selectedEvents.map((ev, idx) => (
                <div key={idx} className={`p-3 rounded-xl text-xs font-semibold ${CAL_STYLES[ev.type].chip}`}>
                  <p className="text-[10px] uppercase tracking-wider opacity-80">{CAL_STYLES[ev.type].label}</p>
                  <p className="mt-0.5">{ev.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
