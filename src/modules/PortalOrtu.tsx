import { useState, useMemo } from 'react';
import { Clock, MessageSquare, BookOpen, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { calculateFinalGrade, formatDateID, getGradeLetter, todayISO, TIME_SLOTS } from '../utils/helpers';
import { Avatar, btnPrimaryClass, cardClass, inputClass } from '../components/UI';

export default function PortalOrtu() {
  const {
    currentUser,
    students,
    teachers,
    grades,
    attendances,
    schedules,
    news,
    loans,
    books,
    violations,
    sppPayments,
    activeAcademicYear,
    navigate,
  } = useApp();

  const isParent = currentUser?.role === 'ortu';
  const availableStudents = useMemo(() => {
    if (!isParent) return students;
    const ids = new Set<string>(currentUser?.linkedStudentIds || []);
    if (currentUser?.linkedStudentId) ids.add(currentUser.linkedStudentId);
    if (ids.size === 0) return [];
    return students.filter(s => ids.has(s.id));
  }, [isParent, currentUser, students]);

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    availableStudents[0]?.id || currentUser?.linkedStudentId || students[0]?.id || ''
  );

  const student = useMemo(() => {
    return availableStudents.find(s => s.id === selectedStudentId) || availableStudents[0];
  }, [availableStudents, selectedStudentId]);

  const homeroomTeacher = useMemo(
    () => teachers.find(t => t.homeroomClass === student?.class) || teachers[0],
    [teachers, student]
  );

  const attendanceStats = useMemo(() => {
    if (!student) return { pct: 100, h: 0, i: 0, s: 0, a: 0, total: 0 };
    let h = 0, i = 0, s = 0, a = 0;
    attendances.forEach(r => {
      const st = r.records[student.id];
      if (st === 'Hadir') h++;
      if (st === 'Izin') i++;
      if (st === 'Sakit') s++;
      if (st === 'Alpa') a++;
    });
    const total = h + i + s + a;
    return { pct: total > 0 ? Math.round((h / total) * 100) : 100, h, i, s, a, total };
  }, [student, attendances]);

  const studentGrades = useMemo(
    () => (student ? grades.filter(g => g.studentId === student.id) : []),
    [student, grades]
  );

  const studentLoans = useMemo(
    () => (student ? loans.filter(l => l.studentId === student.id && l.status === 'Dipinjam') : []),
    [student, loans]
  );

  const studentViolations = useMemo(
    () => (student ? violations.filter(v => v.studentId === student.id) : []),
    [student, violations]
  );

  const totalViolationPoints = useMemo(
    () => studentViolations.reduce((sum, v) => sum + v.points, 0),
    [studentViolations]
  );

  const unpaidSpp = useMemo(
    () => (student ? sppPayments.filter(p => p.studentId === student.id && p.status === 'Belum Lunas') : []),
    [student, sppPayments]
  );

  const daySchedule = useMemo(() => {
    if (!student) return [];
    return schedules
      .filter(s => s.className === student.class && s.day === 'Senin')
      .sort((a, b) => a.hour - b.hour);
  }, [student, schedules]);

  if (!student) {
    return (
      <ModuleWrapper title="Portal Orang Tua">
        <div className={`${cardClass} p-8 text-center text-sm text-slate-500`}>
          Tidak ada data siswa yang terhubung.
        </div>
      </ModuleWrapper>
    );
  }

  return (
    <ModuleWrapper
      title="Portal Orang Tua"
      subtitle="Pantau kehadiran, nilai rapor, peminjaman buku, dan komunikasi langsung dengan wali kelas"
      action={
        !isParent || availableStudents.length > 1 ? (
          <select
            value={student.id}
            onChange={e => setSelectedStudentId(e.target.value)}
            className={`${inputClass} w-64`}
          >
            {availableStudents.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} (Kelas {s.class})
              </option>
            ))}
          </select>
        ) : undefined
      }
    >
      {/* Student Profile Banner */}
      <div className={`${cardClass} p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div className="flex items-center gap-4">
          <Avatar name={student.name} size="lg" />
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{student.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              NIS <span className="font-mono tabular-nums">{student.nis}</span> · Kelas {student.class} · Wali Kelas:{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{homeroomTeacher?.name || '-'}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('pesan', { selectedId: homeroomTeacher?.id })}
          className={btnPrimaryClass}
        >
          <MessageSquare size={15} /> Hubungi Wali Kelas
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className={`${cardClass} p-5`}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
            <Clock size={15} className="text-primary-500" /> Kehadiran
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {attendanceStats.pct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {attendanceStats.h}/{attendanceStats.total} hadir
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full ${attendanceStats.pct >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`}
              style={{ width: `${attendanceStats.pct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 tabular-nums">
            Izin: {attendanceStats.i} · Sakit: {attendanceStats.s} · Alpa: {attendanceStats.a}
          </p>
        </div>

        <div className={`${cardClass} p-5`}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
            <CheckCircle2 size={15} className={unpaidSpp.length === 0 ? 'text-emerald-500' : 'text-amber-500'} /> Status Administrasi SPP
          </div>
          <div className={`text-2xl font-bold ${unpaidSpp.length === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
            {unpaidSpp.length === 0 ? 'Lunas' : `${unpaidSpp.length} Belum Lunas`}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Semester {activeAcademicYear.semester} · {activeAcademicYear.year}
          </p>
        </div>

        <div className={`${cardClass} p-5`}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
            <BookOpen size={15} className="text-amber-500" /> Buku Sedang Dipinjam
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {studentLoans.length}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {studentLoans.length === 0
              ? 'Tidak ada tanggungan buku'
              : studentLoans.some(l => l.dueDate < todayISO())
              ? 'Ada buku melewati tenggat'
              : 'Semua dalam batas waktu'}
          </p>
        </div>
      </div>

      {/* Kedisiplinan Summary (Feature 39) */}
      <div className={`${cardClass} p-6`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShieldAlert size={17} className={totalViolationPoints === 0 ? 'text-emerald-500' : 'text-amber-500'} />
              Ringkasan Kedisiplinan Ananda
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Total poin pelanggaran: <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-100">{totalViolationPoints} poin</strong> · {studentViolations.length} catatan
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('kedisiplinan')}
            className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer self-start"
          >
            Lihat Detail
          </button>
        </div>
        {studentViolations.length === 0 ? (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            Sangat baik — belum ada catatan keterlambatan atau pelanggaran tata tertib.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {studentViolations.slice(0, 3).map(v => (
              <div key={v.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-100">{v.type} — {v.description}</div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {formatDateID(v.date)} · Tindak lanjut: {v.followUp || 'Belum ada'}
                  </div>
                </div>
                <span className="font-mono font-bold text-red-600 dark:text-red-400 tabular-nums shrink-0">
                  +{v.points} poin
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Details Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Nilai */}
        <div className={`${cardClass} lg:col-span-7 p-6`}>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
            Ringkasan Nilai Ananda
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[440px]">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Mata Pelajaran</th>
                  <th className="py-2 px-2 text-center font-semibold">UH</th>
                  <th className="py-2 px-2 text-center font-semibold">UTS</th>
                  <th className="py-2 px-2 text-center font-semibold">UAS</th>
                  <th className="py-2 pl-2 text-center font-semibold">Akhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {studentGrades.map(g => {
                  const final = calculateFinalGrade(g.uh, g.uts, g.uas);
                  return (
                    <tr key={g.subject}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-100">{g.subject}</td>
                      <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">{g.uh}</td>
                      <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">{g.uts}</td>
                      <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">{g.uas}</td>
                      <td className={`py-2.5 pl-2 text-center font-mono tabular-nums font-bold ${final >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {final} ({getGradeLetter(final)})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Peminjaman Buku */}
          {studentLoans.length > 0 && (
            <div className={`${cardClass} p-6`}>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
                Pinjaman Perpustakaan Aktif
              </h4>
              <div className="space-y-2.5">
                {studentLoans.map(l => {
                  const book = books.find(b => b.id === l.bookId);
                  const late = l.dueDate < todayISO();
                  return (
                    <div key={l.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs flex justify-between items-center gap-2">
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-100">{book?.title || '-'}</div>
                        <div className={`text-[11px] font-mono tabular-nums mt-0.5 ${late ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500'}`}>
                          Tenggat: {formatDateID(l.dueDate)}
                        </div>
                      </div>
                      {late && <AlertTriangle size={16} className="text-red-500 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Jadwal */}
          <div className={`${cardClass} p-6`}>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
              Jadwal Hari Senin
            </h4>
            <div className="space-y-2">
              {daySchedule.map(s => (
                <div key={s.id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0">
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{TIME_SLOTS[s.hour - 1]}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{s.subject}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Berita */}
          <div className={`${cardClass} p-6`}>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
              Pengumuman Sekolah
            </h4>
            <div className="space-y-3">
              {news.slice(0, 3).map(n => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => navigate('pengumuman', { selectedId: n.id })}
                  className="w-full text-left group cursor-pointer"
                >
                  <div className="text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                    {n.category} · {formatDateID(n.date)}
                  </div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:underline">
                    {n.title}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
