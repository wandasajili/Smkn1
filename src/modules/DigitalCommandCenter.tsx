import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bell,
  Bot,
  Briefcase,
  CheckCheck,
  Database,
  Radar,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { btnSecondaryClass, cardClass, inputClass } from '../components/UI';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { NAV_ITEMS } from '../config/navigation';
import { getGroupLabel, getNavLabel } from '../utils/i18n';
import { formatDateTimeID, formatRelativeTime } from '../utils/helpers';
import { ModuleId } from '../types';

type FilterTab = 'ALL' | 'ATTENTION' | 'Utama' | 'Administrasi' | 'Akademik' | 'Layanan' | 'Sistem';

export default function DigitalCommandCenter() {
  const {
    allowedModules,
    navigate,
    bookmarks,
    toggleMenuBookmark,
    visibleNotifications,
    unreadNotifCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    students,
    teachers,
    schoolClasses,
    subjectItems,
    academicYears,
    extracurriculars,
    assignments,
    exams,
    achievements,
    violations,
    counselingRecords,
    ppdbApplications,
    letterRequests,
    facilities,
    sppPayments,
    suggestions,
    documents,
    schedules,
    attendances,
    grades,
    news,
    books,
    loans,
    calendarEvents,
    chatThreads,
    activityLogs,
    quizHistory,
    schoolEvents,
    guestBookEntries,
    inventoryItems,
    certificates,
    announcementBoard,
    promotionHistory,
    alumniRecords,
    studentTransfers,
    classrooms,
    facilityLoans,
    remedialRecords,
    bankQuestions,
    surveyResponses,
    progressNotes,
    consultations,
    users,
    lastBackupAt,
    language,
  } = useApp();
  const { showToast } = useToast();
  const isEn = language === 'en';

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<FilterTab>('ALL');
  const [onlyUnreadNotifs, setOnlyUnreadNotifs] = useState(false);

  // Live module telemetry map (counts + pending alert flags)
  const moduleStats = useMemo<Partial<Record<ModuleId, { count: string; alert?: number }>>>(() => {
    const ppdbWait = ppdbApplications.filter(p => p.status === 'Menunggu').length;
    const suratWait = letterRequests.filter(l => l.status === 'Menunggu').length;
    const mutasiWait = studentTransfers.filter(t => t.status === 'Menunggu').length;
    const konsulWait = consultations.filter(c => c.status === 'Menunggu').length;
    const saranWait = suggestions.filter(s => s.status === 'Menunggu').length;
    const sppUnpaid = sppPayments.filter(p => p.status === 'Belum Lunas').length;
    const pinjamLate = facilityLoans.filter(l => l.status === 'Terlambat').length;
    const remedialOpen = remedialRecords.filter(r => r.status === 'Belum Selesai').length;
    const activeLoans = loans.filter(l => l.status === 'Dipinjam').length;
    const invBroken = inventoryItems.filter(i => i.status !== 'Baik').length;

    return {
      dashboard: { count: 'Live' },
      executive_dashboard: { count: 'KPI' },
      command_center: { count: `${allowedModules.length} modul` },
      ai_assistant: { count: 'AI Lokal' },
      asisten: { count: 'Cepat' },
      favorit: { count: `${bookmarks.menuIds.length}` },
      papan_pengumuman: { count: `${announcementBoard.length}` },
      kelas: { count: `${schoolClasses.length}` },
      mapel: { count: `${subjectItems.length}` },
      tahun_ajaran: { count: `${academicYears.length}` },
      siswa: { count: `${students.length}` },
      guru: { count: `${teachers.length}` },
      inventaris: { count: `${inventoryItems.length}`, alert: invBroken },
      buku_tamu: { count: `${guestBookEntries.length}` },
      kenaikan_kelas: { count: `${promotionHistory.length} riw.` },
      alumni: { count: `${alumniRecords.length}` },
      mutasi_siswa: { count: `${studentTransfers.length}`, alert: mutasiWait },
      ruang_kelas: { count: `${classrooms.length}` },
      pinjam_fasilitas: { count: `${facilityLoans.length}`, alert: pinjamLate },
      jadwal: { count: `${schedules.length} slot` },
      absensi: { count: `${attendances.length} hari` },
      nilai: { count: `${grades.length}` },
      tugas: { count: `${assignments.length}` },
      ujian: { count: `${exams.length}` },
      prestasi: { count: `${achievements.length}` },
      kedisiplinan: { count: `${violations.length}` },
      bk: { count: `${counselingRecords.length}` },
      ekskul: { count: `${extracurriculars.length}` },
      kalender: { count: `${calendarEvents.length}` },
      kegiatan: { count: `${schoolEvents.length}` },
      remedial: { count: `${remedialRecords.length}`, alert: remedialOpen },
      bank_soal: { count: `${bankQuestions.length} soal` },
      perkembangan_siswa: { count: `${progressNotes.length}` },
      konsultasi_guru: { count: `${consultations.length}`, alert: konsulWait },
      pengumuman: { count: `${news.length}` },
      perpus: { count: `${books.length} buku`, alert: activeLoans },
      kuis: { count: `${quizHistory.length} skor` },
      pesan: { count: `${chatThreads.length} chat` },
      ppdb: { count: `${ppdbApplications.length}`, alert: ppdbWait },
      surat: { count: `${letterRequests.length}`, alert: suratWait },
      fasilitas: { count: `${facilities.length}` },
      spp: { count: `${sppPayments.length}`, alert: sppUnpaid },
      saran: { count: `${suggestions.length}`, alert: saranWait },
      dokumen: { count: `${documents.length}` },
      kartu_siswa: { count: `${students.length}` },
      kartu_guru: { count: `${teachers.length}` },
      sertifikat: { count: `${certificates.length}` },
      survei: { count: `${surveyResponses.length}` },
      pusat_cetak: { count: '7 format' },
      akun: { count: `${users.length}` },
      aktivitas: { count: `${activityLogs.length} log` },
    };
  }, [
    allowedModules.length,
    bookmarks.menuIds.length,
    announcementBoard.length,
    schoolClasses.length,
    subjectItems.length,
    academicYears.length,
    students.length,
    teachers.length,
    inventoryItems,
    guestBookEntries.length,
    promotionHistory.length,
    alumniRecords.length,
    studentTransfers,
    classrooms.length,
    facilityLoans,
    schedules.length,
    attendances.length,
    grades.length,
    assignments.length,
    exams.length,
    achievements.length,
    violations.length,
    counselingRecords.length,
    extracurriculars.length,
    calendarEvents.length,
    schoolEvents.length,
    remedialRecords,
    bankQuestions.length,
    progressNotes.length,
    consultations,
    news.length,
    books.length,
    loans,
    quizHistory.length,
    chatThreads.length,
    ppdbApplications,
    letterRequests,
    facilities.length,
    sppPayments,
    suggestions,
    documents.length,
    certificates.length,
    surveyResponses.length,
    users.length,
    activityLogs.length,
  ]);

  const totalAlerts = useMemo(
    () =>
      Object.values(moduleStats).reduce(
        (acc: number, st: { count: string; alert?: number } | undefined) => acc + (st?.alert || 0),
        0
      ),
    [moduleStats]
  );

  const storagePercent = useMemo(() => {
    try {
      let bytes = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        bytes += (k.length + (localStorage.getItem(k) || '').length) * 2;
      }
      return Math.min(100, Math.round((bytes / (5 * 1024 * 1024)) * 1000) / 10);
    } catch {
      return 0;
    }
  }, []);

  const totalRecords =
    students.length +
    teachers.length +
    grades.length +
    schedules.length +
    attendances.length +
    sppPayments.length +
    books.length +
    news.length +
    inventoryItems.length +
    alumniRecords.length;

  const visibleModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NAV_ITEMS.filter(item => {
      if (!allowedModules.includes(item.id)) return false;
      const stat = moduleStats[item.id];
      if (tab === 'ATTENTION') {
        if (!stat?.alert) return false;
      } else if (tab !== 'ALL' && item.group !== tab) {
        return false;
      }
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        getNavLabel(item.id, item.label, 'en').toLowerCase().includes(q) ||
        item.helpSummary.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
      );
    });
  }, [allowedModules, moduleStats, tab, query]);

  const displayedNotifs = useMemo(
    () => (onlyUnreadNotifs ? visibleNotifications.filter(n => !n.read) : visibleNotifications).slice(0, 12),
    [visibleNotifications, onlyUnreadNotifs]
  );

  const filterTabs: Array<{ id: FilterTab; label: string }> = [
    { id: 'ALL', label: isEn ? 'All Modules' : 'Semua Modul' },
    { id: 'ATTENTION', label: `${isEn ? 'Needs Action' : 'Perlu Tindak Lanjut'} (${totalAlerts})` },
    { id: 'Utama', label: getGroupLabel('Utama', language) },
    { id: 'Administrasi', label: getGroupLabel('Administrasi', language) },
    { id: 'Akademik', label: getGroupLabel('Akademik', language) },
    { id: 'Layanan', label: getGroupLabel('Layanan', language) },
    { id: 'Sistem', label: getGroupLabel('Sistem', language) },
  ];

  return (
    <ModuleWrapper>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-600 dark:text-primary-400 mb-1">
            <Radar size={14} />
            <span>{isEn ? 'Unified Module Control Hub' : 'Pusat Kendali Seluruh Modul'}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Digital Command Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isEn
              ? 'Launch any module with live record counts, pending badges, system health, and integrated notifications.'
              : 'Akses seluruh modul sekolah lengkap dengan statistik langsung, penanda antrean, dan notifikasi terintegrasi.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowedModules.includes('executive_dashboard') && (
            <button
              type="button"
              onClick={() => navigate('executive_dashboard')}
              className={btnSecondaryClass}
            >
              <Briefcase size={15} />
              Executive Dashboard
            </button>
          )}
          {allowedModules.includes('ai_assistant') && (
            <button
              type="button"
              onClick={() => navigate('ai_assistant')}
              className={btnSecondaryClass}
            >
              <Bot size={15} />
              AI Assistant
            </button>
          )}
        </div>
      </div>

      {/* Live Telemetry Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className={`${cardClass} p-4`}>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Active Modules' : 'Modul Aktif'}</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
            {allowedModules.length}
          </p>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Core Records' : 'Total Data Inti'}</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-primary-600 dark:text-primary-400 mt-0.5">
            {totalRecords}
          </p>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Pending Flags' : 'Penanda Antrean'}</p>
          <p className={`text-2xl font-bold font-mono tabular-nums mt-0.5 ${totalAlerts > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {totalAlerts}
          </p>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Unread Notifs' : 'Notif Belum Baca'}</p>
          <p className={`text-2xl font-bold font-mono tabular-nums mt-0.5 ${unreadNotifCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100'}`}>
            {unreadNotifCount}
          </p>
        </div>
        <div className={`${cardClass} p-4 col-span-2 lg:col-span-1`}>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>localStorage</span>
            <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{storagePercent}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full ${storagePercent > 75 ? 'bg-red-500' : storagePercent > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.max(4, storagePercent)}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 truncate">
            Backup: {lastBackupAt ? formatDateTimeID(lastBackupAt) : isEn ? 'Never' : 'Belum pernah'}
          </p>
        </div>
      </div>

      {/* Main Split: Module Grid (8) + Integrated Notification Rail (4) */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          {/* Search + Tabs */}
          <div className={`${cardClass} p-4 space-y-3`}>
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={isEn ? 'Filter any module by name or function...' : 'Cari modul berdasarkan nama atau fungsinya...'}
                className={`${inputClass} pl-10 pr-9`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Hapus pencarian"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {filterTabs.map(ft => (
                <button
                  key={ft.id}
                  type="button"
                  onClick={() => setTab(ft.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    tab === ft.id
                      ? 'bg-primary-500 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {ft.label}
                </button>
              ))}
            </div>
          </div>

          {/* Module Cards Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visibleModules.map(mod => {
              const Icon = mod.icon;
              const stat = moduleStats[mod.id];
              const isFav = bookmarks.menuIds.includes(mod.id);
              const label = getNavLabel(mod.id, mod.label, language);
              return (
                <div
                  key={mod.id}
                  className={`${cardClass} p-4 flex flex-col gap-3 hover:border-primary-400 dark:hover:border-primary-600 transition-colors group`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(mod.id)}
                      className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Icon size={19} />
                    </button>
                    <div className="flex items-center gap-1">
                      {stat?.alert && stat.alert > 0 ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                          {stat.alert} {isEn ? 'alert' : 'perlu'}
                        </span>
                      ) : stat?.count ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {stat.count}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          toggleMenuBookmark(mod.id);
                          showToast(
                            isFav ? `${label} dihapus dari favorit.` : `${label} ditambahkan ke favorit.`,
                            'info'
                          );
                        }}
                        className={`p-1 rounded-md cursor-pointer ${
                          isFav ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600 hover:text-amber-500'
                        }`}
                        aria-label="Toggle favorit"
                      >
                        <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(mod.id)}
                    className="text-left flex-1 cursor-pointer"
                  >
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 flex items-center justify-between gap-1">
                      <span className="truncate">{label}</span>
                      <ArrowUpRight size={14} className="text-slate-300 group-hover:text-primary-500 shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {mod.helpSummary}
                    </p>
                  </button>

                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {getGroupLabel(mod.group, language)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Integrated Notification & Health Rail */}
        <div className="xl:col-span-4 space-y-4">
          <div className={`${cardClass} overflow-hidden`}>
            <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-primary-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {isEn ? 'Integrated Notifications' : 'Notifikasi Terintegrasi'}
                </h2>
              </div>
              {unreadNotifCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    markAllNotificationsRead();
                    showToast(isEn ? 'All marked as read.' : 'Semua notifikasi ditandai dibaca.', 'info');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                >
                  <CheckCheck size={13} /> {isEn ? 'Mark all' : 'Baca semua'}
                </button>
              )}
            </div>

            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyUnreadNotifs(false)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md cursor-pointer ${
                  !onlyUnreadNotifs
                    ? 'bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {isEn ? 'All' : 'Semua'} ({visibleNotifications.length})
              </button>
              <button
                type="button"
                onClick={() => setOnlyUnreadNotifs(true)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md cursor-pointer ${
                  onlyUnreadNotifs
                    ? 'bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400'
                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {isEn ? 'Unread' : 'Belum Dibaca'} ({unreadNotifCount})
              </button>
            </div>

            <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {displayedNotifs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  {isEn ? 'No notifications to show.' : 'Tidak ada notifikasi pada filter ini.'}
                </div>
              ) : (
                displayedNotifs.map(n => (
                  <div
                    key={n.id}
                    className={`p-3.5 flex items-start gap-2.5 ${
                      n.read ? 'bg-white dark:bg-slate-900' : 'bg-primary-50/40 dark:bg-primary-500/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (allowedModules.includes(n.targetModule)) navigate(n.targetModule);
                      }}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {n.title}
                        </p>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          {formatRelativeTime(n.timestamp)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                        {n.message}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNotification(n.id)}
                      className="p-1 text-slate-300 hover:text-red-500 cursor-pointer shrink-0"
                      aria-label="Hapus notifikasi"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick System Shortcuts */}
          <div className={`${cardClass} p-4 space-y-2.5`}>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Activity size={15} className="text-emerald-500" />
              {isEn ? 'System Control Shortcuts' : 'Pintasan Kontrol Sistem'}
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {allowedModules.includes('kesehatan_sistem') && (
                <button
                  type="button"
                  onClick={() => navigate('kesehatan_sistem')}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-primary-400 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Activity size={14} className="text-emerald-500" /> Kesehatan Sistem ({storagePercent}%)
                  </span>
                  <ArrowUpRight size={13} className="text-slate-400" />
                </button>
              )}
              {allowedModules.includes('aktivitas') && (
                <button
                  type="button"
                  onClick={() => navigate('aktivitas')}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-primary-400 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Database size={14} className="text-primary-500" /> Backup & Log Aktivitas
                  </span>
                  <ArrowUpRight size={13} className="text-slate-400" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
