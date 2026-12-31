// Dedicated E-Learning (LMS) Types — Features 86–105

export type ELPageId =
  | 'dashboard'
  | 'guru_dashboard'
  | 'ortu_dashboard'
  | 'kelas'
  | 'materi'
  | 'video'
  | 'modul'
  | 'tugas'
  | 'ujian'
  | 'bank_soal'
  | 'forum'
  | 'absensi'
  | 'jadwal'
  | 'ebook'
  | 'progress'
  | 'sertifikat'
  | 'kalender';

export interface ELAttachment {
  name: string;
  size: string;
  dataUrl?: string; // stored only for small local files (<= 500 KB)
}

export interface ELCourse {
  id: string;
  subject: string;
  gradeLevel: 7 | 8 | 9;
  className: string; // e.g. "7A", "8A", "9A" or "7"
  teacherName: string;
  description: string;
  semester: 'Ganjil' | 'Genap';
  academicYear: string;
  gradient: string; // tailwind gradient class
}

export interface ELMaterial {
  id: string;
  courseId: string;
  title: string;
  description: string;
  content: string;
  category: 'Teks' | 'PDF' | 'Presentasi' | 'Rangkuman';
  attachment?: ELAttachment;
  createdBy: string;
  createdAt: string;
  readByUserIds: string[];
}

export interface ELVideo {
  id: string;
  courseId: string;
  subject: string;
  chapterTitle: string;
  title: string;
  url: string;
  duration: string;
  thumbnailGradient: string;
  watchedByUserIds: string[];
  createdAt: string;
}

export interface ELChapter {
  id: string;
  title: string;
  summary: string;
  order: number;
  durationMinutes: number;
  completedByUserIds: string[];
}

export interface ELModule {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  chapters: ELChapter[];
}

export interface ELAssignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  subject: string;
  targetClass: string;
  dueDate: string; // YYYY-MM-DD
  createdBy: string;
  createdAt: string;
}

export interface ELSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentNis: string;
  answerText: string;
  attachment?: ELAttachment;
  submittedAt: string;
  score?: number;
  feedback?: string;
  status: 'Sudah dikumpulkan' | 'Terlambat' | 'Dinilai';
  syncedToReport?: boolean;
}

export interface ELExamQuestion {
  id: string;
  type: 'pg' | 'tf'; // pilihan ganda / benar-salah
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface ELExam {
  id: string;
  courseId: string;
  title: string;
  subject: string;
  targetClass: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  questions: ELExamQuestion[];
  createdBy: string;
}

export interface ELExamAttempt {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  answers: Record<string, number>;
  score: number;
  correctCount: number;
  totalQuestions: number;
  submittedAt: string;
}

export interface ELBankQuestion {
  id: string;
  subject: string;
  difficulty: 'Mudah' | 'Sedang' | 'Sulit';
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  createdBy: string;
}

export interface ELForumReply {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  text: string;
  createdAt: string;
}

export interface ELForumPost {
  id: string;
  courseId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  title: string;
  content: string;
  createdAt: string;
  replies: ELForumReply[];
}

export interface ELAttendanceEntry {
  studentId: string;
  studentName: string;
  status: 'Hadir' | 'Izin' | 'Alpa';
  checkedAt: string;
}

export interface ELAttendanceSession {
  id: string;
  courseId: string;
  title: string;
  date: string;
  isOpen: boolean;
  entries: ELAttendanceEntry[];
  syncedToSchool?: boolean;
}

export interface ELLiveSchedule {
  id: string;
  courseId: string;
  subject: string;
  topic: string;
  teacherName: string;
  targetClass: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: 'Akan Datang' | 'Berlangsung' | 'Selesai';
  reminded?: boolean;
}

export interface ELEbook {
  id: string;
  subject: string;
  title: string;
  author: string;
  year: number;
  description: string;
  coverGradient: string;
  contentPreview: string;
  externalLink?: string;
  attachment?: ELAttachment;
}

export interface ELCertificate {
  id: string;
  certNumber: string;
  studentId: string;
  studentName: string;
  subject: string;
  moduleTitle: string;
  completedAt: string;
}

export interface ELActivity {
  id: string;
  actorName: string;
  category: 'materi' | 'video' | 'tugas' | 'ujian' | 'forum' | 'absensi' | 'sertifikat';
  description: string;
  timestamp: string;
}
