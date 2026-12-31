import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Unlock,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../components/ToastProvider';
import { useELearning } from '../ELearningContext';
import {
  formatRelativeTime,
  getVisibleCourses,
  isTeacherOrAdmin,
  resolveLinkedStudent,
} from '../utils';
import { todayISO } from '../../utils/helpers';
import {
  Avatar,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
} from '../../components/UI';

// Feature 96: Forum Diskusi Kelas
export function ELForumView() {
  const { currentUser, students } = useApp();
  const {
    courses,
    forumPosts,
    addForumPost,
    addForumReply,
    deleteForumReply,
    deleteForumPost,
  } = useELearning();
  const { showToast } = useToast();

  const canModerate = isTeacherOrAdmin(currentUser?.role);
  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));

  const [modalOpen, setModalOpen] = useState(false);
  const [courseId, setCourseId] = useState(visibleCourses[0]?.id || courses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const scopedPosts = forumPosts.filter(p => visibleIds.has(p.courseId));

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addForumPost({
      courseId,
      authorId: currentUser?.id || 'u',
      authorName: currentUser?.name || 'Pengguna',
      authorRole: currentUser?.role || 'siswa',
      title: title.trim(),
      content: content.trim(),
    });
    showToast('Topik diskusi berhasil dibuat', 'success');
    setTitle('');
    setContent('');
    setModalOpen(false);
  };

  const handleReply = (postId: string) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    addForumReply(postId, text);
    setReplyDrafts(prev => ({ ...prev, [postId]: '' }));
    showToast('Balasan terkirim', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Forum Diskusi Kelas</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Ajukan pertanyaan seputar materi pelajaran dan berdiskusi bersama guru maupun teman sekelas.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
          <Plus size={16} />
          Buat Pertanyaan
        </button>
      </div>

      {scopedPosts.length === 0 ? (
        <EmptyState
          title="Belum ada diskusi"
          description="Mulai pertanyaan pertama di forum diskusi kelasmu."
          icon={<MessageSquare size={22} />}
        />
      ) : (
        <div className="space-y-4">
          {scopedPosts.map(post => {
            const course = courses.find(c => c.id === post.courseId);
            return (
              <div
                key={post.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Avatar name={post.authorName} size="sm" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{post.authorName}</span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {post.authorRole}
                        </span>
                        <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          {course?.subject || 'Umum'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{formatRelativeTime(post.createdAt)}</p>
                    </div>
                  </div>
                  {canModerate && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteForumPost(post.id);
                        showToast('Topik diskusi dihapus', 'info');
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                      title="Hapus diskusi"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{post.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{post.content}</p>
                </div>

                {/* Threaded Replies */}
                <div className="pl-4 sm:pl-6 border-l-2 border-blue-100 dark:border-blue-900/50 space-y-3">
                  {post.replies.map(r => (
                    <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {r.authorName}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
                            · {r.authorRole} · {formatRelativeTime(r.createdAt)}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{r.text}</p>
                      </div>
                      {canModerate && (
                        <button
                          type="button"
                          onClick={() => deleteForumReply(post.id, r.id)}
                          className="p-1 rounded-md text-rose-400 hover:text-rose-600 cursor-pointer shrink-0"
                          title="Hapus balasan"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}

                  <div className="flex items-center gap-2">
                    <input
                      value={replyDrafts[post.id] || ''}
                      onChange={e => setReplyDrafts(prev => ({ ...prev, [post.id]: e.target.value }))}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleReply(post.id);
                        }
                      }}
                      placeholder="Tulis balasan..."
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => handleReply(post.id)}
                      className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shrink-0"
                      title="Kirim balasan"
                    >
                      <Send size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Pertanyaan Diskusi">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className={labelClass}>Kelas Digital</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)} className={inputClass}>
              {visibleCourses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.subject} ({c.className})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Judul Pertanyaan</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Isi Pertanyaan / Diskusi</label>
            <textarea required rows={4} value={content} onChange={e => setContent(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Kirim ke Forum
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// Feature 97: Absensi Pembelajaran Digital (Sinkron ke Absensi Sekolah utama)
export function ELAttendanceView() {
  const { currentUser, students } = useApp();
  const {
    courses,
    attendanceSessions,
    openAttendanceSession,
    toggleAttendanceSession,
    checkInAttendance,
    syncAttendanceToSchool,
  } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));
  const studentId = linked?.id || currentUser?.id || 's1';
  const studentName = linked?.name || currentUser?.name || 'Siswa';

  const [modalOpen, setModalOpen] = useState(false);
  const [courseId, setCourseId] = useState(visibleCourses[0]?.id || courses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO());

  const scopedSessions = attendanceSessions.filter(s => visibleIds.has(s.courseId));

  const handleOpen = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    openAttendanceSession(courseId, title.trim(), date);
    showToast('Sesi absensi digital dibuka', 'success');
    setTitle('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Absensi Pembelajaran Digital</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {canManage
              ? 'Buka/tutup sesi kehadiran online dan sinkronkan hasilnya ke Absensi Sekolah utama.'
              : 'Catat kehadiranmu saat sesi absensi pembelajaran online dibuka guru.'}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} />
            Buka Sesi Absensi
          </button>
        )}
      </div>

      {scopedSessions.length === 0 ? (
        <EmptyState
          title="Belum ada sesi absensi"
          description="Guru belum membuka sesi absensi pembelajaran digital."
          icon={<UserCheck size={22} />}
        />
      ) : (
        <div className="space-y-4">
          {scopedSessions.map(sess => {
            const course = courses.find(c => c.id === sess.courseId);
            const myEntry = sess.entries.find(e => e.studentId === studentId);
            const hadirCount = sess.entries.filter(e => e.status === 'Hadir').length;
            const izinCount = sess.entries.filter(e => e.status === 'Izin').length;
            const alpaCount = sess.entries.filter(e => e.status === 'Alpa').length;

            return (
              <div
                key={sess.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                        {course?.subject || 'Mapel'} · Kelas {course?.className || '-'}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          sess.isOpen
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {sess.isOpen ? 'Sesi Dibuka' : 'Ditutup'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">{sess.title}</h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      Tanggal: {sess.date} · H: {hadirCount} · I: {izinCount} · A: {alpaCount}
                    </p>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => toggleAttendanceSession(sess.id)}
                        className={btnSecondaryClass}
                      >
                        {sess.isOpen ? <Lock size={14} /> : <Unlock size={14} />}
                        {sess.isOpen ? 'Tutup Sesi' : 'Buka Lagi'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          syncAttendanceToSchool(sess.id);
                          showToast('Absensi disinkronkan ke Absensi Sekolah utama', 'success');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        <RefreshCw size={14} />
                        {sess.syncedToSchool ? 'Tersinkron' : 'Sinkron ke Sekolah'}
                      </button>
                    </div>
                  )}
                </div>

                {!canManage && sess.isOpen && currentUser?.role === 'siswa' && (
                  <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800">
                    {(['Hadir', 'Izin', 'Alpa'] as const).map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          checkInAttendance(sess.id, studentId, studentName, st);
                          showToast(`Kehadiran tercatat: ${st}`, 'success');
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          myEntry?.status === st
                            ? st === 'Hadir'
                              ? 'bg-emerald-600 text-white'
                              : st === 'Izin'
                              ? 'bg-amber-500 text-white'
                              : 'bg-rose-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                    {myEntry && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 ml-2">
                        <CheckCircle2 size={14} />
                        Tercatat {myEntry.status} pukul {myEntry.checkedAt}
                      </span>
                    )}
                  </div>
                )}

                {sess.entries.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {sess.entries.map(e => (
                      <div key={e.studentId} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{e.studentName}</span>
                        <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 shrink-0">
                          {e.status} · {e.checkedAt}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buka Sesi Absensi Digital">
        <form onSubmit={handleOpen} className="space-y-4">
          <div>
            <label className={labelClass}>Kelas Digital</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)} className={inputClass}>
              {courses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.subject} ({c.className})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Judul Pertemuan</label>
            <input
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Contoh: Pertemuan 5 — Bilangan Bulat"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Tanggal</label>
            <input type="date" required value={date} onChange={e => setDate(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Buka Sesi
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
