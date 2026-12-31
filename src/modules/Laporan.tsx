import { useState, useMemo } from 'react';
import { Printer, Download } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { CLASSES } from '../data/mockData';
import { ClassName } from '../types';
import {
  calculateFinalGrade,
  exportToCSV,
  formatDateID,
  formatDateTimeID,
  getGradeLetter,
  todayISO,
} from '../utils/helpers';
import { btnPrimaryClass, btnSecondaryClass, cardClass, inputClass, labelClass } from '../components/UI';

type ReportTab = 'kehadiran' | 'nilai' | 'perpus' | 'aktivitas';

export default function Laporan() {
  const { students, attendances, grades, loans, books, activityLogs } = useApp();
  const { showToast } = useToast();

  const [tab, setTab] = useState<ReportTab>('kehadiran');
  const [classFilter, setClassFilter] = useState<'Semua' | ClassName>('Semua');
  const [studentFilter, setStudentFilter] = useState<string>('Semua');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const filteredStudents = useMemo(() => {
    return students
      .filter(s => (classFilter === 'Semua' ? true : s.class === classFilter))
      .filter(s => (studentFilter === 'Semua' ? true : s.id === studentFilter))
      .sort((a, b) => a.class.localeCompare(b.class) || a.name.localeCompare(b.name));
  }, [students, classFilter, studentFilter]);

  const filteredAttendances = useMemo(() => {
    return attendances.filter(a => {
      if (startDate && a.date < startDate) return false;
      if (endDate && a.date > endDate) return false;
      return true;
    });
  }, [attendances, startDate, endDate]);

  const filteredLoans = useMemo(() => {
    return loans.filter(l => {
      const s = students.find(st => st.id === l.studentId);
      if (classFilter !== 'Semua' && s?.class !== classFilter) return false;
      if (studentFilter !== 'Semua' && l.studentId !== studentFilter) return false;
      if (startDate && l.borrowDate < startDate) return false;
      if (endDate && l.borrowDate > endDate) return false;
      return true;
    });
  }, [loans, students, classFilter, studentFilter, startDate, endDate]);

  const filteredLogs = useMemo(() => {
    return activityLogs.filter(log => {
      const d = log.timestamp.split('T')[0];
      if (startDate && d < startDate) return false;
      if (endDate && d > endDate) return false;
      return true;
    });
  }, [activityLogs, startDate, endDate]);

  const handleExport = () => {
    if (tab === 'kehadiran') {
      const total = filteredAttendances.length;
      const rows = filteredStudents.map(s => {
        let h = 0, i = 0, sk = 0, a = 0;
        filteredAttendances.forEach(r => {
          const st = r.records[s.id];
          if (st === 'Hadir') h++;
          if (st === 'Izin') i++;
          if (st === 'Sakit') sk++;
          if (st === 'Alpa') a++;
        });
        const pct = total > 0 ? Math.round((h / total) * 100) : 100;
        return [s.nis, s.name, s.class, h, i, sk, a, `${pct}%`];
      });
      exportToCSV(`Laporan_Kehadiran_${todayISO()}.csv`, ['NIS', 'Nama', 'Kelas', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Persentase'], rows);
    } else if (tab === 'nilai') {
      const rows = filteredStudents.map(s => {
        const sg = grades.filter(g => g.studentId === s.id);
        const avg = sg.length > 0 ? Math.round(sg.reduce((acc, g) => acc + calculateFinalGrade(g.uh, g.uts, g.uas), 0) / sg.length) : 0;
        return [s.nis, s.name, s.class, sg.length, avg, getGradeLetter(avg)];
      });
      exportToCSV(`Laporan_Nilai_${todayISO()}.csv`, ['NIS', 'Nama', 'Kelas', 'Jumlah Mapel', 'Rerata', 'Predikat'], rows);
    } else if (tab === 'perpus') {
      const rows = filteredLoans.map(l => {
        const b = books.find(bk => bk.id === l.bookId);
        const s = students.find(st => st.id === l.studentId);
        return [b?.title || '-', s?.name || '-', s?.class || '-', l.borrowDate, l.dueDate, l.status];
      });
      exportToCSV(`Laporan_Perpustakaan_${todayISO()}.csv`, ['Judul Buku', 'Peminjam', 'Kelas', 'Tgl Pinjam', 'Tenggat', 'Status'], rows);
    } else {
      const rows = filteredLogs.map(log => [formatDateTimeID(log.timestamp), log.userName, log.userRole, log.action, log.module, log.description]);
      exportToCSV(`Laporan_Aktivitas_${todayISO()}.csv`, ['Waktu', 'Pengguna', 'Role', 'Aksi', 'Modul', 'Deskripsi'], rows);
    }
    showToast('Laporan CSV berhasil diunduh.');
  };

  return (
    <ModuleWrapper
      title="Laporan & Statistik Sekolah"
      subtitle="Filter berdasarkan kelas, siswa, dan periode untuk ekspor CSV atau cetak laporan resmi"
      action={
        <>
          <button type="button" onClick={handleExport} className={btnSecondaryClass}>
            <Download size={16} /> Ekspor CSV
          </button>
          <button type="button" onClick={() => window.print()} className={btnPrimaryClass}>
            <Printer size={16} /> Cetak Laporan
          </button>
        </>
      }
    >
      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto no-print w-fit max-w-full">
        {[
          { id: 'kehadiran', label: 'Kehadiran Siswa' },
          { id: 'nilai', label: 'Nilai Siswa' },
          { id: 'perpus', label: 'Peminjaman Buku' },
          { id: 'aktivitas', label: 'Aktivitas Pengguna' },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as ReportTab)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className={`${cardClass} p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print`}>
        <div>
          <label className={labelClass}>Kelas</label>
          <select
            value={classFilter}
            disabled={tab === 'aktivitas'}
            onChange={e => {
              setClassFilter(e.target.value as 'Semua' | ClassName);
              setStudentFilter('Semua');
            }}
            className={inputClass}
          >
            <option value="Semua">Semua Kelas</option>
            {CLASSES.map(c => (
              <option key={c} value={c}>Kelas {c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Siswa</label>
          <select
            value={studentFilter}
            disabled={tab === 'aktivitas'}
            onChange={e => setStudentFilter(e.target.value)}
            className={inputClass}
          >
            <option value="Semua">Semua Siswa</option>
            {students
              .filter(s => classFilter === 'Semua' || s.class === classFilter)
              .map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.class})
                </option>
              ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Dari Tanggal</label>
          <input
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            className={`${inputClass} font-mono`}
          />
        </div>
        <div>
          <label className={labelClass}>Sampai Tanggal</label>
          <input
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            className={`${inputClass} font-mono`}
          />
        </div>
      </div>

      {/* Report Content */}
      <div className={`${cardClass} p-6 print-area`}>
        <div className="mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {tab === 'kehadiran' && 'Laporan Rekapitulasi Kehadiran Siswa'}
            {tab === 'nilai' && 'Laporan Ringkasan Nilai Akademik Siswa'}
            {tab === 'perpus' && 'Laporan Peminjaman Buku Perpustakaan'}
            {tab === 'aktivitas' && 'Laporan Riwayat Aktivitas Pengguna'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            SMP Negeri 1 · Dicetak pada {formatDateID(todayISO())} · Filter kelas: {classFilter}
          </p>
        </div>

        <div className="overflow-x-auto">
          {tab === 'kehadiran' && (
            <table className="w-full text-xs text-left min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">NIS</th>
                  <th className="px-3 py-2.5 font-semibold">Nama Siswa</th>
                  <th className="px-3 py-2.5 font-semibold">Kelas</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Hadir</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Izin</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Sakit</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Alpa</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStudents.map(s => {
                  let h = 0, i = 0, sk = 0, a = 0;
                  filteredAttendances.forEach(r => {
                    const st = r.records[s.id];
                    if (st === 'Hadir') h++;
                    if (st === 'Izin') i++;
                    if (st === 'Sakit') sk++;
                    if (st === 'Alpa') a++;
                  });
                  const total = filteredAttendances.length;
                  const pct = total > 0 ? Math.round((h / total) * 100) : 100;
                  return (
                    <tr key={s.id}>
                      <td className="px-3 py-2.5 font-mono tabular-nums text-slate-500">{s.nis}</td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">{s.name}</td>
                      <td className="px-3 py-2.5">{s.class}</td>
                      <td className="px-3 py-2.5 text-center font-mono tabular-nums text-emerald-600 dark:text-emerald-400">{h}</td>
                      <td className="px-3 py-2.5 text-center font-mono tabular-nums text-blue-600 dark:text-blue-400">{i}</td>
                      <td className="px-3 py-2.5 text-center font-mono tabular-nums text-amber-600 dark:text-amber-400">{sk}</td>
                      <td className="px-3 py-2.5 text-center font-mono tabular-nums text-red-600 dark:text-red-400">{a}</td>
                      <td className={`px-3 py-2.5 text-right font-mono tabular-nums font-bold ${pct < 75 ? 'text-red-600' : ''}`}>{pct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {tab === 'nilai' && (
            <table className="w-full text-xs text-left min-w-[600px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">NIS</th>
                  <th className="px-3 py-2.5 font-semibold">Nama Siswa</th>
                  <th className="px-3 py-2.5 font-semibold">Kelas</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Mapel Dinilai</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Rerata Nilai</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Predikat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStudents.map(s => {
                  const sg = grades.filter(g => g.studentId === s.id);
                  const avg =
                    sg.length > 0
                      ? Math.round(
                          sg.reduce((acc, g) => acc + calculateFinalGrade(g.uh, g.uts, g.uas), 0) / sg.length
                        )
                      : 0;
                  return (
                    <tr key={s.id}>
                      <td className="px-3 py-2.5 font-mono tabular-nums text-slate-500">{s.nis}</td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">{s.name}</td>
                      <td className="px-3 py-2.5">{s.class}</td>
                      <td className="px-3 py-2.5 text-center font-mono tabular-nums">{sg.length}</td>
                      <td className={`px-3 py-2.5 text-center font-mono tabular-nums font-bold ${avg >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {avg}
                      </td>
                      <td className="px-3 py-2.5 text-center font-bold">{getGradeLetter(avg)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {tab === 'perpus' && (
            <table className="w-full text-xs text-left min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Judul Buku</th>
                  <th className="px-3 py-2.5 font-semibold">Peminjam</th>
                  <th className="px-3 py-2.5 font-semibold">Kelas</th>
                  <th className="px-3 py-2.5 font-semibold">Tgl Pinjam</th>
                  <th className="px-3 py-2.5 font-semibold">Tenggat</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLoans.map(l => {
                  const b = books.find(bk => bk.id === l.bookId);
                  const s = students.find(st => st.id === l.studentId);
                  return (
                    <tr key={l.id}>
                      <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">{b?.title || '-'}</td>
                      <td className="px-3 py-2.5">{s?.name || '-'}</td>
                      <td className="px-3 py-2.5">{s?.class || '-'}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">{formatDateID(l.borrowDate)}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">{formatDateID(l.dueDate)}</td>
                      <td className={`px-3 py-2.5 font-semibold ${l.status === 'Dikembalikan' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {l.status}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {tab === 'aktivitas' && (
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Waktu</th>
                  <th className="px-3 py-2.5 font-semibold">Pengguna</th>
                  <th className="px-3 py-2.5 font-semibold">Aksi</th>
                  <th className="px-3 py-2.5 font-semibold">Modul</th>
                  <th className="px-3 py-2.5 font-semibold">Deskripsi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLogs.slice(0, 60).map(log => (
                  <tr key={log.id}>
                    <td className="px-3 py-2.5 font-mono tabular-nums whitespace-nowrap text-slate-500">
                      {formatDateTimeID(log.timestamp)}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">{log.userName}</td>
                    <td className="px-3 py-2.5 font-medium">{log.action}</td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{log.module}</td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400">{log.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </ModuleWrapper>
  );
}
