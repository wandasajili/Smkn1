import { ComponentType, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bell,
  BookMarked,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileText,
  GraduationCap,
  Home,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Sun,
  TrendingUp,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useELearning } from './ELearningContext';
import { ELPageId } from './types';
import { Avatar } from '../components/UI';
import { ELDashboard, ELGuruDashboard, ELOrtuDashboard } from './views/ELDashboard';
import { ELCoursesView } from './views/ELCoursesView';
import { ELMaterialsView, ELModulesView, ELVideosView } from './views/ELMaterialsView';
import { ELAssignmentsView } from './views/ELAssignmentsView';
import { ELBankSoalView, ELExamsView } from './views/ELExamsView';
import { ELAttendanceView, ELForumView } from './views/ELCommunityView';
import { ELCalendarView, ELScheduleView } from './views/ELScheduleCalendarView';
import { ELCertificateView, ELEbookView, ELProgressView } from './views/ELResourcesView';

interface ELNavItem {
  id: ELPageId;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  roles?: ('admin' | 'guru' | 'siswa' | 'ortu')[];
}

const NAV_ITEMS: ELNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'guru_dashboard', label: 'Dashboard Guru', icon: Users, roles: ['admin', 'guru'] },
  { id: 'ortu_dashboard', label: 'Pantau Anak', icon: CheckCircle2, roles: ['admin', 'ortu'] },
  { id: 'kelas', label: 'Kelas Digital', icon: BookOpen },
  { id: 'materi', label: 'Materi', icon: FileText },
  { id: 'video', label: 'Video Belajar', icon: Video },
  { id: 'modul', label: 'Modul & Bab', icon: Layers },
  { id: 'tugas', label: 'Tugas Online', icon: ClipboardCheck },
  { id: 'ujian', label: 'Ujian Online', icon: GraduationCap },
  { id: 'bank_soal', label: 'Bank Soal', icon: Database, roles: ['admin', 'guru'] },
  { id: 'forum', label: 'Forum Diskusi', icon: MessageSquare },
  { id: 'absensi', label: 'Absensi Digital', icon: UserCheck },
  { id: 'jadwal', label: 'Jadwal Online', icon: Video },
  { id: 'kalender', label: 'Kalender Belajar', icon: Calendar },
  { id: 'ebook', label: 'E-Book', icon: BookMarked },
  { id: 'progress', label: 'Progress Belajar', icon: TrendingUp },
  { id: 'sertifikat', label: 'Sertifikat', icon: Award },
];

const PAGE_COMPONENTS: Record<ELPageId, ComponentType> = {
  dashboard: ELDashboard,
  guru_dashboard: ELGuruDashboard,
  ortu_dashboard: ELOrtuDashboard,
  kelas: ELCoursesView,
  materi: ELMaterialsView,
  video: ELVideosView,
  modul: ELModulesView,
  tugas: ELAssignmentsView,
  ujian: ELExamsView,
  bank_soal: ELBankSoalView,
  forum: ELForumView,
  absensi: ELAttendanceView,
  jadwal: ELScheduleView,
  kalender: ELCalendarView,
  ebook: ELEbookView,
  progress: ELProgressView,
  sertifikat: ELCertificateView,
};

export function ELearningShell() {
  const {
    currentUser,
    theme,
    toggleTheme,
    navigate,
    logout,
    visibleNotifications,
    unreadNotifCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const { activePage, setActivePage, globalSearch, setGlobalSearch, forumPosts } = useELearning();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const role = currentUser?.role || 'siswa';
  const navItems = NAV_ITEMS.filter(item => !item.roles || item.roles.includes(role));
  const ActiveView = PAGE_COMPONENTS[activePage] || ELDashboard;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#2f6df6] via-[#255ee8] to-[#1a43c9] text-white select-none">
      {/* Brand Header */}
      <div className="px-5 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shadow-sm">
            <GraduationCap size={22} className="text-white" />
          </div>
          <div>
            <p className="text-base font-extrabold leading-tight tracking-tight">E-Learning</p>
            <p className="text-[11px] text-blue-100/90 font-medium">SMP Negeri 1</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/80 hover:bg-white/15 cursor-pointer"
          aria-label="Tutup Menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActivePage(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-white/85 hover:bg-white/12 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon size={17} className={isActive ? 'text-blue-600' : 'text-white/85'} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'forum' && forumPosts.length > 0 && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full font-mono ${
                    isActive ? 'bg-blue-100 text-blue-700' : 'bg-white/20 text-white'
                  }`}
                >
                  {forumPosts.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Session Actions */}
      <div className="p-4">
        <div className="p-4 rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15 space-y-2.5">
          <div>
            <p className="text-xs font-bold text-white">Portal E-Learning</p>
            <p className="text-[11px] text-blue-100/90 mt-0.5 leading-snug">
              Keluar untuk kembali ke halaman pilihan login portal.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-blue-700 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            Keluar (Logout)
          </button>
          {role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/95 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft size={12} />
              Buka Sistem Sekolah
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f7fc] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Dedicated Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-full shadow-lg z-20 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-64 h-full shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-slate-900/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Clean Top Bar */}
        <header className="h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 no-print">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Buka Menu"
            >
              <Menu size={20} />
            </button>
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={globalSearch}
                onChange={e => setGlobalSearch(e.target.value)}
                placeholder="Cari kelas, materi, tugas, e-book..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              title="Ganti Tema"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications Bell (Connected to Main Notification Center — Feature 102) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(v => !v)}
                className="relative p-2 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Notifikasi E-Learning & Sekolah"
              >
                <Bell size={18} />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center font-mono">
                    {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Notifikasi Terpadu</span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        Tandai semua dibaca
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {visibleNotifications.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-6">Tidak ada notifikasi.</p>
                      ) : (
                        visibleNotifications.slice(0, 8).map(n => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer ${
                              !n.read ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                            }`}
                          >
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{n.title}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Chip */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-800">
              <Avatar name={currentUser?.name || 'User'} size="sm" />
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-[130px]">
                  {currentUser?.name || 'Pengguna'}
                </p>
                <p className="text-[10px] font-medium text-slate-400 capitalize">{currentUser?.role || 'siswa'}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1440px] mx-auto">
            <ActiveView />
          </div>
        </main>
      </div>
    </div>
  );
}
