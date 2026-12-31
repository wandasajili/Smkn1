import { useMemo, useState } from 'react';
import {
  Award,
  CalendarDays,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  IdCard,
  Printer,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QrCodeSvg } from '../components/QrCodeSvg';
import {
  Avatar,
  btnPrimaryClass,
  cardClass,
  inputClass,
} from '../components/UI';
import { calculateFinalGrade, formatDateID, getGradeLetter } from '../utils/helpers';

type PrintTab = 'rapor' | 'absensi' | 'jadwal' | 'kartu_siswa' | 'kartu_guru' | 'sertifikat' | 'spp';

const TABS: Array<{ id: PrintTab; label: string; icon: typeof FileSpreadsheet }> = [
  { id: 'rapor', label: 'Rapor Siswa', icon: GraduationCap },
  { id: 'absensi', label: 'Rekap Absensi', icon: UserCheck },
  { id: 'jadwal', label: 'Jadwal Pelajaran', icon: CalendarDays },
  { id: 'kartu_siswa', label: 'Kartu Siswa', icon: IdCard },
  { id: 'kartu_guru', label: 'Kartu Guru', icon: IdCard },
  { id: 'sertifikat', label: 'Sertifikat A4', icon: Award },
  { id: 'spp', label: 'Laporan SPP', icon: CreditCard },
];

export const PusatCetak = () => {
  const {
    students,
    teachers,
    grades,
    attendances,
    schedules,
    schoolClasses,
    certificates,
    sppPayments,
    activeAcademicYear,
    currentUser,
    language,
  } = useApp();

  const [activeTab, setActiveTab] = useState<PrintTab>('rapor');
  const [selectedStudentId, setSelectedStudentId] = useState(
    currentUser?.linkedStudentId || students[0]?.id || ''
  );
  const [selectedTeacherId, setSelectedTeacherId] = useState(teachers[0]?.id || '');
  const [selectedClass, setSelectedClass] = useState(schoolClasses[0]?.name || '7A');
  const [selectedCertId, setSelectedCertId] = useState(certificates[0]?.id || '');

  const student = students.find(s => s.id === selectedStudentId) || students[0];
  const teacher = teachers.find(t => t.id === selectedTeacherId) || teachers[0];
  const cert = certificates.find(c => c.id === selectedCertId) || certificates[0];

  const studentGrades = useMemo(
    () => (student ? grades.filter(g => g.studentId === student.id) : []),
    [grades, student]
  );

  const classSchedules = useMemo(
    () =>
      schedules
        .filter(s => s.className === selectedClass)
        .sort((a, b) => a.hour - b.hour),
    [schedules, selectedClass]
  );

  const attendanceSummary = useMemo(() => {
    const classStudents = students.filter(s => s.class === selectedClass);
    return classStudents.map(st => {
      let hadir = 0;
      let izin = 0;
      let sakit = 0;
      let alpa = 0;
      attendances.forEach(a => {
        const status = a.records[st.id];
        if (status === 'Hadir') hadir++;
        else if (status === 'Izin') izin++;
        else if (status === 'Sakit') sakit++;
        else if (status === 'Alpa') alpa++;
      });
      const total = hadir + izin + sakit + alpa;
      const pct = total ? Math.round((hadir / total) * 100) : 0;
      return { student: st, hadir, izin, sakit, alpa, pct };
    });
  }, [students, selectedClass, attendances]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Universal Print Center' : 'Pusat Cetak Universal A4'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Preview and print all official school documents in crisp A4 layout.'
              : 'Satu tempat untuk pratinjau dan cetak Rapor, Absensi, Jadwal, Kartu ID, Sertifikat, dan Laporan SPP.'}
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className={btnPrimaryClass}>
          <Printer size={16} />
          Cetak Dokumen A4
        </button>
      </div>

      {/* Tabs */}
      <div className={`${cardClass} p-2 flex flex-wrap gap-1.5 no-print`}>
        {TABS.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-primary-500 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Controls per tab */}
      <div className={`${cardClass} p-4 flex flex-wrap items-center gap-3 no-print`}>
        {(activeTab === 'rapor' || activeTab === 'kartu_siswa') && (
          <div className="w-full sm:w-72">
            <select
              value={selectedStudentId}
              onChange={e => setSelectedStudentId(e.target.value)}
              className={inputClass}
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} — Kelas {s.class} ({s.nis})
                </option>
              ))}
            </select>
          </div>
        )}
        {activeTab === 'kartu_guru' && (
          <div className="w-full sm:w-72">
            <select
              value={selectedTeacherId}
              onChange={e => setSelectedTeacherId(e.target.value)}
              className={inputClass}
            >
              {teachers.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.subject}
                </option>
              ))}
            </select>
          </div>
        )}
        {(activeTab === 'absensi' || activeTab === 'jadwal') && (
          <div className="w-full sm:w-52">
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className={inputClass}
            >
              {schoolClasses.map(c => (
                <option key={c.id} value={c.name}>
                  Kelas {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {activeTab === 'sertifikat' && (
          <div className="w-full sm:w-96">
            <select
              value={selectedCertId}
              onChange={e => setSelectedCertId(e.target.value)}
              className={inputClass}
            >
              {certificates.map(c => (
                <option key={c.id} value={c.id}>
                  {c.recipientName} — {c.eventName}
                </option>
              ))}
            </select>
          </div>
        )}
        {activeTab === 'spp' && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Menampilkan seluruh {sppPayments.length} catatan pembayaran SPP aktif.
          </p>
        )}
      </div>

      {/* Printable A4 Sheet */}
      <div className="print-area bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 mx-auto max-w-[820px]">
        {/* Official Letterhead except for Certificate & ID cards */}
        {activeTab !== 'sertifikat' && activeTab !== 'kartu_siswa' && activeTab !== 'kartu_guru' && (
          <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Pemerintah Kabupaten • Dinas Pendidikan
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
              SMP NEGERI 1
            </h2>
            <p className="text-xs text-slate-600">
              Jl. Pendidikan No. 1 • Telepon (021) 555-0192 • Tahun Ajaran {activeAcademicYear.year} ({activeAcademicYear.semester})
            </p>
          </div>
        )}

        {/* TAB: RAPOR */}
        {activeTab === 'rapor' && student && (
          <div className="space-y-5">
            <h3 className="text-center text-base font-bold uppercase tracking-wider">
              Laporan Hasil Belajar (Rapor)
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs border border-slate-200 rounded-lg p-3 bg-slate-50">
              <p><span className="text-slate-500">Nama Siswa:</span> <strong>{student.name}</strong></p>
              <p><span className="text-slate-500">Kelas:</span> <strong>{student.class}</strong></p>
              <p><span className="text-slate-500">NIS:</span> <strong className="font-mono">{student.nis}</strong></p>
              <p><span className="text-slate-500">Periode:</span> <strong>{activeAcademicYear.year} / {activeAcademicYear.semester}</strong></p>
            </div>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-3 py-2 text-left">Mata Pelajaran</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">UH</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">UTS</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">UAS</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Akhir</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Predikat</th>
                </tr>
              </thead>
              <tbody>
                {studentGrades.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="border border-slate-300 px-3 py-6 text-center text-slate-500">
                      Belum ada nilai tercatat untuk siswa ini.
                    </td>
                  </tr>
                ) : (
                  studentGrades.map((g, idx) => {
                    const finalScore = calculateFinalGrade(g.uh, g.uts, g.uas);
                    return (
                      <tr key={idx}>
                        <td className="border border-slate-300 px-3 py-2 font-medium">{g.subject}</td>
                        <td className="border border-slate-300 px-2 py-2 text-center font-mono">{g.uh}</td>
                        <td className="border border-slate-300 px-2 py-2 text-center font-mono">{g.uts}</td>
                        <td className="border border-slate-300 px-2 py-2 text-center font-mono">{g.uas}</td>
                        <td className="border border-slate-300 px-2 py-2 text-center font-mono font-bold">{finalScore}</td>
                        <td className="border border-slate-300 px-2 py-2 text-center font-bold">{getGradeLetter(finalScore)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            <div className="pt-8 grid grid-cols-2 text-center text-xs">
              <div>
                <p>Orang Tua / Wali</p>
                <p className="mt-14 font-bold underline">____________________</p>
              </div>
              <div>
                <p>Kepala Sekolah</p>
                <p className="mt-14 font-bold underline">Dr. Hendra Wijaya, M.Pd.</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ABSENSI */}
        {activeTab === 'absensi' && (
          <div className="space-y-4">
            <h3 className="text-center text-base font-bold uppercase tracking-wider">
              Rekapitulasi Kehadiran — Kelas {selectedClass}
            </h3>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-3 py-2 text-left">Nama Siswa</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Hadir</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Izin</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Sakit</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Alpa</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">% Hadir</th>
                </tr>
              </thead>
              <tbody>
                {attendanceSummary.map(row => (
                  <tr key={row.student.id}>
                    <td className="border border-slate-300 px-3 py-2 font-medium">{row.student.name}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center font-mono">{row.hadir}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center font-mono">{row.izin}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center font-mono">{row.sakit}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center font-mono">{row.alpa}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center font-mono font-bold">{row.pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: JADWAL */}
        {activeTab === 'jadwal' && (
          <div className="space-y-4">
            <h3 className="text-center text-base font-bold uppercase tracking-wider">
              Jadwal Pelajaran — Kelas {selectedClass}
            </h3>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-3 py-2 text-left">Hari</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Jam</th>
                  <th className="border border-slate-300 px-3 py-2 text-left">Mata Pelajaran</th>
                  <th className="border border-slate-300 px-3 py-2 text-left">Guru Pengampu</th>
                </tr>
              </thead>
              <tbody>
                {classSchedules.map(s => {
                  const t = teachers.find(tc => tc.id === s.teacherId);
                  return (
                    <tr key={s.id}>
                      <td className="border border-slate-300 px-3 py-2 font-medium">{s.day}</td>
                      <td className="border border-slate-300 px-2 py-2 text-center font-mono">Ke-{s.hour}</td>
                      <td className="border border-slate-300 px-3 py-2">{s.subject}</td>
                      <td className="border border-slate-300 px-3 py-2">{t?.name || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: KARTU SISWA (Layered blue/white + crisp QR matching reference) */}
        {activeTab === 'kartu_siswa' && student && (
          <div className="flex justify-center py-6">
            <div className="w-[420px] rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-white">
              <div className="bg-gradient-to-br from-[#0f2f5f] via-[#1a56b0] to-[#1e73e8] p-5 text-white flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-blue-100">Kartu Pelajar Digital</p>
                  <h3 className="text-lg font-bold tracking-tight">SMP NEGERI 1</h3>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-white/15 text-[10px] font-mono font-bold">
                  {activeAcademicYear.year}
                </span>
              </div>
              <div className="p-5 flex items-center gap-4 bg-gradient-to-b from-slate-50 to-white">
                <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs shrink-0">
                  <QrCodeSvg value={`SMPN1-SISWA:${student.nis}:${student.id}`} size={84} />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <Avatar name={student.name} size="sm" />
                    <p className="text-base font-bold text-slate-900 truncate">{student.name}</p>
                  </div>
                  <p className="text-xs font-mono text-slate-600">NIS: {student.nis}</p>
                  <p className="text-xs font-semibold text-primary-600">Kelas {student.class}</p>
                  <p className="text-[10px] text-slate-400">Terverifikasi lokal • SI Sekolah SMPN 1</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: KARTU GURU */}
        {activeTab === 'kartu_guru' && teacher && (
          <div className="flex justify-center py-6">
            <div className="w-[420px] rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-white">
              <div className="bg-gradient-to-br from-[#0f2242] via-[#1b3a6f] to-[#2563eb] p-5 text-white flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-amber-200">Kartu Identitas Pendidik</p>
                  <h3 className="text-lg font-bold tracking-tight">SMP NEGERI 1</h3>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-100 text-[10px] font-bold">
                  GURU
                </span>
              </div>
              <div className="p-5 flex items-center gap-4">
                <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs shrink-0">
                  <QrCodeSvg value={`SMPN1-GURU:${teacher.nip}:${teacher.id}`} size={84} />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-base font-bold text-slate-900 truncate">{teacher.name}</p>
                  <p className="text-xs font-mono text-slate-600">NIP: {teacher.nip}</p>
                  <p className="text-xs font-semibold text-primary-600">{teacher.subject}</p>
                  <p className="text-[11px] text-slate-500">
                    {teacher.homeroomClass ? `Wali Kelas ${teacher.homeroomClass}` : 'Guru Mata Pelajaran'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: SERTIFIKAT (Navy & Gold style inspired by reference image) */}
        {activeTab === 'sertifikat' && cert && (
          <div className="relative p-8 sm:p-12 border-4 border-[#0f2242] bg-[#fffdf8] text-center overflow-hidden">
            <div className="absolute inset-2 border-2 border-[#c8a24a] pointer-events-none" />
            <div className="absolute top-0 left-0 w-24 h-24 bg-[#0f2242] -translate-x-12 -translate-y-12 rotate-45" />
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-[#c8a24a] translate-x-12 translate-y-12 rotate-45" />
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#9e7c2e]">
              SMP Negeri 1 • Nomor {cert.certNumber}
            </p>
            <h2 className="text-3xl font-serif font-bold tracking-wide text-[#0f2242] mt-4">
              SERTIFIKAT
            </h2>
            <p className="text-xs uppercase tracking-[0.2em] text-[#c8a24a] font-bold mt-1">
              {cert.type}
            </p>
            <p className="text-xs text-slate-600 mt-6">Diberikan dengan bangga kepada:</p>
            <p className="text-3xl font-serif font-bold text-[#0f2242] mt-2 border-b-2 border-[#c8a24a] inline-block px-6 pb-1">
              {cert.recipientName}
            </p>
            <p className="text-xs text-slate-600 mt-5 max-w-md mx-auto leading-relaxed">
              Atas partisipasi dan pencapaian luar biasa dalam kegiatan <strong>{cert.eventName}</strong> pada tanggal {formatDateID(cert.date)}.
              {cert.description ? ` ${cert.description}` : ''}
            </p>
            <div className="mt-10 flex justify-between items-end max-w-md mx-auto text-xs">
              <div className="text-left">
                <p className="text-slate-500">Tanggal Terbit</p>
                <p className="font-semibold text-[#0f2242]">{formatDateID(cert.date)}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-500">Kepala Sekolah</p>
                <p className="mt-10 font-bold text-[#0f2242] underline">{cert.principalName}</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB: SPP */}
        {activeTab === 'spp' && (
          <div className="space-y-4">
            <h3 className="text-center text-base font-bold uppercase tracking-wider">
              Laporan Pembayaran SPP Sekolah
            </h3>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-3 py-2 text-left">No. Kuitansi</th>
                  <th className="border border-slate-300 px-3 py-2 text-left">Siswa</th>
                  <th className="border border-slate-300 px-2 py-2 text-left">Bulan</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Nominal</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {sppPayments.map(p => {
                  const st = students.find(s => s.id === p.studentId);
                  return (
                    <tr key={p.id}>
                      <td className="border border-slate-300 px-3 py-2 font-mono">{p.receiptNo}</td>
                      <td className="border border-slate-300 px-3 py-2">{st?.name || '-'}</td>
                      <td className="border border-slate-300 px-2 py-2">{p.month} {p.year}</td>
                      <td className="border border-slate-300 px-2 py-2 text-right font-mono">
                        Rp {p.amount.toLocaleString('id-ID')}
                      </td>
                      <td className="border border-slate-300 px-2 py-2 text-center font-semibold">{p.status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
