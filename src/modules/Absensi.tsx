import { useState, useMemo, useEffect } from 'react';
import { Download, Save, CheckCheck } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { CLASSES } from '../data/mockData';
import { AttendanceStatus, ClassName } from '../types';
import { exportToCSV, todayISO } from '../utils/helpers';
import { EmptyState, btnPrimaryClass, btnSecondaryClass, cardClass, inputClass, labelClass } from '../components/UI';

const STATUS_OPTIONS: AttendanceStatus[] = ['Hadir', 'Izin', 'Sakit', 'Alpa'];

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  Hadir: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
  Izin: 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
  Sakit: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700',
  Alpa: 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700',
};

export default function Absensi() {
  const { students, attendances, saveAttendance } = useApp();
  const { showToast } = useToast();

  const [selectedClass, setSelectedClass] = useState<ClassName>('7A');
  const [date, setDate] = useState<string>(todayISO());
  const [activeTab, setActiveTab] = useState<'input' | 'rekap'>('input');

  const classStudents = useMemo(
    () => students.filter(s => s.class === selectedClass).sort((a, b) => a.name.localeCompare(b.name)),
    [students, selectedClass]
  );

  const [localRecords, setLocalRecords] = useState<Record<string, AttendanceStatus>>({});

  useEffect(() => {
    const rec = attendances.find(r => r.date === date);
    const next: Record<string, AttendanceStatus> = {};
    classStudents.forEach(s => {
      next[s.id] = rec?.records[s.id] || 'Hadir';
    });
    setLocalRecords(next);
  }, [date, selectedClass, attendances, classStudents]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setLocalRecords(prev => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    classStudents.forEach(s => (next[s.id] = 'Hadir'));
    setLocalRecords(next);
    showToast('Semua siswa ditandai Hadir. Klik Simpan untuk mencatat.', 'info');
  };

  const handleSave = () => {
    saveAttendance(date, selectedClass, localRecords);
    showToast(`Absensi kelas ${selectedClass} (${date}) berhasil disimpan.`);
  };

  const handleExportCSV = () => {
    const totalDays = attendances.length;
    const rows = classStudents.map(student => {
      let h = 0, i = 0, s = 0, a = 0;
      attendances.forEach(r => {
        const st = r.records[student.id];
        if (st === 'Hadir') h++;
        if (st === 'Izin') i++;
        if (st === 'Sakit') s++;
        if (st === 'Alpa') a++;
      });
      const pct = totalDays > 0 ? Math.round((h / totalDays) * 100) : 100;
      return [student.nis, student.name, selectedClass, h, i, s, a, `${pct}%`];
    });
    exportToCSV(`Rekap_Absensi_${selectedClass}_${todayISO()}.csv`, ['NIS', 'Nama Siswa', 'Kelas', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Persentase'], rows);
    showToast('Berkas CSV rekap absensi berhasil diunduh.');
  };

  return (
    <ModuleWrapper
      title="Absensi Siswa"
      subtitle="Input kehadiran harian dan pantau rekapitulasi terhubung langsung dengan Data Siswa"
      action={
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('input')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'input'
                ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Input Harian
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rekap')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'rekap'
                ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Rekapitulasi
          </button>
        </div>
      }
    >
      <div className={`${cardClass} p-5 space-y-5`}>
        {/* Controls */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-end gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap gap-4">
            <div className="w-36">
              <label className={labelClass}>Kelas</label>
              <select
                value={selectedClass}
                onChange={e => setSelectedClass(e.target.value as ClassName)}
                className={inputClass}
              >
                {CLASSES.map(c => (
                  <option key={c} value={c}>Kelas {c}</option>
                ))}
              </select>
            </div>
            {activeTab === 'input' && (
              <div className="w-44">
                <label className={labelClass}>Tanggal</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
            )}
          </div>

          {activeTab === 'input' ? (
            <div className="flex gap-2 flex-wrap">
              <button type="button" onClick={handleMarkAllPresent} className={btnSecondaryClass}>
                <CheckCheck size={16} /> Tandai Semua Hadir
              </button>
              <button type="button" onClick={handleSave} className={btnPrimaryClass}>
                <Save size={16} /> Simpan Absensi
              </button>
            </div>
          ) : (
            <button type="button" onClick={handleExportCSV} className={btnSecondaryClass}>
              <Download size={16} /> Ekspor CSV
            </button>
          )}
        </div>

        {classStudents.length === 0 ? (
          <EmptyState
            title={`Belum ada siswa di kelas ${selectedClass}`}
            description="Tambahkan siswa melalui menu Data Siswa untuk mulai mencatat kehadiran."
          />
        ) : activeTab === 'input' ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 w-14 text-center font-semibold">No</th>
                  <th className="px-4 py-3 w-28 font-semibold">NIS</th>
                  <th className="px-4 py-3 font-semibold">Nama Siswa</th>
                  <th className="px-4 py-3 w-80 text-center font-semibold">Status Kehadiran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {classStudents.map((student, idx) => {
                  const status = localRecords[student.id] || 'Hadir';
                  return (
                    <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 text-center text-xs text-slate-400 tabular-nums">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {student.nis}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                        {student.name}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5 justify-center">
                          {STATUS_OPTIONS.map(s => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => handleStatusChange(student.id, s)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                                status === s
                                  ? STATUS_STYLES[s]
                                  : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm text-left min-w-[680px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 w-14 text-center font-semibold">No</th>
                  <th className="px-4 py-3 w-28 font-semibold">NIS</th>
                  <th className="px-4 py-3 font-semibold">Nama Siswa</th>
                  <th className="px-4 py-3 text-center font-semibold">Hadir</th>
                  <th className="px-4 py-3 text-center font-semibold">Izin</th>
                  <th className="px-4 py-3 text-center font-semibold">Sakit</th>
                  <th className="px-4 py-3 text-center font-semibold">Alpa</th>
                  <th className="px-4 py-3 text-center font-semibold">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {classStudents.map((student, idx) => {
                  let h = 0, i = 0, s = 0, a = 0;
                  const total = attendances.length;
                  attendances.forEach(r => {
                    const stat = r.records[student.id];
                    if (stat === 'Hadir') h++;
                    if (stat === 'Izin') i++;
                    if (stat === 'Sakit') s++;
                    if (stat === 'Alpa') a++;
                  });
                  const pct = total > 0 ? Math.round((h / total) * 100) : 100;
                  const isLow = pct < 75;
                  return (
                    <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 text-center text-xs text-slate-400 tabular-nums">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                        {student.nis}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                        {student.name}
                      </td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">{h}</td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-blue-600 dark:text-blue-400 font-semibold">{i}</td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold">{s}</td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-red-600 dark:text-red-400 font-semibold">{a}</td>
                      <td className={`px-4 py-3 text-center font-mono tabular-nums font-bold ${isLow ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-100'}`}>
                        {pct}% {isLow && <span className="text-[10px] font-normal ml-1">(Rendah)</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ModuleWrapper>
  );
}
