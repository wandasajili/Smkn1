import {
  Award,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  Play,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  Video,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useELearning } from '../ELearningContext';
import {
  formatRelativeTime,
  formatShortDate,
  getVisibleCourses,
  resolveLinkedStudent,
} from '../utils';
import { Avatar } from '../../components/UI';

const DAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function computeCourseProgress(
  courseId: string,
  userId: string,
  materials: { courseId: string; readByUserIds: string[] }[],
  videos: { courseId: string; watchedByUserIds: string[] }[],
  modules: { courseId: string; chapters: { completedByUserIds: string[] }[] }[]
): number {
  const cMats = materials.filter(m => m.courseId === courseId);
  const cVids = videos.filter(v => v.courseId === courseId);
  const cChaps = modules.filter(m => m.courseId === courseId).flatMap(m => m.chapters);
  const total = cMats.length + cVids.length + cChaps.length;
  if (total === 0) return 0;
  const done =
    cMats.filter(m => m.readByUserIds.includes(userId)).length +
    cVids.filter(v => v.watchedByUserIds.includes(userId)).length +
    cChaps.filter(c => c.completedByUserIds.includes(userId)).length;
  return Math.round((done / total) * 100);
}

// Feature 86: LearnPro-inspired E-Learning Dashboard
export function ELDashboard() {
  const { currentUser, students } = useApp();
  const {
    courses,
    materials,
    videos,
    modules,
    assignments,
    submissions,
    exams,
    examAttempts,
    liveSchedules,
    elCertificates,
    elActivities,
    setActivePage,
    globalSearch,
  } = useELearning();

  const linkedStudent = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linkedStudent);
  const userId = linkedStudent?.id || currentUser?.id || 'u_siswa';
  const lookupIds = new Set([userId, currentUser?.id || ''].filter(Boolean));
  const checkDone = (ids: string[]) => ids.some(id => lookupIds.has(id));

  const visibleIds = new Set(visibleCourses.map(c => c.id));
  const scopedMaterials = materials.filter(m => visibleIds.has(m.courseId));
  const scopedVideos = videos.filter(v => visibleIds.has(v.courseId));
  const scopedModules = modules.filter(m => visibleIds.has(m.courseId));
  const scopedChapters = scopedModules.flatMap(m => m.chapters);
  const scopedAssignments = assignments.filter(a => visibleIds.has(a.courseId));
  const scopedSchedules = liveSchedules.filter(s => visibleIds.has(s.courseId));

  const totalItems = scopedMaterials.length + scopedVideos.length + scopedChapters.length;
  const completedItems =
    scopedMaterials.filter(m => checkDone(m.readByUserIds)).length +
    scopedVideos.filter(v => checkDone(v.watchedByUserIds)).length +
    scopedChapters.filter(c => checkDone(c.completedByUserIds)).length;

  const overallPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const courseCards = visibleCourses
    .filter(c =>
      !globalSearch.trim() ||
      c.subject.toLowerCase().includes(globalSearch.toLowerCase()) ||
      c.teacherName.toLowerCase().includes(globalSearch.toLowerCase())
    )
    .map(c => ({
      ...c,
      progress: computeCourseProgress(c.id, currentUser?.id || userId, materials, videos, modules),
    }));

  const completedCoursesCount = courseCards.filter(c => c.progress >= 100).length;
  const inProgressCoursesCount = courseCards.filter(c => c.progress > 0 && c.progress < 100).length;
  const notStartedCount = courseCards.filter(c => c.progress === 0).length;

  const activeTasksCount = scopedAssignments.filter(a => {
    const sub = submissions.find(s => s.assignmentId === a.id && lookupIds.has(s.studentId));
    return !sub;
  }).length;

  const myCerts = currentUser?.role === 'siswa'
    ? elCertificates.filter(c => lookupIds.has(c.studentId))
    : elCertificates;

  const myAttempts = examAttempts.filter(a => lookupIds.has(a.studentId));
  const studyHours = Math.max(
    4,
    Math.round(
      (completedItems * 25 + myAttempts.length * 40 + scopedVideos.filter(v => checkDone(v.watchedByUserIds)).length * 15) / 60
    )
  );

  const upcomingSchedules = scopedSchedules.slice(0, 3);
  const firstName = (currentUser?.name || 'Siswa').split(',')[0].split(' ')[0];

  const streakDays = 6; // Mon–Sat active visual streak matching reference

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Selamat datang kembali, {firstName}!
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Lanjutkan perjalanan belajar digitalmu hari ini di Portal E-Learning SMP Negeri 1.
          </p>
        </div>
        {(currentUser?.role === 'guru' || currentUser?.role === 'admin') && (
          <button
            type="button"
            onClick={() => setActivePage('guru_dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer self-start"
          >
            <Users size={16} />
            Buka Dashboard Guru
          </button>
        )}
      </div>

      {/* Main 2-column LearnPro Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Primary Column */}
        <div className="xl:col-span-8 space-y-6">
          {/* 4 Pastel Circular KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setActivePage('kelas')}
              className="text-left bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-[0_2px_10px_rgba(37,99,235,0.05)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <BookOpen size={20} />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                {visibleCourses.length}
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">Mata Pelajaran</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{scopedMaterials.length} materi tersedia</p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('modul')}
              className="text-left bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-[0_2px_10px_rgba(16,185,129,0.05)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <CheckCircle2 size={20} />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                {completedItems}
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">Materi Selesai</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Dari {totalItems} total konten</p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('tugas')}
              className="text-left bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-[0_2px_10px_rgba(124,58,237,0.05)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-4">
                <Clock size={20} />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                {studyHours}
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">Jam Belajar</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{activeTasksCount} tugas aktif</p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('sertifikat')}
              className="text-left bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-[0_2px_10px_rgba(245,158,11,0.05)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 flex items-center justify-center mb-4">
                <Trophy size={20} />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                {myCerts.length}
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">Sertifikat Diraih</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Terus tingkatkan!</p>
            </button>
          </div>

          {/* Learning Progress Card w/ horizontal gradient bar & 4 colored dots */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Progress Belajar Saya</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Penyelesaian materi, video, dan bab pembelajaran semester aktif.
                </p>
              </div>
              <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400 font-mono tabular-nums">
                {overallPct}%
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-6">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 transition-all duration-500"
                style={{ width: `${Math.max(4, overallPct)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums leading-none">
                    {inProgressCoursesCount}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Sedang Berjalan</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums leading-none">
                    {completedCoursesCount}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Selesai</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums leading-none">
                    {notStartedCount}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Belum Dimulai</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-violet-50 dark:bg-violet-950/60 flex items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-600" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums leading-none">
                    {overallPct}%
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Progress Total</p>
                </div>
              </div>
            </div>
          </div>

          {/* Colorful Course Cards Row */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Kelas Digital Saya</h2>
              <button
                type="button"
                onClick={() => setActivePage('kelas')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Lihat Semua Kelas
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {courseCards.slice(0, 4).map(course => {
                const statusLabel =
                  course.progress >= 100
                    ? 'Selesai'
                    : course.progress > 0
                    ? 'Berjalan'
                    : 'Baru';
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => setActivePage('materi')}
                    className="text-left group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
                  >
                    <div className={`relative h-28 bg-gradient-to-br ${course.gradient} p-3 flex flex-col justify-between`}>
                      <span className="self-start text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/25 text-white backdrop-blur-xs">
                        {statusLabel}
                      </span>
                      <div className="flex items-end justify-between text-white">
                        <span className="text-[11px] font-semibold bg-black/20 px-2 py-0.5 rounded-md">
                          Kelas {course.className}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Play size={14} className="fill-white text-white ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                          {course.subject}
                        </h3>
                        <div className="flex items-center gap-2 mt-2">
                          <Avatar name={course.teacherName} size="sm" className="!w-5 !h-5 !text-[9px]" />
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {course.teacherName}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1.5">
                          <span className="font-semibold text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                            {course.progress}% Selesai
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${course.gradient}`}
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aktivitas Pembelajaran Terbaru */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Aktivitas Pembelajaran Terbaru</h2>
              <button
                type="button"
                onClick={() => setActivePage('progress')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Detail Progress
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {elActivities.slice(0, 5).map(act => (
                <div key={act.id} className="py-3 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    {act.category === 'video' ? (
                      <Video size={14} />
                    ) : act.category === 'tugas' ? (
                      <ClipboardCheck size={14} />
                    ) : act.category === 'ujian' ? (
                      <GraduationCap size={14} />
                    ) : act.category === 'forum' ? (
                      <MessageSquare size={14} />
                    ) : act.category === 'sertifikat' ? (
                      <Award size={14} />
                    ) : (
                      <FileText size={14} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">{act.description}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {act.actorName} · {formatRelativeTime(act.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Rail (LearnPro Reference) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Upcoming Live Classes */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Kelas Online Mendatang</h2>
              <button
                type="button"
                onClick={() => setActivePage('kalender')}
                className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Kalender
              </button>
            </div>
            <div className="space-y-3">
              {upcomingSchedules.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Belum ada jadwal kelas online.</p>
              ) : (
                upcomingSchedules.map(sch => {
                  const dt = formatShortDate(sch.date);
                  return (
                    <div
                      key={sch.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                    >
                      <div className="w-11 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 flex flex-col items-center justify-center shrink-0">
                        <span className="text-sm font-extrabold font-mono leading-none">{dt.day}</span>
                        <span className="text-[10px] font-semibold uppercase mt-0.5">{dt.month}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{sch.topic}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{sch.teacherName}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">{sch.time} WIB</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActivePage('jadwal')}
                        className="px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        Masuk
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent Achievements */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Pencapaian Terbaru</h2>
              <button
                type="button"
                onClick={() => setActivePage('sertifikat')}
                className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Lihat Semua
              </button>
            </div>
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Materi Terbaca</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {scopedMaterials.filter(m => checkDone(m.readByUserIds)).length} materi berhasil diselesaikan
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                  <Award size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Sertifikat Tersedia</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {myCerts.length} sertifikat digital siap cetak
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Bab Modul Tuntas</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {scopedChapters.filter(c => checkDone(c.completedByUserIds)).length} bab telah ditandai selesai
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <Flame size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Pejuang Ujian</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {exams.length} ujian terjadwal di semester ini
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Study Streak */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Konsistensi Belajar</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Hebat! Kamu belajar rutin setiap hari minggu ini.
            </p>
            <div className="flex items-baseline gap-2 mt-3 mb-4">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                {streakDays}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Hari berturut-turut</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAYS_ID.map((day, idx) => {
                const done = idx < streakDays;
                return (
                  <div key={day} className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        done
                          ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xs'
                          : 'border-2 border-dashed border-slate-200 dark:border-slate-700 text-transparent'
                      }`}
                    >
                      <Check size={14} strokeWidth={3} />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{day}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Feature 104: Dashboard Guru
export function ELGuruDashboard() {
  const { students } = useApp();
  const {
    courses,
    materials,
    assignments,
    submissions,
    examAttempts,
    elActivities,
    setActivePage,
  } = useELearning();

  const ungradedCount = submissions.filter(s => s.status !== 'Dinilai').length;
  const allScores = [
    ...submissions.filter(s => typeof s.score === 'number').map(s => s.score as number),
    ...examAttempts.map(a => a.score),
  ];
  const avgScore = allScores.length
    ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
    : 0;

  const missingList = assignments.flatMap(task => {
    const classStudents = students.filter(s => s.class === task.targetClass);
    return classStudents
      .filter(st => !submissions.some(sub => sub.assignmentId === task.id && sub.studentId === st.id))
      .slice(0, 4)
      .map(st => ({ task, student: st }));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Dashboard Guru E-Learning</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Ringkasan kelas yang diajar, tugas menunggu penilaian, dan perkembangan nilai siswa.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePage('tugas')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer self-start"
        >
          <ClipboardCheck size={16} />
          Periksa Tugas ({ungradedCount})
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center mb-3">
            <BookOpen size={18} />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100">{courses.length}</p>
          <p className="text-xs font-medium text-slate-500 mt-1">Kelas Digital Diajar</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mb-3">
            <Users size={18} />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100">{students.length}</p>
          <p className="text-xs font-medium text-slate-500 mt-1">Siswa Aktif</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mb-3">
            <AlertCircle size={18} />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100">{ungradedCount}</p>
          <p className="text-xs font-medium text-slate-500 mt-1">Tugas Belum Dinilai</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-violet-50 dark:bg-violet-950/60 text-violet-600 flex items-center justify-center mb-3">
            <TrendingUp size={18} />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100">{avgScore}</p>
          <p className="text-xs font-medium text-slate-500 mt-1">Rerata Nilai LMS</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Statistik Materi per Kelas */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">Statistik Materi & Tugas per Kelas</h2>
          <div className="space-y-4">
            {courses.map(c => {
              const matCnt = materials.filter(m => m.courseId === c.id).length;
              const taskCnt = assignments.filter(a => a.courseId === c.id).length;
              const pct = Math.min(100, Math.round(((matCnt + taskCnt) / 6) * 100));
              return (
                <div key={c.id}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {c.subject} · Kelas {c.className}
                    </span>
                    <span className="text-slate-500 font-mono">
                      {matCnt} materi · {taskCnt} tugas
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${c.gradient}`} style={{ width: `${Math.max(12, pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Siswa Belum Mengumpulkan */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">Siswa Belum Mengumpulkan Tugas</h2>
          {missingList.length === 0 ? (
            <p className="text-sm text-emerald-600 dark:text-emerald-400 py-6 text-center">
              Semua siswa sudah mengumpulkan tugas aktif.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {missingList.slice(0, 8).map((item, i) => (
                <div
                  key={`${item.task.id}_${item.student.id}_${i}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={item.student.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{item.student.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{item.task.title}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 shrink-0">
                    Belum
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Aktivitas Terbaru */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">Aktivitas Pembelajaran Terbaru</h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {elActivities.slice(0, 6).map(act => (
            <div key={act.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-700 dark:text-slate-300">{act.description}</span>
              <span className="text-[11px] text-slate-400 whitespace-nowrap">{formatRelativeTime(act.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Feature 105: Dashboard Orang Tua
export function ELOrtuDashboard() {
  const { currentUser, students } = useApp();
  const {
    courses,
    materials,
    modules,
    assignments,
    submissions,
    exams,
    examAttempts,
    setActivePage,
  } = useELearning();

  const child = resolveLinkedStudent(currentUser, students) || students[0];
  const childCourses = child
    ? courses.filter(c => c.className === child.class || c.className === child.class.charAt(0))
    : courses;
  const childCourseIds = new Set(childCourses.map(c => c.id));
  const childMats = materials.filter(m => childCourseIds.has(m.courseId));
  const readMats = childMats.filter(m =>
    m.readByUserIds.includes(child?.id || '') || m.readByUserIds.includes('u_siswa')
  );
  const childChaps = modules.filter(m => childCourseIds.has(m.courseId)).flatMap(m => m.chapters);
  const doneChaps = childChaps.filter(c =>
    c.completedByUserIds.includes(child?.id || '') || c.completedByUserIds.includes('u_siswa')
  );
  const childTasks = assignments.filter(a => childCourseIds.has(a.courseId));
  const childSubs = submissions.filter(s => s.studentId === child?.id);
  const childAttempts = examAttempts.filter(a => a.studentId === child?.id);
  const childExams = exams.filter(e => childCourseIds.has(e.courseId));
  const feedbackNotes = childSubs.filter(s => s.feedback && s.feedback.trim().length > 0);

  const totalUnits = childMats.length + childChaps.length;
  const doneUnits = readMats.length + doneChaps.length;
  const pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-md">
        <div className="flex items-center gap-4">
          <Avatar name={child?.name || 'Siswa'} size="lg" className="ring-2 ring-white/40" />
          <div>
            <p className="text-xs font-semibold text-blue-100 uppercase tracking-wider">Pemantauan Belajar Anak</p>
            <h1 className="text-2xl font-extrabold mt-0.5">{child?.name || 'Siswa'}</h1>
            <p className="text-xs text-blue-100 mt-1">
              Kelas {child?.class || '-'} · NIS {child?.nis || '-'}
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-3xl font-extrabold font-mono">{pct}%</p>
          <p className="text-xs text-blue-100">Progress Keseluruhan</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Materi Dipelajari</p>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100 mt-1">
            {readMats.length}/{childMats.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Tugas Terkumpul</p>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100 mt-1">
            {childSubs.length}/{childTasks.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Ujian Diselesaikan</p>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100 mt-1">
            {childAttempts.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Rerata Skor</p>
          <p className="text-2xl font-extrabold font-mono text-emerald-600 mt-1">
            {(() => {
              const sc = [
                ...childSubs.filter(s => typeof s.score === 'number').map(s => s.score as number),
                ...childAttempts.map(a => a.score),
              ];
              return sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : '-';
            })()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Nilai Tugas & Ujian Anak</h2>
            <button
              type="button"
              onClick={() => setActivePage('progress')}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Lihat Progress
            </button>
          </div>
          <div className="space-y-2.5">
            {childSubs.map(sub => {
              const task = assignments.find(a => a.id === sub.assignmentId);
              return (
                <div key={sub.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{task?.title || 'Tugas'}</p>
                    <p className="text-[11px] text-slate-500">{task?.subject} · {sub.status}</p>
                  </div>
                  <span className="text-sm font-extrabold font-mono text-blue-600 dark:text-blue-400">
                    {typeof sub.score === 'number' ? sub.score : '-'}
                  </span>
                </div>
              );
            })}
            {childAttempts.map(at => {
              const ex = exams.find(e => e.id === at.examId);
              return (
                <div key={at.id} className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{ex?.title || 'Ujian'}</p>
                    <p className="text-[11px] text-slate-500">{ex?.subject} · Ujian Online</p>
                  </div>
                  <span className="text-sm font-extrabold font-mono text-indigo-600 dark:text-indigo-400">{at.score}</span>
                </div>
              );
            })}
            {childSubs.length === 0 && childAttempts.length === 0 && (
              <p className="text-xs text-slate-400 py-6 text-center">Belum ada nilai tugas atau ujian yang tercatat.</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
              <CalendarClock size={16} className="text-blue-600" />
              Jadwal Ujian Anak
            </h2>
            <div className="space-y-2.5">
              {childExams.map(ex => (
                <div key={ex.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{ex.title}</p>
                    <p className="text-[11px] text-slate-500">{ex.subject} · {ex.durationMinutes} menit</p>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-blue-600 dark:text-blue-400">
                    {ex.date} · {ex.startTime}
                  </span>
                </div>
              ))}
              {childExams.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">Tidak ada jadwal ujian mendatang.</p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">Catatan & Umpan Balik Guru</h2>
            {feedbackNotes.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">Belum ada catatan guru terbaru.</p>
            ) : (
              <div className="space-y-2.5">
                {feedbackNotes.map(n => (
                  <div key={n.id} className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/50">
                    <p className="text-xs text-slate-700 dark:text-slate-200 italic">&ldquo;{n.feedback}&rdquo;</p>
                    <p className="text-[10px] text-amber-700 dark:text-amber-300 mt-1">
                      Skor: {n.score}/100 · {n.submittedAt}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
