import { useMemo, useRef, useEffect, useState, ReactNode } from 'react';
import {
  Users,
  UserCheck,
  Building2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Calendar,
  Clock,
  Star,
  LayoutGrid,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  RotateCcw,
  Activity,
  BookOpen,
  FileText,
  Pin,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { NAV_ITEMS } from '../config/navigation';
import {
  calculateFinalGrade,
  formatDateID,
  formatRelativeTime,
  ROLE_LABELS,
  TIME_SLOTS,
  todayISO,
} from '../utils/helpers';
import { cardClass, btnSecondaryClass } from '../components/UI';
import { DashboardWidgetId } from '../types';

function useAnimatedNumber(target: number, duration = 650): number {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    let rafId = 0;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);
  return display;
}

function AnimatedStat({ value }: { value: number }) {
  const animated = useAnimatedNumber(value);
  return <>{animated}</>;
}

function getGreeting(hour: number): string {
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

const WIDGET_META: Record<DashboardWidgetId, { title: string; desc: string }> = {
  kpi: {
    title: 'Statistik Real-Time',
    desc: 'Ringkasan siswa aktif, guru, kelas, dan kehadiran hari ini.',
  },
  favorites: {
    title: 'Pintasan Favorit',
    desc: 'Akses cepat menu yang sudah Anda tandai bintang.',
  },
  grades_attendance: {
    title: 'Grafik Nilai & Kehadiran',
    desc: 'Rerata nilai mata pelajaran dan proporsi kehadiran.',
  },
  schedule: {
    title: 'Jadwal Hari Ini',
    desc: 'Ringkasan jam pelajaran untuk hari berjalan.',
  },
  news: {
    title: 'Berita Terkini',
    desc: 'Pengumuman dan berita terbaru sekolah.',
  },
  activity: {
    title: 'Aktivitas Terbaru',
    desc: 'Log perubahan dan aktivitas pengguna terkini.',
  },
};

const ACCENT_CHART_COLORS: Record<string, string> = {
  blue: '#1a73e8',
  indigo: '#4f46e5',
  emerald: '#059669',
  teal: '#0d9488',
  rose: '#e11d48',
  amber: '#d97706',
};

export default function Dashboard() {
  const {
    currentUser,
    students,
    teachers,
    schoolClasses,
    subjectItems,
    activeAcademicYear,
    news,
    books,
    attendances,
    grades,
    schedules,
    activityLogs,
    loans,
    exams,
    announcementBoard,
    bookmarks,
    allowedModules,
    navigate,
    theme,
    appearance,
    dashboardLayout,
    updateDashboardLayout,
    resetDashboardLayout,
  } = useApp();
  const { showToast } = useToast();
  const [customizeOpen, setCustomizeOpen] = useState(false);

  // Real-time clock & greeting widget (Feature 47 & 51)
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const greetingText = getGreeting(now.getHours());
  const fullDateID = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const digitalClock = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  // Today's activity summary (Feature 51)
  const todayIso = todayISO();
  const todayActivitiesCount = useMemo(
    () => activityLogs.filter(log => log.timestamp.startsWith(todayIso)).length,
    [activityLogs, todayIso]
  );
  const upcomingExamsCount = useMemo(
    () => exams.filter(e => e.date >= todayIso).length,
    [exams, todayIso]
  );

  // Today's attendance breakdown (Feature 31)
  const todayStats = useMemo(() => {
    const record =
      attendances.find(a => a.date === todayIso) ||
      attendances[attendances.length - 1];
    let hadir = 0;
    let izin = 0;
    let sakit = 0;
    let alpa = 0;
    if (record) {
      Object.values(record.records).forEach(st => {
        if (st === 'Hadir') hadir++;
        else if (st === 'Izin') izin++;
        else if (st === 'Sakit') sakit++;
        else if (st === 'Alpa') alpa++;
      });
    }
    return {
      date: record?.date || todayIso,
      isExactToday: record?.date === todayIso,
      hadir,
      izin,
      sakit,
      alpa,
      total: hadir + izin + sakit + alpa,
    };
  }, [attendances, todayIso]);

  // Overall attendance across all days
  const attendanceStats = useMemo(() => {
    let hadir = 0;
    let izin = 0;
    let sakit = 0;
    let alpa = 0;
    attendances.forEach(day => {
      Object.values(day.records).forEach(st => {
        if (st === 'Hadir') hadir++;
        else if (st === 'Izin') izin++;
        else if (st === 'Sakit') sakit++;
        else if (st === 'Alpa') alpa++;
      });
    });
    const total = hadir + izin + sakit + alpa;
    const pct = total > 0 ? Math.round((hadir / total) * 100) : 100;
    return { hadir, izin, sakit, alpa, total, pct };
  }, [attendances]);

  // Average grade per subject using dynamic subjectItems
  const subjectAverages = useMemo(() => {
    return subjectItems.map(item => {
      const relevant = grades.filter(g => g.subject === item.name);
      if (relevant.length === 0) return { subject: item.name, avg: 0, kkm: item.kkm };
      const sum = relevant.reduce((acc, g) => acc + calculateFinalGrade(g.uh, g.uts, g.uas), 0);
      return { subject: item.name, avg: Math.round(sum / relevant.length), kkm: item.kkm };
    });
  }, [grades, subjectItems]);

  const overallGradeAvg = useMemo(() => {
    const valid = subjectAverages.filter(s => s.avg > 0);
    if (valid.length === 0) return 0;
    return (valid.reduce((acc, s) => acc + s.avg, 0) / valid.length).toFixed(1);
  }, [subjectAverages]);

  const isGradesVisible = !dashboardLayout.hidden.includes('grades_attendance');
  const chartAccent = ACCENT_CHART_COLORS[appearance.accentColor] || '#1a73e8';

  // Draw crisp responsive Canvas bar chart for grade summary
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!isGradesVisible) return;
    const canvas = canvasRef.current;
    if (!canvas || subjectAverages.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 560;
    const height = 240;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const isDark = theme === 'dark';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const valueColor = isDark ? '#f1f5f9' : '#0f172a';
    const gridColor = isDark ? '#1e293b' : '#e2e8f0';

    const padLeft = 36;
    const padRight = 16;
    const padTop = 24;
    const padBottom = 42;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;

    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    [0, 25, 50, 75, 100].forEach(val => {
      const y = padTop + chartH - (val / 100) * chartH;
      ctx.strokeStyle = val === 75 ? '#d97706' : gridColor;
      ctx.lineWidth = val === 75 ? 1.2 : 1;
      ctx.setLineDash(val === 75 ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = val === 75 ? '#d97706' : textColor;
      ctx.fillText(String(val), padLeft - 8, y);
    });

    const slotW = chartW / subjectAverages.length;
    const barW = Math.min(34, slotW * 0.56);

    subjectAverages.forEach((item, idx) => {
      const x = padLeft + idx * slotW + (slotW - barW) / 2;
      const barH = (item.avg / 100) * chartH;
      const y = padTop + chartH - barH;

      ctx.fillStyle = item.avg >= item.kkm ? chartAccent : '#dc2626';
      ctx.beginPath();
      const r = 4;
      ctx.moveTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, padTop + chartH);
      ctx.lineTo(x, padTop + chartH);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = valueColor;
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(String(item.avg), x + barW / 2, y - 5);

      ctx.fillStyle = textColor;
      ctx.font = '10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const shortName = item.subject
        .replace('Bahasa Indonesia', 'B. Indo')
        .replace('Bahasa Inggris', 'B. Ing')
        .replace('Matematika', 'MTK')
        .replace('Seni Budaya', 'Seni');
      ctx.fillText(shortName, x + barW / 2, padTop + chartH + 10);
    });
  }, [subjectAverages, theme, isGradesVisible, chartAccent]);

  // Today's schedule preview
  const todayDayMap = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const currentDay = todayDayMap[now.getDay()];
  const previewDay = currentDay === 'Minggu' ? 'Senin' : currentDay;
  const targetClass =
    currentUser?.role === 'siswa' || currentUser?.role === 'ortu'
      ? students.find(s => s.id === currentUser.linkedStudentId)?.class || schoolClasses[0]?.name || '7A'
      : schoolClasses[0]?.name || '7A';
  const todaySchedule = schedules
    .filter(s => s.className === targetClass && s.day === previewDay)
    .sort((a, b) => a.hour - b.hour)
    .slice(0, 5);

  const activeLoansCount = loans.filter(l => l.status === 'Dipinjam').length;
  const favoriteMenus = bookmarks.menuIds
    .filter(id => allowedModules.includes(id) && id !== 'dashboard')
    .map(id => NAV_ITEMS.find(n => n.id === id))
    .filter((item): item is NonNullable<typeof item> => !!item)
    .slice(0, 5);

  // Layout customization helpers (Feature 52)
  const moveWidget = (index: number, delta: -1 | 1) => {
    const nextOrder = [...dashboardLayout.order];
    const target = index + delta;
    if (target < 0 || target >= nextOrder.length) return;
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    updateDashboardLayout({ ...dashboardLayout, order: nextOrder });
  };

  const toggleWidget = (id: DashboardWidgetId) => {
    const isHidden = dashboardLayout.hidden.includes(id);
    const nextHidden = isHidden
      ? dashboardLayout.hidden.filter(w => w !== id)
      : [...dashboardLayout.hidden, id];
    updateDashboardLayout({ ...dashboardLayout, hidden: nextHidden });
  };

  const handleResetLayout = () => {
    resetDashboardLayout();
    showToast('Tata letak dashboard dikembalikan ke default.', 'info');
  };

  const summaryCards = [
    {
      label: 'Siswa Aktif',
      value: students.length,
      sub: `${schoolClasses.length} rombel terdaftar`,
      icon: Users,
      module: 'siswa' as const,
      color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15',
    },
    {
      label: 'Guru & Tendik',
      value: teachers.length,
      sub: 'Tenaga pendidik aktif',
      icon: UserCheck,
      module: 'guru' as const,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15',
    },
    {
      label: 'Total Kelas',
      value: schoolClasses.length,
      sub: `${subjectItems.length} mata pelajaran`,
      icon: Building2,
      module: 'kelas' as const,
      color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15',
    },
    {
      label: 'Hadir Hari Ini',
      value: todayStats.hadir,
      sub: todayStats.isExactToday ? 'Rekap hari ini' : `Data ${formatDateID(todayStats.date)}`,
      icon: CheckCircle2,
      module: 'absensi' as const,
      color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-500/15',
    },
    {
      label: 'Izin / Sakit / Alpa',
      value: todayStats.izin + todayStats.sakit + todayStats.alpa,
      sub: `I:${todayStats.izin} · S:${todayStats.sakit} · A:${todayStats.alpa}`,
      icon: AlertCircle,
      module: 'absensi' as const,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15',
    },
  ];

  // Build ordered widget list, grouping adjacent lower cards ('schedule' | 'news' | 'activity')
  const visibleOrder = dashboardLayout.order.filter(id => !dashboardLayout.hidden.includes(id));

  const renderWidget = (id: DashboardWidgetId): ReactNode => {
    switch (id) {
      case 'kpi':
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {summaryCards.map(card => {
              const Icon = card.icon;
              const canJump = allowedModules.includes(card.module);
              return (
                <button
                  key={card.label}
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && navigate(card.module)}
                  className={`${cardClass} interactive-card p-5 text-left ${
                    canJump
                      ? 'hover:border-primary-200 dark:hover:border-primary-700 cursor-pointer'
                      : 'cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.color}`}>
                      <Icon size={18} />
                    </div>
                    {canJump && <ArrowRight size={14} className="text-slate-300 dark:text-slate-600" />}
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                    <AnimatedStat value={card.value} />
                  </div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                    {card.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {card.sub}
                  </div>
                </button>
              );
            })}
          </div>
        );

      case 'favorites':
        if (favoriteMenus.length === 0) return null;
        return (
          <div className={`${cardClass} px-5 py-3.5 flex flex-wrap items-center gap-2.5`}>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              <Star size={14} className="text-amber-500" fill="currentColor" />
              Pintasan Favorit:
            </div>
            {favoriteMenus.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-500/15 hover:text-primary-600 dark:hover:text-primary-400 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <Icon size={13} />
                  {item.shortLabel}
                </button>
              );
            })}
            {allowedModules.includes('favorit') && (
              <button
                type="button"
                onClick={() => navigate('favorit')}
                className="ml-auto text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
              >
                Kelola Favorit
              </button>
            )}
          </div>
        );

      case 'grades_attendance':
        return (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className={`${cardClass} lg:col-span-8 p-6`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Ringkasan Rerata Nilai per Mata Pelajaran
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Garis putus-putus menandakan referensi KKM 75 · Rerata keseluruhan:{' '}
                    <span className="font-mono font-semibold text-primary-600 dark:text-primary-400 tabular-nums">
                      {overallGradeAvg}
                    </span>
                  </p>
                </div>
                {allowedModules.includes('nilai') && (
                  <button
                    type="button"
                    onClick={() => navigate('nilai')}
                    className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer self-start"
                  >
                    Detail Rapor
                  </button>
                )}
              </div>
              <div className="w-full overflow-x-auto">
                <canvas ref={canvasRef} className="w-full min-w-[420px] h-[240px] block" />
              </div>
            </div>

            <div className={`${cardClass} lg:col-span-4 p-6 flex flex-col`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Statistik Kehadiran
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {attendances.length} hari tercatat
                </span>
              </div>

              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-4xl font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                  <AnimatedStat value={attendanceStats.pct} />%
                </span>
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Tingkat hadir
                </span>
              </div>

              {/* Segmented Horizontal Bar */}
              <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800 mb-5">
                {attendanceStats.total > 0 && (
                  <>
                    <div
                      className="bg-emerald-500 h-full"
                      style={{ width: `${(attendanceStats.hadir / attendanceStats.total) * 100}%` }}
                    />
                    <div
                      className="bg-blue-500 h-full"
                      style={{ width: `${(attendanceStats.izin / attendanceStats.total) * 100}%` }}
                    />
                    <div
                      className="bg-amber-500 h-full"
                      style={{ width: `${(attendanceStats.sakit / attendanceStats.total) * 100}%` }}
                    />
                    <div
                      className="bg-red-500 h-full"
                      style={{ width: `${(attendanceStats.alpa / attendanceStats.total) * 100}%` }}
                    />
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 mt-auto">
                {[
                  { label: 'Hadir', value: attendanceStats.hadir, color: 'text-emerald-600 dark:text-emerald-400' },
                  { label: 'Izin', value: attendanceStats.izin, color: 'text-blue-600 dark:text-blue-400' },
                  { label: 'Sakit', value: attendanceStats.sakit, color: 'text-amber-600 dark:text-amber-400' },
                  { label: 'Alpa', value: attendanceStats.alpa, color: 'text-red-600 dark:text-red-400' },
                ].map(item => (
                  <div
                    key={item.label}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
                  >
                    <div className={`text-lg font-bold font-mono tabular-nums ${item.color}`}>
                      <AnimatedStat value={item.value} />
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'schedule':
        return (
          <div className={`${cardClass} p-6 h-full`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Jadwal {previewDay} · Kelas {targetClass}
              </h3>
              {allowedModules.includes('jadwal') && (
                <button
                  type="button"
                  onClick={() => navigate('jadwal')}
                  className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                >
                  Lihat Semua
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 pr-2 font-semibold">Waktu</th>
                    <th className="py-2 px-2 font-semibold">Mata Pelajaran</th>
                    <th className="py-2 pl-2 font-semibold">Guru</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {todaySchedule.map(slot => {
                    const teacher = teachers.find(t => t.id === slot.teacherId);
                    return (
                      <tr key={slot.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-2.5 pr-2 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {TIME_SLOTS[slot.hour - 1] || `Jam ${slot.hour}`}
                        </td>
                        <td className="py-2.5 px-2 font-semibold text-slate-800 dark:text-slate-100">
                          {slot.subject}
                        </td>
                        <td className="py-2.5 pl-2 text-slate-600 dark:text-slate-400 truncate max-w-[140px]">
                          {teacher?.name || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'news':
        return (
          <div className={`${cardClass} p-6 h-full`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Berita Terkini</h3>
              {allowedModules.includes('pengumuman') && (
                <button
                  type="button"
                  onClick={() => navigate('pengumuman')}
                  className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                >
                  Semua
                </button>
              )}
            </div>
            <div className="space-y-4">
              {news.slice(0, 4).map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    allowedModules.includes('pengumuman') &&
                    navigate('pengumuman', { selectedId: item.id })
                  }
                  className="w-full text-left flex items-start gap-3 group cursor-pointer"
                >
                  <div
                    className="w-10 h-10 rounded-lg shrink-0 flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: item.accentColor || '#1a73e8' }}
                  >
                    {item.category.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 line-clamp-2 transition-colors">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.category} · {formatDateID(item.date)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 'activity':
        return (
          <div className={`${cardClass} p-6 h-full`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Aktivitas Terbaru</h3>
              {allowedModules.includes('aktivitas') && (
                <button
                  type="button"
                  onClick={() => navigate('aktivitas')}
                  className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                >
                  Riwayat
                </button>
              )}
            </div>
            <div className="space-y-3.5">
              {activityLogs.slice(0, 5).map(log => (
                <div
                  key={log.id}
                  className="flex items-start gap-2.5 text-xs border-b border-slate-100 dark:border-slate-800 pb-3 last:border-b-0 last:pb-0"
                >
                  <Clock size={14} className="text-slate-400 shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-700 dark:text-slate-200 leading-snug">
                      <span className="font-semibold">{log.userName}</span> — {log.description}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 tabular-nums">
                      {log.action} · {log.module} · {formatRelativeTime(log.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  // Group consecutive lower-tier cards into a balanced 3-column / 12-col grid
  const groupedBlocks: Array<{ type: 'single'; id: DashboardWidgetId } | { type: 'row'; ids: DashboardWidgetId[] }> = [];
  const lowerSet = new Set<DashboardWidgetId>(['schedule', 'news', 'activity']);
  for (const id of visibleOrder) {
    if (lowerSet.has(id)) {
      const prev = groupedBlocks[groupedBlocks.length - 1];
      if (prev && prev.type === 'row') {
        prev.ids.push(id);
      } else {
        groupedBlocks.push({ type: 'row', ids: [id] });
      }
    } else {
      groupedBlocks.push({ type: 'single', id });
    }
  }

  return (
    <ModuleWrapper hideHelp>
      {/* Smart Welcome Banner (Feature 51) */}
      <div className="relative rounded-2xl overflow-hidden bg-accent-gradient text-white p-6 sm:p-8 shadow-sm">
        {/* Crisp geometric SVG education ornament */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          className="hidden sm:block absolute right-0 top-0 h-full w-auto opacity-20 pointer-events-none select-none"
          fill="none"
        >
          <circle cx="295" cy="55" r="78" stroke="white" strokeWidth="1.5" />
          <circle cx="295" cy="55" r="46" stroke="white" strokeWidth="1.2" strokeDasharray="5 5" />
          <rect
            x="170"
            y="108"
            width="92"
            height="92"
            rx="16"
            transform="rotate(-14 170 108)"
            stroke="white"
            strokeWidth="1.5"
          />
          <polygon points="118,164 152,102 186,164" stroke="white" strokeWidth="1.5" fill="white" fillOpacity="0.14" />
          <circle cx="242" cy="148" r="10" fill="white" fillOpacity="0.4" />
          <circle cx="145" cy="58" r="6" fill="white" fillOpacity="0.35" />
          <line x1="90" y1="30" x2="220" y2="30" stroke="white" strokeWidth="1" strokeDasharray="3 6" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-white/85 mb-1.5">
              {ROLE_LABELS[currentUser?.role || 'admin']} · Tahun Ajaran {activeAcademicYear.year} ({activeAcademicYear.semester})
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              {greetingText}, {currentUser?.name.split(',')[0]}
            </h1>
            <p className="text-sm text-white/85 mt-2 leading-relaxed max-w-xl">
              {fullDateID} · Ringkasan aktivitas hari ini tersaji dalam satu tampilan terpadu untuk memantau progres akademik dan layanan sekolah.
            </p>

            {/* Today's Activity Summary chips */}
            <div className="mt-4 flex flex-wrap gap-2.5 text-xs">
              <div className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 rounded-lg px-3 py-1.5">
                <Activity size={13} />
                <span className="font-mono font-semibold tabular-nums">{todayActivitiesCount}</span>
                <span className="text-white/85">aktivitas hari ini</span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 rounded-lg px-3 py-1.5">
                <BookOpen size={13} />
                <span className="font-mono font-semibold tabular-nums">{activeLoansCount}</span>
                <span className="text-white/85">buku dipinjam ({books.length} koleksi)</span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 rounded-lg px-3 py-1.5">
                <FileText size={13} />
                <span className="font-mono font-semibold tabular-nums">{upcomingExamsCount}</span>
                <span className="text-white/85">ujian mendatang</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {allowedModules.includes('kalender') && (
                <button
                  type="button"
                  onClick={() => navigate('kalender')}
                  className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Calendar size={14} /> Lihat Agenda
                </button>
              )}
              {allowedModules.includes('nilai') && (
                <button
                  type="button"
                  onClick={() => navigate('nilai')}
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-900 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                >
                  {currentUser?.role === 'siswa' ? 'Lihat Nilai Saya' : 'Input Nilai Baru'}
                  <ArrowRight size={14} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setCustomizeOpen(o => !o)}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                <LayoutGrid size={14} /> Atur Layout
              </button>
            </div>
          </div>

          {/* Local Time & Date Widget */}
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-5 py-4 lg:min-w-[220px] shrink-0">
            <div className="text-[11px] font-medium text-white/80 mb-1">Waktu Lokal Perangkat</div>
            <div className="font-mono text-3xl font-bold tracking-tight tabular-nums leading-none">
              {digitalClock}
            </div>
            <div className="text-xs text-white/85 mt-2">{fullDateID}</div>
          </div>
        </div>
      </div>

      {/* Pinned Priority Announcement Strip (Feature 70 connected to Dashboard) */}
      {(() => {
        const pinned = announcementBoard.filter(a => a.isPriority);
        if (pinned.length === 0) return null;
        const top = pinned[0];
        const diffDays = top.deadlineDate
          ? Math.round((new Date(`${top.deadlineDate}T00:00:00`).getTime() - new Date(`${todayIso}T00:00:00`).getTime()) / 86400000)
          : null;
        return (
          <div className={`${cardClass} px-5 py-4 border-l-4 border-l-primary-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0 mt-0.5">
                <Pin size={16} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                    Pengumuman Prioritas
                  </span>
                  {diffDays !== null && (
                    <span className="font-mono text-amber-600 dark:text-amber-400 tabular-nums">
                      · {diffDays > 0 ? `${diffDays} hari lagi` : diffDays === 0 ? 'Hari ini' : `Lewat ${Math.abs(diffDays)} hari`}
                    </span>
                  )}
                  {pinned.length > 1 && (
                    <span className="text-slate-400">· +{pinned.length - 1} lainnya</span>
                  )}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                  {top.title}
                </div>
              </div>
            </div>
            {allowedModules.includes('papan_pengumuman') && (
              <button
                type="button"
                onClick={() => navigate('papan_pengumuman')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline shrink-0 cursor-pointer self-start sm:self-center"
              >
                Buka Papan Pengumuman <ArrowRight size={13} />
              </button>
            )}
          </div>
        );
      })()}

      {/* Customizable Dashboard Panel (Feature 52) */}
      <AnimatePresence>
        {customizeOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className={`${cardClass} p-5`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Kustomisasi Tata Letak Dashboard
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Atur urutan atau sembunyikan widget sesuai kebutuhan Anda. Tersimpan otomatis di peramban.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={handleResetLayout} className={btnSecondaryClass}>
                    <RotateCcw size={14} /> Reset Layout
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomizeOpen(false)}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-primary-500 hover:bg-primary-600 text-white cursor-pointer"
                  >
                    Selesai
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {dashboardLayout.order.map((id, idx) => {
                  const meta = WIDGET_META[id];
                  const isHidden = dashboardLayout.hidden.includes(id);
                  return (
                    <div
                      key={id}
                      className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-colors ${
                        isHidden
                          ? 'bg-slate-50 dark:bg-slate-800/40 border-dashed border-slate-300 dark:border-slate-700 opacity-70'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {meta.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {meta.desc}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveWidget(idx, -1)}
                          title="Geser ke atas"
                          aria-label={`Geser ${meta.title} ke atas`}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ChevronUp size={14} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === dashboardLayout.order.length - 1}
                          onClick={() => moveWidget(idx, 1)}
                          title="Geser ke bawah"
                          aria-label={`Geser ${meta.title} ke bawah`}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ChevronDown size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWidget(id)}
                          title={isHidden ? 'Tampilkan widget' : 'Sembunyikan widget'}
                          aria-label={isHidden ? `Tampilkan ${meta.title}` : `Sembunyikan ${meta.title}`}
                          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                            isHidden
                              ? 'text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                              : 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-500/15'
                          }`}
                        >
                          {isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rendered Dashboard Widgets in user order */}
      {groupedBlocks.length === 0 ? (
        <div className={`${cardClass} p-10 text-center`}>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Semua widget sedang disembunyikan. Aktifkan kembali melalui panel Atur Layout.
          </p>
          <button type="button" onClick={handleResetLayout} className={btnSecondaryClass}>
            <RotateCcw size={14} /> Reset Layout Default
          </button>
        </div>
      ) : (
        groupedBlocks.map((block, bIdx) => {
          if (block.type === 'single') {
            const node = renderWidget(block.id);
            if (!node) return null;
            return <div key={block.id}>{node}</div>;
          }
          const colsClass =
            block.ids.length === 1
              ? 'grid-cols-1'
              : block.ids.length === 2
              ? 'grid-cols-1 lg:grid-cols-2'
              : 'grid-cols-1 lg:grid-cols-12';
          return (
            <div key={`row-${bIdx}`} className={`grid ${colsClass} gap-6`}>
              {block.ids.map(id => {
                const span =
                  block.ids.length === 3
                    ? id === 'schedule'
                      ? 'lg:col-span-5'
                      : id === 'news'
                      ? 'lg:col-span-3'
                      : 'lg:col-span-4'
                    : '';
                return (
                  <div key={id} className={span}>
                    {renderWidget(id)}
                  </div>
                );
              })}
            </div>
          );
        })
      )}
    </ModuleWrapper>
  );
}
