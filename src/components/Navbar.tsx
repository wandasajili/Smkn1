import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  Command,
  FileText,
  Globe,
  Activity,
  LogOut,
  Megaphone,
  MessageSquare,
  Moon,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  UserCog,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { useToast } from './ToastProvider';
import { Avatar } from './UI';
import { ROLE_LABELS, formatRelativeTime } from '../utils/helpers';
import { UI_TEXT } from '../utils/i18n';
import { ModuleId, NotificationItem, NotificationType } from '../types';

function getNotifCategoryMeta(type: NotificationType) {
  switch (type) {
    case 'pengumuman':
      return { icon: Megaphone, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15', label: 'Pengumuman' };
    case 'perpustakaan':
      return { icon: BookOpen, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15', label: 'Perpustakaan' };
    case 'nilai':
      return { icon: FileText, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15', label: 'Nilai' };
    case 'pesan':
      return { icon: MessageSquare, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15', label: 'Pesan' };
    case 'kalender':
      return { icon: CalendarDays, color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15', label: 'Agenda' };
    default:
      return { icon: Bell, color: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800', label: 'Info' };
  }
}

function getDayGroupLabel(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Hari Ini';
  if (d.toDateString() === yesterday.toDateString()) return 'Kemarin';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function Navbar({ onOpenCommandPalette }: { onOpenCommandPalette: () => void }) {
  const {
    theme,
    toggleTheme,
    language,
    toggleLanguage,
    currentUser,
    logout,
    navigate,
    allowedModules,
    students,
    teachers,
    news,
    books,
    calendarEvents,
    visibleNotifications,
    unreadNotifCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useApp();
  const { showToast } = useToast();
  const t = UI_TEXT[language];

  // Real-time clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Global search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Dropdowns & modals
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Group notifications by day (Feature 57)
  const groupedNotifications = useMemo(() => {
    const map = new Map<string, NotificationItem[]>();
    visibleNotifications.slice(0, 25).forEach(n => {
      const label = getDayGroupLabel(n.timestamp);
      const list = map.get(label) || [];
      list.push(n);
      map.set(label, list);
    });
    return Array.from(map.entries());
  }, [visibleNotifications]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: Array<{ category: string; title: string; subtitle: string; module: ModuleId; id: string }> = [];

    if (allowedModules.includes('siswa')) {
      students
        .filter(s => s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q) || s.class.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach(s =>
          results.push({
            category: 'Siswa',
            title: s.name,
            subtitle: `NIS ${s.nis} · Kelas ${s.class}`,
            module: 'siswa',
            id: s.id,
          })
        );
    }

    teachers
      .filter(t => t.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach(t =>
        results.push({
          category: 'Guru',
          title: t.name,
          subtitle: t.subject,
          module: allowedModules.includes('guru') ? 'guru' : 'profil',
          id: t.id,
        })
      );

    if (allowedModules.includes('pengumuman')) {
      news
        .filter(n => n.title.toLowerCase().includes(q) || n.category.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach(n =>
          results.push({
            category: 'Berita',
            title: n.title,
            subtitle: `${n.category} · ${n.date}`,
            module: 'pengumuman',
            id: n.id,
          })
        );
    }

    if (allowedModules.includes('perpus')) {
      books
        .filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach(b =>
          results.push({
            category: 'Buku',
            title: b.title,
            subtitle: `${b.author} · Stok ${b.stock}`,
            module: 'perpus',
            id: b.id,
          })
        );
    }

    if (allowedModules.includes('kalender')) {
      calendarEvents
        .filter(ev => ev.title.toLowerCase().includes(q) || ev.category.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach(ev =>
          results.push({
            category: 'Agenda',
            title: ev.title,
            subtitle: `${ev.category} · ${ev.date}`,
            module: 'kalender',
            id: ev.id,
          })
        );
    }

    return results;
  }, [searchQuery, students, teachers, news, books, calendarEvents, allowedModules]);

  const handleSearchJump = (module: ModuleId, query: string, id: string) => {
    navigate(module, { searchQuery: query, selectedId: id });
    setSearchOpen(false);
    setSearchQuery('');
  };

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    logout();
    showToast('Anda berhasil keluar dari sistem.', 'info');
  };

  const dateText = now.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timeText = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  if (!currentUser) return null;

  return (
    <>
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 px-4 md:px-6 shrink-0 relative z-30 no-print">
        {/* Left: Mobile Brand + Global Search + Command Palette Trigger */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary-500 text-white flex items-center justify-center font-bold text-sm">
              1
            </div>
          </div>

          <div ref={searchRef} className="relative flex-1 max-w-md">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={e => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                aria-label="Hapus pencarian"
              >
                <X size={14} />
              </button>
            )}

            <AnimatePresence>
              {searchOpen && searchQuery.trim().length >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden max-h-96 overflow-y-auto z-50"
                >
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      Tidak ada hasil untuk &ldquo;{searchQuery}&rdquo;
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {searchResults.map(r => (
                        <button
                          key={`${r.category}-${r.id}`}
                          type="button"
                          onClick={() => handleSearchJump(r.module, r.title, r.id)}
                          className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                              {r.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {r.subtitle}
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 shrink-0">
                            {r.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            title="Navigasi cepat (Ctrl + K)"
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-500 dark:text-slate-400 transition-colors cursor-pointer shrink-0"
          >
            <Command size={13} />
            <span className="font-mono text-[11px]">Ctrl K</span>
          </button>
        </div>

        {/* Right: Clock, Theme, Notifications, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 pr-2 border-r border-slate-200 dark:border-slate-800 whitespace-nowrap">
            <span>{dateText}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
              {timeText}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextLang = language === 'id' ? 'en' : 'id';
              toggleLanguage();
              showToast(UI_TEXT[nextLang].langChanged, 'info');
            }}
            title={language === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
            aria-label="Toggle language"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-mono font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Globe size={15} className="text-slate-500 dark:text-slate-400" />
            <span>{language.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
            title={theme === 'dark' ? t.themeLight : t.themeDark}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Advanced Notification Center (Feature 57) */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(v => !v);
                setProfileOpen(false);
              }}
              aria-label="Pusat notifikasi"
              className="relative p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              <Bell size={18} />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {t.notifications}{' '}
                      {unreadNotifCount > 0 && (
                        <span className="text-xs font-medium text-primary-500 ml-1 tabular-nums">
                          ({unreadNotifCount})
                        </span>
                      )}
                    </div>
                    {unreadNotifCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          markAllNotificationsRead();
                          showToast(t.allNotifReadToast, 'info');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                      >
                        <CheckCheck size={14} /> {t.markAllRead}
                      </button>
                    )}
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {groupedNotifications.length === 0 ? (
                      <div className="px-4 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                        {t.noNotifications}
                      </div>
                    ) : (
                      groupedNotifications.map(([dayLabel, list]) => (
                        <div key={dayLabel}>
                          <div className="sticky top-0 z-10 px-4 py-1.5 bg-slate-50 dark:bg-slate-800/90 border-y border-slate-100 dark:border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {dayLabel}
                          </div>
                          <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {list.map(n => {
                              const meta = getNotifCategoryMeta(n.type);
                              const CatIcon = meta.icon;
                              return (
                                <div
                                  key={n.id}
                                  className={`px-4 py-3 flex items-start gap-3 transition-colors ${
                                    n.read
                                      ? 'bg-white dark:bg-slate-900'
                                      : 'bg-primary-50/50 dark:bg-primary-500/10'
                                  }`}
                                >
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${meta.color}`}>
                                    <CatIcon size={15} />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      markNotificationRead(n.id);
                                      if (allowedModules.includes(n.targetModule)) {
                                        navigate(n.targetModule);
                                        setNotifOpen(false);
                                      }
                                    }}
                                    className="flex-1 text-left min-w-0 cursor-pointer"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                        {n.title}
                                      </span>
                                      <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                                        {formatRelativeTime(n.timestamp)}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                                      {n.message}
                                    </p>
                                    <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
                                      <span>{meta.label}</span>
                                      {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />}
                                    </div>
                                  </button>
                                  <div className="flex flex-col gap-1 shrink-0">
                                    {!n.read && (
                                      <button
                                        type="button"
                                        onClick={() => markNotificationRead(n.id)}
                                        className="text-slate-300 dark:text-slate-600 hover:text-primary-500 p-1 cursor-pointer"
                                        title="Tandai sudah dibaca"
                                        aria-label="Tandai sudah dibaca"
                                      >
                                        <CheckCheck size={13} />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => deleteNotification(n.id)}
                                      className="text-slate-300 dark:text-slate-600 hover:text-red-500 p-1 cursor-pointer"
                                      title="Hapus notifikasi"
                                      aria-label="Hapus notifikasi"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile & Logout Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen(v => !v);
                setNotifOpen(false);
              }}
              aria-label="Menu akun pengguna"
              className="flex items-center gap-2 p-1 pr-2.5 rounded-full border border-transparent hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <div className="relative">
                {currentUser.photoUrl ? (
                  <img
                    src={currentUser.photoUrl}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                ) : (
                  <Avatar name={currentUser.name} size="sm" />
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"
                />
              </div>
              <div className="hidden md:block text-left leading-tight">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 max-w-[125px] truncate">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {ROLE_LABELS[currentUser.role]}
                </div>
              </div>
              <ChevronDown
                size={14}
                className={`text-slate-400 hidden md:block transition-transform duration-150 ${profileOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50"
                >
                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        SMP Negeri 1
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        School Management System
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Online
                    </div>
                  </div>

                  <div className="px-4 py-3.5 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800">
                    <Avatar name={currentUser.name} size="md" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {currentUser.email}
                      </div>
                      <div className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 mt-0.5">
                        {ROLE_LABELS[currentUser.role]} · @{currentUser.username}
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <div className="px-2.5 py-1.5 text-[10px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                      {t.accountSecurity}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('profil_saya');
                        setProfileOpen(false);
                      }}
                      className="w-full px-2.5 py-2 rounded-lg text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <UserCog size={15} className="text-slate-400" />
                      {t.profileSettings}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigate('tampilan');
                        setProfileOpen(false);
                      }}
                      className="w-full px-2.5 py-2 rounded-lg text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <SlidersHorizontal size={15} className="text-slate-400" />
                      {t.appearanceSettings}
                    </button>
                    {allowedModules.includes('kesehatan_sistem') && (
                      <button
                        type="button"
                        onClick={() => {
                          navigate('kesehatan_sistem');
                          setProfileOpen(false);
                        }}
                        className="w-full px-2.5 py-2 rounded-lg text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Activity size={15} className="text-slate-400" />
                        {t.systemHealth}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        navigate(allowedModules.includes('akun') ? 'akun' : 'bantuan');
                        setProfileOpen(false);
                      }}
                      className="w-full px-2.5 py-2 rounded-lg text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <ShieldCheck size={15} className="text-slate-400" />
                      {t.accountSecurityLink}
                    </button>

                    <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setLogoutConfirmOpen(true);
                      }}
                      className="w-full px-2.5 py-2.5 rounded-lg text-left text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <LogOut size={15} />
                      {t.logout}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {logoutConfirmOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setLogoutConfirmOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs p-4 no-print"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center gap-3.5 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                  <Avatar name={currentUser.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {ROLE_LABELS[currentUser.role]} · SMP Negeri 1
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                    <LogOut size={18} />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                  Keluar dari aplikasi?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Apakah Anda yakin ingin keluar dari akun? Pastikan pekerjaan Anda telah tersimpan sebelum meninggalkan aplikasi.
                </p>

                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setLogoutConfirmOpen(false)}
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmLogout}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogOut size={15} />
                    Ya, Keluar
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
