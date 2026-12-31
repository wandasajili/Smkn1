import { useState, useMemo, FormEvent } from 'react';
import { Printer, Plus, Trash2 } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { CLASSES, SUBJECTS, SUBJECT_STYLES } from '../data/mockData';
import { ClassName, ScheduleSlot, Subject } from '../types';
import { DAYS, TIME_SLOTS } from '../utils/helpers';
import { Modal, btnPrimaryClass, btnSecondaryClass, cardClass, inputClass, labelClass } from '../components/UI';

export default function JadwalPelajaran() {
  const { currentUser, students, teachers, schedules, upsertScheduleSlot, deleteScheduleSlot, theme } = useApp();
  const { showToast } = useToast();

  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const defaultClass: ClassName = useMemo(() => {
    if (currentUser?.role === 'siswa' || currentUser?.role === 'ortu') {
      return students.find(s => s.id === currentUser.linkedStudentId)?.class || '7A';
    }
    return '7A';
  }, [currentUser, students]);

  const [selectedClass, setSelectedClass] = useState<ClassName>(defaultClass);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<Partial<ScheduleSlot> | null>(null);

  const [formDay, setFormDay] = useState<ScheduleSlot['day']>('Senin');
  const [formHour, setFormHour] = useState<number>(1);
  const [formSubject, setFormSubject] = useState<Subject>('Matematika');
  const [formTeacherId, setFormTeacherId] = useState<string>(teachers[0]?.id || '');
  const [formRoom, setFormRoom] = useState<string>('');

  const classSchedule = useMemo(
    () => schedules.filter(s => s.className === selectedClass),
    [schedules, selectedClass]
  );

  const getCell = (day: ScheduleSlot['day'], hour: number) =>
    classSchedule.find(s => s.day === day && s.hour === hour);

  const openSlotModal = (day: ScheduleSlot['day'], hour: number) => {
    if (!canEdit) return;
    const existing = getCell(day, hour);
    setEditingSlot(existing || null);
    setFormDay(day);
    setFormHour(hour);
    setFormSubject(existing?.subject || 'Matematika');
    setFormTeacherId(existing?.teacherId || teachers[0]?.id || '');
    setFormRoom(existing?.room || `R. ${selectedClass}`);
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!formTeacherId) {
      showToast('Pilih guru pengampu terlebih dahulu.', 'error');
      return;
    }
    upsertScheduleSlot({
      id: editingSlot?.id,
      className: selectedClass,
      day: formDay,
      hour: formHour,
      subject: formSubject,
      teacherId: formTeacherId,
      room: formRoom.trim() || `R. ${selectedClass}`,
    });
    showToast('Jadwal pelajaran berhasil disimpan.');
    setModalOpen(false);
  };

  const handleDelete = () => {
    if (!editingSlot?.id) return;
    deleteScheduleSlot(editingSlot.id);
    showToast('Slot jadwal berhasil dihapus.', 'info');
    setModalOpen(false);
  };

  return (
    <ModuleWrapper
      title="Jadwal Pelajaran"
      subtitle={
        canEdit
          ? 'Klik kotak jadwal untuk menambah atau mengubah mata pelajaran & guru pengampu'
          : `Jadwal mingguan resmi SMP Negeri 1 · Kelas ${selectedClass}`
      }
      action={
        <>
          {canEdit && (
            <button
              type="button"
              onClick={() => openSlotModal('Senin', 1)}
              className={btnPrimaryClass}
            >
              <Plus size={16} /> Atur Jadwal
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              window.print();
              showToast('Membuka dialog cetak...', 'info');
            }}
            className={btnSecondaryClass}
          >
            <Printer size={16} /> Cetak
          </button>
        </>
      }
    >
      <div className={`${cardClass} p-5 print-area`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
            {CLASSES.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedClass(c)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  selectedClass === c
                    ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Kelas {c}
              </button>
            ))}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Menampilkan jadwal <strong className="text-slate-800 dark:text-slate-100">Kelas {selectedClass}</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                <th className="border border-slate-200 dark:border-slate-800 p-2.5 text-center w-12 font-semibold">Jam</th>
                <th className="border border-slate-200 dark:border-slate-800 p-2.5 text-center w-28 font-semibold">Waktu</th>
                {DAYS.map(day => (
                  <th key={day} className="border border-slate-200 dark:border-slate-800 p-2.5 text-center font-semibold">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, -1, 5, 6, 7, 8].map(hour => {
                if (hour === -1) {
                  return (
                    <tr key="istirahat" className="bg-slate-100 dark:bg-slate-800/50">
                      <td
                        colSpan={8}
                        className="border border-slate-200 dark:border-slate-800 py-2 text-center font-semibold text-slate-500 dark:text-slate-400 tracking-wider"
                      >
                        Istirahat (10:00 – 10:30 WIB)
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={hour}>
                    <td className="border border-slate-200 dark:border-slate-800 p-2 text-center font-mono tabular-nums font-semibold bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300">
                      {hour}
                    </td>
                    <td className="border border-slate-200 dark:border-slate-800 p-2 text-center font-mono tabular-nums text-[11px] bg-slate-50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {TIME_SLOTS[hour - 1]}
                    </td>
                    {DAYS.map(day => {
                      const item = getCell(day, hour);
                      const teacher = item ? teachers.find(t => t.id === item.teacherId) : null;
                      const style = item ? SUBJECT_STYLES[item.subject] : null;
                      return (
                        <td
                          key={day}
                          onClick={() => openSlotModal(day, hour)}
                          style={
                            style
                              ? { backgroundColor: theme === 'dark' ? style.dark : style.light }
                              : undefined
                          }
                          className={`border border-slate-200 dark:border-slate-800 p-2 text-center align-middle transition-opacity ${
                            canEdit ? 'cursor-pointer hover:opacity-80' : ''
                          } ${!item ? 'bg-white dark:bg-slate-900' : ''}`}
                        >
                          {item ? (
                            <div>
                              <div className="font-bold text-slate-900 dark:text-slate-100 leading-tight">
                                {item.subject}
                              </div>
                              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                                {teacher?.name.split(',')[0] || '-'}
                              </div>
                              {item.room && (
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  {item.room}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-300 dark:text-slate-700">
                              {canEdit ? '+ Isi' : '-'}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit/Add Slot Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Atur Jadwal — Kelas ${selectedClass}`}
        subtitle={`${formDay}, Jam ke-${formHour} (${TIME_SLOTS[formHour - 1]})`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Hari</label>
              <select
                value={formDay}
                onChange={e => setFormDay(e.target.value as ScheduleSlot['day'])}
                className={inputClass}
              >
                {DAYS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Jam Ke-</label>
              <select
                value={formHour}
                onChange={e => setFormHour(Number(e.target.value))}
                className={inputClass}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(h => (
                  <option key={h} value={h}>Jam {h} ({TIME_SLOTS[h - 1]})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Mata Pelajaran</label>
            <select
              value={formSubject}
              onChange={e => {
                const sub = e.target.value as Subject;
                setFormSubject(sub);
                const match = teachers.find(t => t.subject === sub);
                if (match) setFormTeacherId(match.id);
              }}
              className={inputClass}
            >
              {SUBJECTS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Guru Pengampu</label>
            <select
              value={formTeacherId}
              onChange={e => setFormTeacherId(e.target.value)}
              className={inputClass}
            >
              {teachers.map(t => (
                <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Ruang</label>
            <input
              type="text"
              value={formRoom}
              onChange={e => setFormRoom(e.target.value)}
              className={inputClass}
              placeholder={`R. ${selectedClass}`}
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            {editingSlot?.id ? (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
              >
                <Trash2 size={14} /> Hapus Slot
              </button>
            ) : <span />}
            <div className="flex gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
                Batal
              </button>
              <button type="submit" className={btnPrimaryClass}>
                Simpan
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </ModuleWrapper>
  );
}
