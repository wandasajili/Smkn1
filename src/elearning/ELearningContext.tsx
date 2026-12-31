import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import {
  ELActivity,
  ELAssignment,
  ELAttendanceSession,
  ELBankQuestion,
  ELCertificate,
  ELChapter,
  ELCourse,
  ELEbook,
  ELExam,
  ELExamAttempt,
  ELForumPost,
  ELLiveSchedule,
  ELMaterial,
  ELModule,
  ELPageId,
  ELSubmission,
  ELVideo,
} from './types';
import {
  SEED_ASSIGNMENTS,
  SEED_ATTENDANCE_SESSIONS,
  SEED_COURSES,
  SEED_EBOOKS,
  SEED_EL_ACTIVITIES,
  SEED_EL_BANK_QUESTIONS,
  SEED_EL_CERTIFICATES,
  SEED_EXAMS,
  SEED_EXAM_ATTEMPTS,
  SEED_FORUM_POSTS,
  SEED_LIVE_SCHEDULES,
  SEED_MATERIALS,
  SEED_MODULES,
  SEED_SUBMISSIONS,
  SEED_VIDEOS,
} from './seed';
import { useApp } from '../context/AppContext';
import { todayISO, uid } from '../utils/helpers';

const KEYS = {
  courses: 'smpn1_lms_courses',
  materials: 'smpn1_lms_materials',
  videos: 'smpn1_lms_videos',
  modules: 'smpn1_lms_modules',
  assignments: 'smpn1_lms_assignments',
  submissions: 'smpn1_lms_submissions',
  exams: 'smpn1_lms_exams',
  attempts: 'smpn1_lms_attempts',
  bankQuestions: 'smpn1_lms_bank',
  forum: 'smpn1_lms_forum',
  attendance: 'smpn1_lms_attendance',
  schedules: 'smpn1_lms_schedules',
  ebooks: 'smpn1_lms_ebooks',
  certificates: 'smpn1_lms_certificates',
  activities: 'smpn1_lms_activities',
};

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota overflow silently
  }
}

interface ELearningContextValue {
  activePage: ELPageId;
  setActivePage: (page: ELPageId) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  courses: ELCourse[];
  materials: ELMaterial[];
  videos: ELVideo[];
  modules: ELModule[];
  assignments: ELAssignment[];
  submissions: ELSubmission[];
  exams: ELExam[];
  examAttempts: ELExamAttempt[];
  elBankQuestions: ELBankQuestion[];
  forumPosts: ELForumPost[];
  attendanceSessions: ELAttendanceSession[];
  liveSchedules: ELLiveSchedule[];
  ebooks: ELEbook[];
  elCertificates: ELCertificate[];
  elActivities: ELActivity[];

  // Course CRUD
  addCourse: (data: Omit<ELCourse, 'id'>) => void;
  deleteCourse: (id: string) => void;

  // Materials CRUD
  addMaterial: (data: Omit<ELMaterial, 'id' | 'createdAt' | 'readByUserIds'>) => void;
  updateMaterial: (id: string, patch: Partial<Omit<ELMaterial, 'id'>>) => void;
  deleteMaterial: (id: string) => void;
  markMaterialRead: (id: string, userId: string) => void;

  // Videos
  addVideo: (data: Omit<ELVideo, 'id' | 'createdAt' | 'watchedByUserIds'>) => void;
  deleteVideo: (id: string) => void;
  toggleVideoWatched: (id: string, userId: string) => void;

  // Modules & Chapters
  addModule: (data: Omit<ELModule, 'id' | 'chapters'>) => void;
  addChapter: (moduleId: string, data: Omit<ELChapter, 'id' | 'order' | 'completedByUserIds'>) => void;
  toggleChapterDone: (moduleId: string, chapterId: string, userId: string) => void;
  moveChapter: (moduleId: string, chapterId: string, dir: 'up' | 'down') => void;

  // Assignments & Submissions & Grading
  addELAssignment: (data: Omit<ELAssignment, 'id' | 'createdAt'>) => void;
  deleteELAssignment: (id: string) => void;
  submitAssignment: (data: Omit<ELSubmission, 'id' | 'submittedAt' | 'status'>) => void;
  gradeSubmission: (submissionId: string, score: number, feedback: string, syncToMainReport: boolean) => void;

  // Exams & Bank Soal
  addELExam: (data: Omit<ELExam, 'id'>) => void;
  deleteELExam: (id: string) => void;
  submitExamAttempt: (attempt: Omit<ELExamAttempt, 'id' | 'submittedAt'>) => void;
  addELBankQuestion: (data: Omit<ELBankQuestion, 'id'>) => void;
  deleteELBankQuestion: (id: string) => void;

  // Forum
  addForumPost: (data: Omit<ELForumPost, 'id' | 'createdAt' | 'replies'>) => void;
  addForumReply: (postId: string, text: string) => void;
  deleteForumReply: (postId: string, replyId: string) => void;
  deleteForumPost: (postId: string) => void;

  // Attendance
  openAttendanceSession: (courseId: string, title: string, date: string) => void;
  toggleAttendanceSession: (sessionId: string) => void;
  checkInAttendance: (sessionId: string, studentId: string, studentName: string, status: 'Hadir' | 'Izin' | 'Alpa') => void;
  syncAttendanceToSchool: (sessionId: string) => void;

  // Live Schedules
  addLiveSchedule: (data: Omit<ELLiveSchedule, 'id'>) => void;
  updateScheduleStatus: (id: string, status: ELLiveSchedule['status']) => void;
  remindLiveSchedule: (id: string) => void;

  // E-books
  addEbook: (data: Omit<ELEbook, 'id'>) => void;
  deleteEbook: (id: string) => void;

  // Certificates
  generateELCertificate: (studentId: string, studentName: string, subject: string, moduleTitle: string) => void;
}

const ELearningContext = createContext<ELearningContextValue | undefined>(undefined);

export function ELearningProvider({ children }: { children: ReactNode }) {
  const { currentUser, pushNotification, saveGrade, saveAttendance, students, addCertificate, activeAcademicYear } = useApp();

  const [activePage, setActivePage] = useState<ELPageId>(
    currentUser?.role === 'ortu' ? 'ortu_dashboard' : 'dashboard'
  );
  const [globalSearch, setGlobalSearch] = useState('');

  const [courses, setCourses] = useState<ELCourse[]>(() => readLS(KEYS.courses, SEED_COURSES));
  const [materials, setMaterials] = useState<ELMaterial[]>(() => readLS(KEYS.materials, SEED_MATERIALS));
  const [videos, setVideos] = useState<ELVideo[]>(() => readLS(KEYS.videos, SEED_VIDEOS));
  const [modules, setModules] = useState<ELModule[]>(() => readLS(KEYS.modules, SEED_MODULES));
  const [assignments, setAssignments] = useState<ELAssignment[]>(() => readLS(KEYS.assignments, SEED_ASSIGNMENTS));
  const [submissions, setSubmissions] = useState<ELSubmission[]>(() => readLS(KEYS.submissions, SEED_SUBMISSIONS));
  const [exams, setExams] = useState<ELExam[]>(() => readLS(KEYS.exams, SEED_EXAMS));
  const [examAttempts, setExamAttempts] = useState<ELExamAttempt[]>(() => readLS(KEYS.attempts, SEED_EXAM_ATTEMPTS));
  const [elBankQuestions, setElBankQuestions] = useState<ELBankQuestion[]>(() => readLS(KEYS.bankQuestions, SEED_EL_BANK_QUESTIONS));
  const [forumPosts, setForumPosts] = useState<ELForumPost[]>(() => readLS(KEYS.forum, SEED_FORUM_POSTS));
  const [attendanceSessions, setAttendanceSessions] = useState<ELAttendanceSession[]>(() => readLS(KEYS.attendance, SEED_ATTENDANCE_SESSIONS));
  const [liveSchedules, setLiveSchedules] = useState<ELLiveSchedule[]>(() => readLS(KEYS.schedules, SEED_LIVE_SCHEDULES));
  const [ebooks, setEbooks] = useState<ELEbook[]>(() => readLS(KEYS.ebooks, SEED_EBOOKS));
  const [elCertificates, setElCertificates] = useState<ELCertificate[]>(() => readLS(KEYS.certificates, SEED_EL_CERTIFICATES));
  const [elActivities, setElActivities] = useState<ELActivity[]>(() => readLS(KEYS.activities, SEED_EL_ACTIVITIES));

  useEffect(() => writeLS(KEYS.courses, courses), [courses]);
  useEffect(() => writeLS(KEYS.materials, materials), [materials]);
  useEffect(() => writeLS(KEYS.videos, videos), [videos]);
  useEffect(() => writeLS(KEYS.modules, modules), [modules]);
  useEffect(() => writeLS(KEYS.assignments, assignments), [assignments]);
  useEffect(() => writeLS(KEYS.submissions, submissions), [submissions]);
  useEffect(() => writeLS(KEYS.exams, exams), [exams]);
  useEffect(() => writeLS(KEYS.attempts, examAttempts), [examAttempts]);
  useEffect(() => writeLS(KEYS.bankQuestions, elBankQuestions), [elBankQuestions]);
  useEffect(() => writeLS(KEYS.forum, forumPosts), [forumPosts]);
  useEffect(() => writeLS(KEYS.attendance, attendanceSessions), [attendanceSessions]);
  useEffect(() => writeLS(KEYS.schedules, liveSchedules), [liveSchedules]);
  useEffect(() => writeLS(KEYS.ebooks, ebooks), [ebooks]);
  useEffect(() => writeLS(KEYS.certificates, elCertificates), [elCertificates]);
  useEffect(() => writeLS(KEYS.activities, elActivities), [elActivities]);

  const logEL = useCallback((category: ELActivity['category'], description: string) => {
    setElActivities(prev => [
      {
        id: uid('elact'),
        actorName: currentUser?.name || 'Pengguna',
        category,
        description,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ].slice(0, 60));
  }, [currentUser?.name]);

  // --- Courses ---
  const addCourse = useCallback((data: Omit<ELCourse, 'id'>) => {
    setCourses(prev => [{ ...data, id: uid('elc') }, ...prev]);
    logEL('materi', `Membuat kelas digital ${data.subject} (${data.className})`);
  }, [logEL]);

  const deleteCourse = useCallback((id: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
  }, []);

  // --- Materials ---
  const addMaterial = useCallback((data: Omit<ELMaterial, 'id' | 'createdAt' | 'readByUserIds'>) => {
    setMaterials(prev => [{ ...data, id: uid('elm'), createdAt: todayISO(), readByUserIds: [] }, ...prev]);
    logEL('materi', `Menambahkan materi baru: ${data.title}`);
    pushNotification('pengumuman', 'Materi E-Learning Baru', `Materi "${data.title}" telah tersedia di Portal E-Learning.`, 'elearning', ['siswa', 'ortu']);
  }, [logEL, pushNotification]);

  const updateMaterial = useCallback((id: string, patch: Partial<Omit<ELMaterial, 'id'>>) => {
    setMaterials(prev => prev.map(m => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const deleteMaterial = useCallback((id: string) => {
    setMaterials(prev => prev.filter(m => m.id !== id));
  }, []);

  const markMaterialRead = useCallback((id: string, userId: string) => {
    setMaterials(prev => prev.map(m => (m.id === id && !m.readByUserIds.includes(userId) ? { ...m, readByUserIds: [...m.readByUserIds, userId] } : m)));
  }, []);

  // --- Videos ---
  const addVideo = useCallback((data: Omit<ELVideo, 'id' | 'createdAt' | 'watchedByUserIds'>) => {
    setVideos(prev => [{ ...data, id: uid('elv'), createdAt: todayISO(), watchedByUserIds: [] }, ...prev]);
    logEL('video', `Menambahkan video: ${data.title}`);
  }, [logEL]);

  const deleteVideo = useCallback((id: string) => {
    setVideos(prev => prev.filter(v => v.id !== id));
  }, []);

  const toggleVideoWatched = useCallback((id: string, userId: string) => {
    setVideos(prev =>
      prev.map(v => {
        if (v.id !== id) return v;
        const done = v.watchedByUserIds.includes(userId);
        return {
          ...v,
          watchedByUserIds: done ? v.watchedByUserIds.filter(x => x !== userId) : [...v.watchedByUserIds, userId],
        };
      })
    );
  }, []);

  // --- Modules & Chapters ---
  const addModule = useCallback((data: Omit<ELModule, 'id' | 'chapters'>) => {
    setModules(prev => [...prev, { ...data, id: uid('elmod'), chapters: [] }]);
    logEL('materi', `Menambahkan modul: ${data.title}`);
  }, [logEL]);

  const addChapter = useCallback((moduleId: string, data: Omit<ELChapter, 'id' | 'order' | 'completedByUserIds'>) => {
    setModules(prev =>
      prev.map(m =>
        m.id === moduleId
          ? {
              ...m,
              chapters: [
                ...m.chapters,
                { ...data, id: uid('elch'), order: m.chapters.length + 1, completedByUserIds: [] },
              ],
            }
          : m
      )
    );
  }, []);

  const toggleChapterDone = useCallback((moduleId: string, chapterId: string, userId: string) => {
    setModules(prev =>
      prev.map(m =>
        m.id === moduleId
          ? {
              ...m,
              chapters: m.chapters.map(ch => {
                if (ch.id !== chapterId) return ch;
                const has = ch.completedByUserIds.includes(userId);
                return {
                  ...ch,
                  completedByUserIds: has ? ch.completedByUserIds.filter(x => x !== userId) : [...ch.completedByUserIds, userId],
                };
              }),
            }
          : m
      )
    );
  }, []);

  const moveChapter = useCallback((moduleId: string, chapterId: string, dir: 'up' | 'down') => {
    setModules(prev =>
      prev.map(m => {
        if (m.id !== moduleId) return m;
        const sorted = [...m.chapters].sort((a, b) => a.order - b.order);
        const idx = sorted.findIndex(c => c.id === chapterId);
        const swap = dir === 'up' ? idx - 1 : idx + 1;
        if (idx < 0 || swap < 0 || swap >= sorted.length) return m;
        const tmp = sorted[idx];
        sorted[idx] = sorted[swap];
        sorted[swap] = tmp;
        return { ...m, chapters: sorted.map((c, i) => ({ ...c, order: i + 1 })) };
      })
    );
  }, []);

  // --- Assignments ---
  const addELAssignment = useCallback((data: Omit<ELAssignment, 'id' | 'createdAt'>) => {
    setAssignments(prev => [{ ...data, id: uid('ela'), createdAt: todayISO() }, ...prev]);
    logEL('tugas', `Membuat tugas online: ${data.title}`);
    pushNotification('nilai', 'Tugas Online Baru', `"${data.title}" (${data.subject}) — batas ${data.dueDate}.`, 'elearning', ['siswa', 'ortu']);
  }, [logEL, pushNotification]);

  const deleteELAssignment = useCallback((id: string) => {
    setAssignments(prev => prev.filter(a => a.id !== id));
  }, []);

  const submitAssignment = useCallback((data: Omit<ELSubmission, 'id' | 'submittedAt' | 'status'>) => {
    const task = assignments.find(a => a.id === data.assignmentId);
    const today = todayISO();
    const isLate = task ? today > task.dueDate : false;
    setSubmissions(prev => [
      {
        ...data,
        id: uid('elsub'),
        submittedAt: today,
        status: isLate ? 'Terlambat' : 'Sudah dikumpulkan',
      },
      ...prev.filter(s => !(s.assignmentId === data.assignmentId && s.studentId === data.studentId)),
    ]);
    logEL('tugas', `${data.studentName} mengumpulkan tugas "${task?.title || ''}"`);
  }, [assignments, logEL]);

  const gradeSubmission = useCallback((submissionId: string, score: number, feedback: string, syncToMainReport: boolean) => {
    const clamped = Math.max(0, Math.min(100, Math.round(score)));
    const target = submissions.find(s => s.id === submissionId);
    const task = target ? assignments.find(a => a.id === target.assignmentId) : undefined;
    setSubmissions(prev =>
      prev.map(s =>
        s.id === submissionId
          ? { ...s, score: clamped, feedback, status: 'Dinilai', syncedToReport: syncToMainReport || s.syncedToReport }
          : s
      )
    );
    if (target && task) {
      logEL('tugas', `Menilai tugas ${target.studentName}: ${clamped}/100`);
      pushNotification('nilai', 'Nilai Tugas Keluar', `Nilai untuk "${task.title}" (${target.studentName}) adalah ${clamped}.`, 'elearning', ['siswa', 'ortu']);
      if (syncToMainReport) {
        saveGrade({
          studentId: target.studentId,
          subject: task.subject,
          uh: clamped,
          uts: Math.max(70, clamped - 3),
          uas: Math.max(72, clamped - 2),
          academicYear: activeAcademicYear.year,
          semester: activeAcademicYear.semester,
        });
      }
    }
  }, [submissions, assignments, logEL, pushNotification, saveGrade, activeAcademicYear]);

  // --- Exams & Question Bank ---
  const addELExam = useCallback((data: Omit<ELExam, 'id'>) => {
    setExams(prev => [{ ...data, id: uid('elex') }, ...prev]);
    logEL('ujian', `Menjadwalkan ujian online: ${data.title}`);
    pushNotification('kalender', 'Jadwal Ujian Online Baru', `${data.title} (${data.subject}) pada ${data.date} pukul ${data.startTime}.`, 'elearning', ['siswa', 'ortu']);
  }, [logEL, pushNotification]);

  const deleteELExam = useCallback((id: string) => {
    setExams(prev => prev.filter(e => e.id !== id));
  }, []);

  const submitExamAttempt = useCallback((attempt: Omit<ELExamAttempt, 'id' | 'submittedAt'>) => {
    setExamAttempts(prev => [{ ...attempt, id: uid('elattm'), submittedAt: new Date().toISOString() }, ...prev]);
    logEL('ujian', `${attempt.studentName} menyelesaikan ujian (Skor ${attempt.score})`);
  }, [logEL]);

  const addELBankQuestion = useCallback((data: Omit<ELBankQuestion, 'id'>) => {
    setElBankQuestions(prev => [{ ...data, id: uid('elbq') }, ...prev]);
  }, []);

  const deleteELBankQuestion = useCallback((id: string) => {
    setElBankQuestions(prev => prev.filter(q => q.id !== id));
  }, []);

  // --- Forum ---
  const addForumPost = useCallback((data: Omit<ELForumPost, 'id' | 'createdAt' | 'replies'>) => {
    setForumPosts(prev => [{ ...data, id: uid('elf'), createdAt: new Date().toISOString(), replies: [] }, ...prev]);
    logEL('forum', `${data.authorName} membuat diskusi: ${data.title}`);
  }, [logEL]);

  const addForumReply = useCallback((postId: string, text: string) => {
    const post = forumPosts.find(p => p.id === postId);
    setForumPosts(prev =>
      prev.map(p =>
        p.id === postId
          ? {
              ...p,
              replies: [
                ...p.replies,
                {
                  id: uid('elfr'),
                  authorId: currentUser?.id || 'u',
                  authorName: currentUser?.name || 'Pengguna',
                  authorRole: currentUser?.role || 'siswa',
                  text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : p
      )
    );
    if (post) {
      logEL('forum', `Membalas diskusi "${post.title}"`);
      pushNotification('pesan', 'Balasan Forum E-Learning', `${currentUser?.name || 'Pengguna'} membalas "${post.title}".`, 'elearning');
    }
  }, [forumPosts, currentUser, logEL, pushNotification]);

  const deleteForumReply = useCallback((postId: string, replyId: string) => {
    setForumPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, replies: p.replies.filter(r => r.id !== replyId) } : p))
    );
  }, []);

  const deleteForumPost = useCallback((postId: string) => {
    setForumPosts(prev => prev.filter(p => p.id !== postId));
  }, []);

  // --- Attendance ---
  const openAttendanceSession = useCallback((courseId: string, title: string, date: string) => {
    setAttendanceSessions(prev => [{ id: uid('elatt'), courseId, title, date, isOpen: true, entries: [] }, ...prev]);
    logEL('absensi', `Membuka sesi absensi: ${title}`);
  }, [logEL]);

  const toggleAttendanceSession = useCallback((sessionId: string) => {
    setAttendanceSessions(prev => prev.map(s => (s.id === sessionId ? { ...s, isOpen: !s.isOpen } : s)));
  }, []);

  const checkInAttendance = useCallback((sessionId: string, studentId: string, studentName: string, status: 'Hadir' | 'Izin' | 'Alpa') => {
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setAttendanceSessions(prev =>
      prev.map(s =>
        s.id === sessionId
          ? {
              ...s,
              entries: [
                ...s.entries.filter(e => e.studentId !== studentId),
                { studentId, studentName, status, checkedAt: nowTime },
              ],
            }
          : s
      )
    );
    logEL('absensi', `${studentName} absen (${status}) pada sesi pembelajaran`);
  }, [logEL]);

  const syncAttendanceToSchool = useCallback((sessionId: string) => {
    const sess = attendanceSessions.find(s => s.id === sessionId);
    if (!sess) return;
    const course = courses.find(c => c.id === sess.courseId);
    const className = course?.className || students[0]?.class || '7A';
    const updates: Record<string, 'Hadir' | 'Izin' | 'Sakit' | 'Alpa'> = {};
    sess.entries.forEach(e => { updates[e.studentId] = e.status; });
    saveAttendance(sess.date, className, updates);
    setAttendanceSessions(prev => prev.map(s => (s.id === sessionId ? { ...s, syncedToSchool: true } : s)));
    logEL('absensi', `Sinkronisasi absensi "${sess.title}" ke Absensi Sekolah`);
  }, [attendanceSessions, courses, students, saveAttendance, logEL]);

  // --- Live Schedules ---
  const addLiveSchedule = useCallback((data: Omit<ELLiveSchedule, 'id'>) => {
    setLiveSchedules(prev => [{ ...data, id: uid('elsch') }, ...prev]);
    pushNotification('kalender', 'Jadwal Kelas Online', `${data.subject}: ${data.topic} (${data.date} ${data.time}).`, 'elearning', ['siswa', 'ortu']);
  }, [pushNotification]);

  const updateScheduleStatus = useCallback((id: string, status: ELLiveSchedule['status']) => {
    setLiveSchedules(prev => prev.map(s => (s.id === id ? { ...s, status } : s)));
  }, []);

  const remindLiveSchedule = useCallback((id: string) => {
    const sch = liveSchedules.find(s => s.id === id);
    if (!sch) return;
    setLiveSchedules(prev => prev.map(s => (s.id === id ? { ...s, reminded: true } : s)));
    pushNotification('kalender', 'Pengingat Kelas Online', `Jangan lupa "${sch.topic}" (${sch.subject}) pukul ${sch.time} pada ${sch.date}.`, 'elearning');
  }, [liveSchedules, pushNotification]);

  // --- E-Books ---
  const addEbook = useCallback((data: Omit<ELEbook, 'id'>) => {
    setEbooks(prev => [{ ...data, id: uid('eleb') }, ...prev]);
  }, []);

  const deleteEbook = useCallback((id: string) => {
    setEbooks(prev => prev.filter(e => e.id !== id));
  }, []);

  // --- Certificates ---
  const generateELCertificate = useCallback((studentId: string, studentName: string, subject: string, moduleTitle: string) => {
    const exists = elCertificates.some(c => c.studentId === studentId && c.moduleTitle === moduleTitle);
    if (exists) return;
    const certNumber = `LMS/${new Date().getFullYear()}/${String(elCertificates.length + 1).padStart(3, '0')}/SMPN1`;
    const date = todayISO();
    setElCertificates(prev => [
      { id: uid('elcert'), certNumber, studentId, studentName, subject, moduleTitle, completedAt: date },
      ...prev,
    ]);
    addCertificate({
      certNumber,
      type: 'Prestasi Siswa',
      recipientName: studentName,
      eventName: `Penyelesaian ${moduleTitle} (${subject})`,
      date,
      description: 'Telah menyelesaikan seluruh bab dan evaluasi pembelajaran digital di Portal E-Learning SMP Negeri 1.',
      principalName: 'Drs. H. Ahmad Suryadi, M.Pd.',
    });
    logEL('sertifikat', `${studentName} meraih sertifikat "${moduleTitle}"`);
    pushNotification('pengumuman', 'Sertifikat Pembelajaran Terbit', `${studentName} berhasil meraih sertifikat "${moduleTitle}".`, 'elearning');
  }, [elCertificates, addCertificate, logEL, pushNotification]);

  return (
    <ELearningContext.Provider
      value={{
        activePage, setActivePage,
        globalSearch, setGlobalSearch,
        courses, materials, videos, modules, assignments, submissions,
        exams, examAttempts, elBankQuestions, forumPosts,
        attendanceSessions, liveSchedules, ebooks, elCertificates, elActivities,
        addCourse, deleteCourse,
        addMaterial, updateMaterial, deleteMaterial, markMaterialRead,
        addVideo, deleteVideo, toggleVideoWatched,
        addModule, addChapter, toggleChapterDone, moveChapter,
        addELAssignment, deleteELAssignment, submitAssignment, gradeSubmission,
        addELExam, deleteELExam, submitExamAttempt, addELBankQuestion, deleteELBankQuestion,
        addForumPost, addForumReply, deleteForumReply, deleteForumPost,
        openAttendanceSession, toggleAttendanceSession, checkInAttendance, syncAttendanceToSchool,
        addLiveSchedule, updateScheduleStatus, remindLiveSchedule,
        addEbook, deleteEbook,
        generateELCertificate,
      }}
    >
      {children}
    </ELearningContext.Provider>
  );
}

export function useELearning() {
  const ctx = useContext(ELearningContext);
  if (!ctx) throw new Error('useELearning harus digunakan di dalam ELearningProvider');
  return ctx;
}
