import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bot,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Printer,
  Radar,
  Star,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { btnPrimaryClass, btnSecondaryClass, cardClass } from '../components/UI';
import { useApp } from '../context/AppContext';
import {
  calculateFinalGrade,
  formatDateID,
  formatRelativeTime,
} from '../utils/helpers';
import { ModuleId } from '../types';

export default function ExecutiveDashboard() {
  const {
    students,
    teachers,
    schoolClasses,
    subjectItems,
    activeAcademicYear,
    grades,
    attendances,
    sppPayments,
    surveyResponses,
    ppdbApplications,
    letterRequests,
    studentTransfers,
    consultations,
    facilityLoans,
    remedialRecords,
    inventoryItems,
    achievements,
    activityLogs,
    suggestions,
    navigate,
    currentUser,
    language,
  } = useApp();
  const isEn = language === 'en';

  const metrics = useMemo(() => {
    // 1. Academic average
    const kkmMap = new Map<string, number>();
    subjectItems.forEach(s => kkmMap.set(s.name.toLowerCase(), s.kkm));

    const gradedStudents = students
      .map(st => {
        const gs = grades.filter(g => g.studentId === st.id);
        const avg = gs.length
          ? Math.round((gs.reduce((acc, g) => acc + calculateFinalGrade(g.uh, g.uts, g.uas), 0) / gs.length) * 10) / 10
          : 0;
        return { student: st, avg, count: gs.length };
      })
      .filter(x => x.count > 0);

    const overallGradeAvg = gradedStudents.length
      ? Math.round((gradedStudents.reduce((a, x) => a + x.avg, 0) / gradedStudents.length) * 10) / 10
      : 0;

    const topPerformers = [...gradedStudents].sort((a, b) => b.avg - a.avg).slice(0, 5);

    const belowKkmCount = grades.filter(g => {
      const score = calculateFinalGrade(g.uh, g.uts, g.uas);
      const kkm = kkmMap.get(g.subject.toLowerCase()) ?? 75;
      return score < kkm;
    }).length;

    // 2. Attendance overall & latest
    const latestAtt = attendances[attendances.length - 1];
    let latestHadir = 0;
    let latestTotal = 0;
    if (latestAtt) {
      Object.values(latestAtt.records).forEach(st => {
        latestTotal++;
        if (st === 'Hadir') latestHadir++;
      });
    }
    const latestAttPct = latestTotal ? Math.round((latestHadir / latestTotal) * 100) : 100;

    const lowAttendanceCount = students.filter(st => {
      let h = 0;
      let t = 0;
      attendances.forEach(a => {
        const status = a.records[st.id];
        if (!status) return;
        t++;
        if (status === 'Hadir') h++;
      });
      return t > 0 && (h / t) * 100 < 75;
    }).length;

    // 3. Per-class comparison
    const classStats = schoolClasses.map(cls => {
      const classStudents = students.filter(s => s.class === cls.name);
      const ids = new Set(classStudents.map(s => s.id));
      const classGrades = grades.filter(g => ids.has(g.studentId));
      const gradeAvg = classGrades.length
        ? Math.round((classGrades.reduce((a, g) => a + calculateFinalGrade(g.uh, g.uts, g.uas), 0) / classGrades.length) * 10) / 10
        : 0;

      let hadir = 0;
      let total = 0;
      attendances.forEach(a => {
        classStudents.forEach(st => {
          const r = a.records[st.id];
          if (!r) return;
          total++;
          if (r === 'Hadir') hadir++;
        });
      });
      const attPct = total ? Math.round((hadir / total) * 100) : 100;
      return {
        name: cls.name,
        studentCount: classStudents.length,
        capacity: cls.capacity,
        gradeAvg,
        attPct,
      };
    });

    // 4. SPP Finance
    const paidSPP = sppPayments.filter(p => p.status === 'Lunas');
    const unpaidSPP = sppPayments.filter(p => p.status === 'Belum Lunas');
    const paidTotal = paidSPP.reduce((a, p) => a + p.amount, 0);
    const unpaidTotal = unpaidSPP.reduce((a, p) => a + p.amount, 0);
    const sppPct = sppPayments.length ? Math.round((paidSPP.length / sppPayments.length) * 100) : 100;

    // 5. Inventory condition
    const invGoodPct = inventoryItems.length
      ? Math.round((inventoryItems.filter(i => i.status === 'Baik').length / inventoryItems.length) * 100)
      : 100;

    // 6. Survey satisfaction
    const surveyAvg = surveyResponses.length
      ? Math.round((surveyResponses.reduce((a, s) => a + s.rating, 0) / surveyResponses.length) * 10) / 10
      : 0;
    const surveyBreakdown = (['Pembelajaran', 'Fasilitas', 'Administrasi'] as const).map(cat => {
      const list = surveyResponses.filter(s => s.category === cat);
      const avg = list.length ? Math.round((list.reduce((a, r) => a + r.rating, 0) / list.length) * 10) / 10 : 0;
      return { category: cat, count: list.length, avg };
    });

    // 7. Composite Executive School Health Index (0–100)
    const surveyScore = surveyResponses.length ? (surveyAvg / 5) * 100 : 85;
    const healthIndex = Math.round(
      latestAttPct * 0.3 +
        overallGradeAvg * 0.3 +
        sppPct * 0.2 +
        invGoodPct * 0.1 +
        surveyScore * 0.1
    );

    // 8. Attention & Approval Queue
    const actionQueue: Array<{
      id: string;
      label: string;
      count: number;
      target: ModuleId;
      tone: 'warning' | 'danger' | 'info';
    }> = [
      {
        id: 'ppdb',
        label: isEn ? 'PPDB Admissions Pending' : 'Pendaftaran PPDB Menunggu',
        count: ppdbApplications.filter(p => p.status === 'Menunggu').length,
        target: 'ppdb' as ModuleId,
        tone: 'warning' as const,
      },
      {
        id: 'surat',
        label: isEn ? 'Letter Requests Pending' : 'Pengajuan Surat Menunggu',
        count: letterRequests.filter(l => l.status === 'Menunggu').length,
        target: 'surat' as ModuleId,
        tone: 'warning' as const,
      },
      {
        id: 'mutasi',
        label: isEn ? 'Student Transfers Pending' : 'Mutasi Siswa Menunggu',
        count: studentTransfers.filter(t => t.status === 'Menunggu').length,
        target: 'mutasi_siswa' as ModuleId,
        tone: 'info' as const,
      },
      {
        id: 'konsul',
        label: isEn ? 'Teacher Consultations' : 'Permintaan Konsultasi Guru',
        count: consultations.filter(c => c.status === 'Menunggu').length,
        target: 'konsultasi_guru' as ModuleId,
        tone: 'info' as const,
      },
      {
        id: 'pinjam',
        label: isEn ? 'Overdue Facility Loans' : 'Peminjaman Fasilitas Terlambat',
        count: facilityLoans.filter(l => l.status === 'Terlambat').length,
        target: 'pinjam_fasilitas' as ModuleId,
        tone: 'danger' as const,
      },
      {
        id: 'absensi',
        label: isEn ? 'Students Below 75% Attendance' : 'Siswa Kehadiran < 75%',
        count: lowAttendanceCount,
        target: 'monitor_absensi' as ModuleId,
        tone: 'danger' as const,
      },
      {
        id: 'remedial',
        label: isEn ? 'Active Remedial Schedules' : 'Jadwal Remedial Belum Selesai',
        count: remedialRecords.filter(r => r.status === 'Belum Selesai').length,
        target: 'remedial' as ModuleId,
        tone: 'warning' as const,
      },
      {
        id: 'saran',
        label: isEn ? 'Unread Suggestion Box Items' : 'Saran Belum Diproses',
        count: suggestions.filter(s => s.status === 'Menunggu').length,
        target: 'saran' as ModuleId,
        tone: 'info' as const,
      },
    ].filter(item => item.count > 0);

    return {
      overallGradeAvg,
      topPerformers,
      belowKkmCount,
      latestAttPct,
      latestAttDate: latestAtt?.date,
      classStats,
      paidSPP,
      unpaidSPP,
      paidTotal,
      unpaidTotal,
      sppPct,
      invGoodPct,
      surveyAvg,
      surveyBreakdown,
      healthIndex,
      actionQueue,
      totalPending: actionQueue.reduce((a, i) => a + i.count, 0),
    };
  }, [
    students,
    schoolClasses,
    subjectItems,
    grades,
    attendances,
    sppPayments,
    inventoryItems,
    surveyResponses,
    ppdbApplications,
    letterRequests,
    studentTransfers,
    consultations,
    facilityLoans,
    remedialRecords,
    suggestions,
    isEn,
  ]);

  const gradeBadge =
    metrics.healthIndex >= 85
      ? { label: isEn ? 'Excellent' : 'Sangat Baik', color: 'text-emerald-200 bg-emerald-500/25 border-emerald-300/40' }
      : metrics.healthIndex >= 72
      ? { label: isEn ? 'Good' : 'Baik', color: 'text-sky-100 bg-sky-500/25 border-sky-300/40' }
      : { label: isEn ? 'Needs Attention' : 'Perlu Perhatian', color: 'text-amber-100 bg-amber-500/25 border-amber-300/40' };

  return (
    <ModuleWrapper>
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-600 dark:text-primary-400 mb-1">
            <Briefcase size={14} />
            <span>{isEn ? 'Principal Executive Overview' : 'Ringkasan Khusus Kepala Sekolah'}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Executive Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isEn
              ? 'Unified strategic view of academics, attendance, finance, approvals, and community satisfaction.'
              : 'Pantau seluruh performa akademik, kehadiran, keuangan SPP, antrean persetujuan, dan kepuasan sekolah dalam satu layar.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('ai_assistant')}
            className={btnSecondaryClass}
          >
            <Bot size={15} />
            AI Assistant
          </button>
          <button
            type="button"
            onClick={() => navigate('command_center')}
            className={btnSecondaryClass}
          >
            <Radar size={15} />
            Command Center
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className={btnPrimaryClass}
          >
            <Printer size={15} />
            {isEn ? 'Print Summary' : 'Cetak Ringkasan'}
          </button>
        </div>
      </div>

      {/* Executive Performance Banner */}
      <div className="print-area space-y-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f2242] via-[#1b3a6f] to-primary-600 text-white p-6 sm:p-8 shadow-lg">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full border-[28px] border-white/10 pointer-events-none" />
          <div className="absolute right-20 -bottom-16 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-white/15 border border-white/20">
                  {activeAcademicYear.year} · {activeAcademicYear.semester}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${gradeBadge.color}`}>
                  {gradeBadge.label}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {isEn
                  ? `Welcome, ${currentUser?.name || 'Principal'}`
                  : `Selamat Datang, ${currentUser?.name || 'Kepala Sekolah'}`}
              </h2>
              <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
                {isEn
                  ? `SMP Negeri 1 is operating across ${schoolClasses.length} classes with ${students.length} students, ${teachers.length} teachers, and ${metrics.totalPending} pending items requiring attention.`
                  : `SMP Negeri 1 menjalankan ${schoolClasses.length} rombongan belajar dengan ${students.length} siswa aktif, ${teachers.length} guru, dan ${metrics.totalPending} item menunggu tindak lanjut.`}
              </p>
            </div>

            <div className="flex items-center gap-5 bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-5 shrink-0">
              <div className="text-center">
                <p className="text-[11px] uppercase tracking-wider text-blue-100 font-semibold">
                  {isEn ? 'Health Index' : 'Indeks Kinerja'}
                </p>
                <p className="text-4xl font-bold font-mono tabular-nums mt-1">
                  {metrics.healthIndex}
                  <span className="text-base font-normal text-blue-200">/100</span>
                </p>
              </div>
              <div className="h-12 w-px bg-white/20" />
              <div className="space-y-1 text-xs text-blue-100">
                <p className="flex justify-between gap-4">
                  <span>{isEn ? 'Attendance' : 'Kehadiran'}</span>
                  <strong className="font-mono text-white">{metrics.latestAttPct}%</strong>
                </p>
                <p className="flex justify-between gap-4">
                  <span>{isEn ? 'Academics' : 'Akademik'}</span>
                  <strong className="font-mono text-white">{metrics.overallGradeAvg}</strong>
                </p>
                <p className="flex justify-between gap-4">
                  <span>SPP</span>
                  <strong className="font-mono text-white">{metrics.sppPct}%</strong>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Executive KPI Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {[
            { label: isEn ? 'Active Students' : 'Siswa Aktif', value: `${students.length}`, sub: `${schoolClasses.length} kelas`, icon: Users, color: 'text-primary-600 bg-primary-50 dark:bg-primary-500/15 dark:text-primary-400' },
            { label: isEn ? 'Teachers' : 'Guru Aktif', value: `${teachers.length}`, sub: `${teachers.filter(t => t.homeroomClass).length} wali kelas`, icon: UserCheck, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 dark:text-indigo-400' },
            { label: isEn ? 'Attendance' : 'Kehadiran', value: `${metrics.latestAttPct}%`, sub: metrics.latestAttDate ? formatDateID(metrics.latestAttDate) : '-', icon: ClipboardCheck, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-400' },
            { label: isEn ? 'Grade Avg' : 'Rerata Nilai', value: `${metrics.overallGradeAvg}`, sub: `${metrics.belowKkmCount} < KKM`, icon: GraduationCap, color: 'text-sky-600 bg-sky-50 dark:bg-sky-500/15 dark:text-sky-400' },
            { label: isEn ? 'SPP Collected' : 'SPP Lunas', value: `${metrics.sppPct}%`, sub: `Rp ${(metrics.paidTotal / 1000000).toFixed(1)} jt`, icon: Wallet, color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-400' },
            { label: isEn ? 'Satisfaction' : 'Kepuasan', value: `${metrics.surveyAvg}`, sub: `${surveyResponses.length} respon`, icon: Star, color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-400' },
          ].map(kpi => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className={`${cardClass} p-4`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${kpi.color}`}>
                  <Icon size={18} />
                </div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{kpi.label}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {kpi.value}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">{kpi.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Analytics Row */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Class Performance Comparison */}
          <div className={`${cardClass} lg:col-span-7 p-6`}>
            <div className="flex items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <TrendingUp size={16} className="text-primary-500" />
                  {isEn ? 'Class Performance Comparison' : 'Perbandingan Performa per Kelas'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn ? 'Average grades vs attendance rate across classes' : 'Rata-rata nilai rapor dan persentase kehadiran tiap rombel'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('analitik_siswa')}
                className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline no-print cursor-pointer"
              >
                {isEn ? 'Details' : 'Analitik Lengkap'}
              </button>
            </div>

            <div className="space-y-4">
              {metrics.classStats.map(cls => (
                <div key={cls.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      Kelas {cls.name}{' '}
                      <span className="font-normal text-slate-400">
                        ({cls.studentCount}/{cls.capacity} siswa)
                      </span>
                    </span>
                    <div className="flex items-center gap-3 font-mono tabular-nums text-[11px]">
                      <span className="text-primary-600 dark:text-primary-400 font-semibold">
                        Nilai: {cls.gradeAvg}
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        Hadir: {cls.attPct}%
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary-500 transition-all duration-500"
                        style={{ width: `${Math.min(100, cls.gradeAvg)}%` }}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${Math.min(100, cls.attPct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Queue & Approvals */}
          <div className={`${cardClass} lg:col-span-5 p-6 flex flex-col`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <AlertTriangle size={16} className="text-amber-500" />
                  {isEn ? 'Pending Decisions & Alerts' : 'Antrean Persetujuan & Perhatian'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {metrics.totalPending} {isEn ? 'items need review' : 'item memerlukan tindak lanjut'}
                </p>
              </div>
            </div>

            {metrics.actionQueue.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {isEn ? 'All caught up!' : 'Semua terkendali!'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {isEn ? 'No pending approvals or overdue alerts.' : 'Tidak ada antrean persetujuan atau peringatan mendesak.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {metrics.actionQueue.map(item => {
                  const badgeTone =
                    item.tone === 'danger'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                      : item.tone === 'warning'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                      : 'bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.target)}
                      className="w-full p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {item.label}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold tabular-nums ${badgeTone}`}>
                          {item.count}
                        </span>
                        <ArrowRight size={13} className="text-slate-400 no-print" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom 3-Column Executive Insights */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* SPP Financial Summary + Survey */}
          <div className={`${cardClass} p-6 space-y-5`}>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-3">
                <Wallet size={16} className="text-emerald-500" />
                {isEn ? 'Tuition (SPP) Snapshot' : 'Ringkasan Keuangan SPP'}
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Terkumpul ({metrics.paidSPP.length} lunas)</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    Rp {metrics.paidTotal.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Belum Lunas ({metrics.unpaidSPP.length})</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                    Rp {metrics.unpaidTotal.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-2">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${metrics.sppPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-3">
                <Star size={16} className="text-amber-400" />
                {isEn ? 'Community Satisfaction' : 'Kepuasan per Kategori'}
              </h3>
              <div className="space-y-2.5">
                {metrics.surveyBreakdown.map(sb => (
                  <div key={sb.category} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-300">{sb.category}</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                        {sb.avg.toFixed(1)}/5 ({sb.count})
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${(sb.avg / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Performers & Achievements */}
          <div className={`${cardClass} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Award size={16} className="text-primary-500" />
                {isEn ? 'Top Performing Students' : 'Siswa Berprestasi Terbaik'}
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                {achievements.length} prestasi
              </span>
            </div>
            <div className="space-y-2.5">
              {metrics.topPerformers.map((p, idx) => (
                <div
                  key={p.student.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-primary-500 text-white text-[11px] font-mono font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {p.student.name}
                      </p>
                      <p className="text-[11px] text-slate-500">Kelas {p.student.class}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 shrink-0">
                    {p.avg}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Executive Activity Stream */}
          <div className={`${cardClass} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isEn ? 'Recent School Activity' : 'Aktivitas Sistem Terbaru'}
              </h3>
              <button
                type="button"
                onClick={() => navigate('aktivitas')}
                className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline no-print cursor-pointer"
              >
                {isEn ? 'View all' : 'Semua'}
              </button>
            </div>
            <div className="space-y-3">
              {activityLogs.slice(0, 6).map(log => (
                <div key={log.id} className="flex items-start gap-2.5 text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-700 dark:text-slate-200 leading-snug">
                      <strong className="text-slate-900 dark:text-slate-100">{log.userName}</strong>{' '}
                      {log.description}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                      {log.module} · {formatRelativeTime(log.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
