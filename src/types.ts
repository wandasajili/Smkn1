// Core Types for SI Sekolah SMP Negeri 1

export type ClassName = string;

export type Subject = string;

export type UserRole = 'admin' | 'guru' | 'siswa' | 'ortu';

export type ModuleId =
  | 'dashboard'
  | 'profil'
  | 'favorit'
  | 'kelas'
  | 'mapel'
  | 'tahun_ajaran'
  | 'siswa'
  | 'guru'
  | 'jadwal'
  | 'absensi'
  | 'nilai'
  | 'tugas'
  | 'ujian'
  | 'prestasi'
  | 'kedisiplinan'
  | 'bk'
  | 'ekskul'
  | 'kalender'
  | 'pengumuman'
  | 'perpus'
  | 'kuis'
  | 'portal'
  | 'pesan'
  | 'ppdb'
  | 'surat'
  | 'fasilitas'
  | 'spp'
  | 'saran'
  | 'dokumen'
  | 'laporan'
  | 'akun'
  | 'aktivitas'
  | 'tampilan'
  | 'bantuan'
  | 'asisten'
  | 'analitik_siswa'
  | 'monitor_absensi'
  | 'kartu_siswa'
  | 'kartu_guru'
  | 'sertifikat'
  | 'kegiatan'
  | 'buku_tamu'
  | 'inventaris'
  | 'papan_pengumuman'
  | 'kenaikan_kelas'
  | 'alumni'
  | 'mutasi_siswa'
  | 'ruang_kelas'
  | 'pinjam_fasilitas'
  | 'remedial'
  | 'bank_soal'
  | 'survei'
  | 'perkembangan_siswa'
  | 'konsultasi_guru'
  | 'profil_saya'
  | 'kesehatan_sistem'
  | 'pusat_cetak'
  | 'ai_assistant'
  | 'executive_dashboard'
  | 'command_center'
  | 'elearning';

export type AccentColor = 'blue' | 'indigo' | 'emerald' | 'teal' | 'rose' | 'amber';
export type FontSizeOption = 'small' | 'normal' | 'large';
export type DensityOption = 'comfortable' | 'compact';

export interface AppearanceSettings {
  accentColor: AccentColor;
  fontSize: FontSizeOption;
  density: DensityOption;
  sidebarCollapsed: boolean;
  animationsEnabled: boolean;
}

export type DashboardWidgetId =
  | 'kpi'
  | 'favorites'
  | 'grades_attendance'
  | 'schedule'
  | 'news'
  | 'activity';

export interface DashboardLayout {
  order: DashboardWidgetId[];
  hidden: DashboardWidgetId[];
}

export interface SchoolClass {
  id: string;
  name: string;
  gradeLevel: 7 | 8 | 9;
  homeroomTeacherId?: string;
  capacity: number;
  room?: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  code: string;
  teacherId?: string;
  hoursPerWeek: number;
  kkm: number;
}

export interface AcademicYear {
  id: string;
  year: string; // e.g. "2026/2027"
  semester: 'Ganjil' | 'Genap';
  isActive: boolean;
  isArchived: boolean;
  startDate: string;
  endDate: string;
}

export interface Extracurricular {
  id: string;
  name: string;
  category: 'Wajib' | 'Olahraga' | 'Seni' | 'Sains' | 'Sosial';
  coachName: string;
  schedule: string;
  location: string;
  description: string;
  members: Array<{ studentId: string; status: 'Aktif' | 'Nonaktif'; joinedAt: string }>;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  className: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  createdBy: string;
  createdAt: string;
  completedByStudentIds: string[];
}

export interface ExamSchedule {
  id: string;
  type: 'UTS' | 'UAS' | 'Praktik';
  subject: string;
  className: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  room: string;
  supervisor?: string;
}

export interface Achievement {
  id: string;
  studentId: string;
  title: string;
  category: 'Akademik' | 'Nonakademik';
  competitionType: string;
  level: 'Sekolah' | 'Kecamatan' | 'Kota/Kabupaten' | 'Provinsi' | 'Nasional';
  rank: string;
  date: string;
  photoDataUrl?: string;
  notes?: string;
}

export interface ViolationRecord {
  id: string;
  studentId: string;
  type: 'Keterlambatan' | 'Pelanggaran Tata Tertib' | 'Kerapian' | 'Ketidakhadiran';
  description: string;
  points: number;
  date: string;
  followUp: string;
  reportedBy: string;
}

export interface CounselingRecord {
  id: string;
  studentId: string;
  counselorName: string;
  date: string;
  time: string;
  topic: string;
  status: 'Terjadwal' | 'Selesai' | 'Dibatalkan';
  followUp: string;
  confidentialNotes: string; // Restricted to admin & guru BK
  isSensitive: boolean;
}

export interface PPDBApplication {
  id: string;
  regNumber: string;
  fullName: string;
  birthPlace: string;
  birthDate: string;
  address: string;
  parentName: string;
  originSchool: string;
  phone: string;
  documentName?: string;
  documentSize?: string;
  status: 'Menunggu' | 'Diterima' | 'Ditolak';
  submittedAt: string;
  notes?: string;
}

export interface LetterRequest {
  id: string;
  requestNumber: string;
  studentId: string;
  type:
    | 'Surat Keterangan Siswa Aktif'
    | 'Surat Izin Tidak Masuk Sekolah'
    | 'Surat Keterangan Berkelakuan Baik'
    | 'Surat Pengantar';
  purpose: string;
  dateNeeded: string;
  status: 'Menunggu' | 'Disetujui' | 'Ditolak';
  submittedBy: string;
  submittedAt: string;
  adminNote?: string;
}

export interface FacilityItem {
  id: string;
  name: string;
  category: 'Ruang Kelas' | 'Laboratorium' | 'Perpustakaan' | 'Kantor' | 'Kesehatan' | 'Olahraga';
  condition: 'Baik' | 'Perlu Perbaikan' | 'Rusak';
  capacity: string;
  location: string;
  description: string;
  photoUrl?: string;
}

export interface SPPPayment {
  id: string;
  receiptNo: string;
  studentId: string;
  month: string; // e.g. "Januari"
  year: number;
  amount: number;
  status: 'Belum Lunas' | 'Lunas';
  paidAt?: string;
  method?: string;
}

export interface SuggestionItem {
  id: string;
  senderName: string;
  senderRole: UserRole;
  category: 'Fasilitas' | 'Akademik' | 'Layanan' | 'Kegiatan' | 'Lainnya';
  message: string;
  status: 'Menunggu' | 'Diproses' | 'Selesai';
  adminReply?: string;
  createdAt: string;
}

export interface SchoolDocument {
  id: string;
  title: string;
  category: 'Tata Tertib' | 'Kalender' | 'Panduan' | 'Formulir';
  version: string;
  updatedAt: string;
  description: string;
  content: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  time?: string;
  location: string;
  pic: string;
  category: 'Ujian' | 'Libur' | 'Ekstrakurikuler' | 'Rapat';
  status: 'Mendatang' | 'Berlangsung' | 'Selesai' | 'Dibatalkan';
  description: string;
  calendarEventId?: string;
}

export interface GuestBookEntry {
  id: string;
  visitorName: string;
  institution: string;
  purpose: string;
  hostName: string;
  arrivalDate: string;
  arrivalTime: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: 'Elektronik' | 'Furnitur' | 'Laboratorium' | 'Olahraga' | 'Lainnya';
  quantity: number;
  condition: string;
  location: string;
  status: 'Baik' | 'Rusak' | 'Dalam Perbaikan';
  notes?: string;
}

export interface CertificateRecord {
  id: string;
  certNumber: string;
  type: 'Prestasi Siswa' | 'Keikutsertaan Kegiatan' | 'Penghargaan';
  recipientName: string;
  eventName: string;
  date: string;
  description?: string;
  principalName: string;
}

export interface AnnouncementBoardItem {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  deadlineDate?: string;
  isPriority: boolean;
  category: 'Akademik' | 'Kegiatan' | 'Penting' | 'Umum';
  author: string;
}

export interface PromotionHistory {
  id: string;
  date: string;
  sourceClass: string;
  targetClass: string; // e.g. "8A" or "LULUS (Alumni)"
  promotedNames: string[];
  retainedNames: string[];
  processedBy: string;
}

export interface AlumniRecord {
  id: string;
  name: string;
  nis?: string;
  graduationYear: number;
  lastClass: string;
  contact: string;
  status: string; // e.g. "SMA Negeri 1 / Kuliah / Bekerja"
  notes?: string;
}

export interface StudentTransfer {
  id: string;
  studentName: string;
  nis?: string;
  type: 'Pindah Masuk' | 'Pindah Keluar';
  date: string;
  schoolName: string; // sekolah asal atau tujuan
  reason: string;
  targetClass?: string;
  status: 'Menunggu' | 'Disetujui' | 'Ditolak';
}

export interface ClassroomRecord {
  id: string;
  code: string;
  name: string;
  capacity: number;
  building: string;
  floor: string;
  status: 'Tersedia' | 'Digunakan' | 'Perawatan';
  facilities: string;
}

export interface FacilityLoan {
  id: string;
  itemName: string;
  category: 'Proyektor' | 'Laptop' | 'Ruang Rapat' | 'Lainnya';
  borrowerName: string;
  borrowDate: string;
  returnDate: string;
  status: 'Dipinjam' | 'Dikembalikan' | 'Terlambat';
  notes?: string;
}

export interface RemedialRecord {
  id: string;
  studentId: string;
  subject: string;
  originalScore: number;
  kkm: number;
  scheduleDate: string;
  remedialScore?: number;
  status: 'Belum Selesai' | 'Selesai';
  notes?: string;
}

export interface BankQuestion {
  id: string;
  subject: string;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  createdBy: string;
}

export interface SurveyResponse {
  id: string;
  category: 'Pembelajaran' | 'Fasilitas' | 'Administrasi';
  rating: number; // 1–5
  comment: string;
  respondentName: string;
  isAnonymous: boolean;
  role: UserRole;
  createdAt: string;
}

export interface StudentProgressNote {
  id: string;
  studentId: string;
  semester: string;
  academicNote: string;
  nonAcademicNote: string;
  disciplineNote: string;
  homeroomNote: string;
  recommendation: string;
  updatedAt: string;
}

export interface TeacherConsultation {
  id: string;
  parentUserId: string;
  parentName: string;
  studentName: string;
  teacherId: string;
  date: string;
  time: string;
  purpose: string;
  status: 'Menunggu' | 'Disetujui' | 'Ditolak';
  teacherNote?: string;
}

export interface NotificationPreferences {
  announcements: boolean;
  grades: boolean;
  attendance: boolean;
  messages: boolean;
}

export type AccountStatus = 'Aktif' | 'Nonaktif' | 'Menunggu Aktivasi';

export interface UserAccount {
  id: string;
  username: string;
  password: string; // Simulasi demo localStorage saja
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  status?: AccountStatus;
  linkedStudentId?: string;
  linkedStudentIds?: string[]; // Mendukung orang tua dengan banyak anak (Fitur 112)
  linkedTeacherId?: string;
  nip?: string;
  subject?: string;
  nis?: string;
  nisn?: string;
  gender?: 'L' | 'P';
  className?: string;
  homeroomTeacher?: string;
  childName?: string;
  childNis?: string;
  familyRelation?: 'Ayah' | 'Ibu' | 'Wali';
  mustChangePassword?: boolean;
  lastLoginAt?: string;
  phone?: string;
  address?: string;
  photoUrl?: string;
  notifPrefs?: NotificationPreferences;
  createdAt: string;
}

export interface Student {
  id: string;
  nis: string;
  name: string;
  class: ClassName;
  gender: 'L' | 'P';
  phone?: string;
  address?: string;
  parentName?: string;
  parentPhone?: string;
  photoUrl?: string;
}

export interface Teacher {
  id: string;
  nip: string;
  name: string;
  subject: Subject;
  classesTaught: ClassName[];
  homeroomClass?: ClassName;
  phone?: string;
  email?: string;
  photoUrl?: string;
}

export interface ScheduleSlot {
  id: string;
  className: ClassName;
  day: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  hour: number;
  subject: Subject;
  teacherId: string;
  room?: string;
}

export type AttendanceStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alpa';

export interface AttendanceRecord {
  date: string;
  records: Record<string, AttendanceStatus>;
}

export interface GradeRecord {
  studentId: string;
  subject: Subject;
  uh: number;
  uts: number;
  uas: number;
  academicYear?: string; // e.g. "2025/2026"
  semester?: 'Ganjil' | 'Genap';
  updatedAt?: string;
}

export type NewsCategory = 'Akademik' | 'Ekstrakurikuler' | 'Prestasi' | 'Umum';

export interface News {
  id: string;
  title: string;
  category: NewsCategory;
  content: string;
  date: string;
  author?: string;
  accentColor?: string;
}

export type BookCategory = 'Fiksi' | 'Sains' | 'Sejarah' | 'Pelajaran';

export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
  category: BookCategory;
  stock: number;
  totalStock: number;
  isbn?: string;
  coverColor: string;
}

export interface LoanRecord {
  id: string;
  bookId: string;
  studentId: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'Dipinjam' | 'Dikembalikan';
}

export type Difficulty = 'Mudah' | 'Sedang' | 'Sulit';

export interface QuizQuestion {
  id: number;
  subject: string;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizHistoryItem {
  id: string;
  userId: string;
  userName: string;
  subject: string;
  difficulty: Difficulty;
  score: number;
  correctCount: number;
  totalQuestions: number;
  date: string;
}

export type CalendarCategory = 'Ujian' | 'Libur' | 'Ekstrakurikuler' | 'Rapat';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  category: CalendarCategory;
  description: string;
  location?: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface ChatThread {
  id: string;
  studentId: string;
  parentUserId: string;
  parentName: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  updatedAt: string;
}

export type NotificationType = 'pengumuman' | 'perpustakaan' | 'nilai' | 'pesan' | 'kalender';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetModule: ModuleId;
  targetRoles?: UserRole[];
  targetUserIds?: string[];
}

export type ActivityAction =
  | 'Login'
  | 'Logout'
  | 'Tambah'
  | 'Edit'
  | 'Hapus'
  | 'Pinjam'
  | 'Kembali'
  | 'Backup'
  | 'Restore'
  | 'Reset';

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: ActivityAction;
  module: string;
  description: string;
  timestamp: string;
}

export interface UserBookmarks {
  menuIds: ModuleId[];
  newsIds: string[];
  bookIds: string[];
}

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface AppDataSnapshot {
  version: number;
  exportedAt: string;
  data: {
    users: UserAccount[];
    students: Student[];
    teachers: Teacher[];
    schoolClasses?: SchoolClass[];
    subjectItems?: SubjectItem[];
    academicYears?: AcademicYear[];
    extracurriculars?: Extracurricular[];
    assignments?: Assignment[];
    exams?: ExamSchedule[];
    achievements?: Achievement[];
    violations?: ViolationRecord[];
    counselingRecords?: CounselingRecord[];
    ppdbApplications?: PPDBApplication[];
    letterRequests?: LetterRequest[];
    facilities?: FacilityItem[];
    sppPayments?: SPPPayment[];
    suggestions?: SuggestionItem[];
    documents?: SchoolDocument[];
    schedules: ScheduleSlot[];
    attendances: AttendanceRecord[];
    grades: GradeRecord[];
    news: News[];
    books: Book[];
    loans: LoanRecord[];
    calendarEvents: CalendarEvent[];
    chatThreads: ChatThread[];
    chatMessages: ChatMessage[];
    notifications: NotificationItem[];
    activityLogs: ActivityLog[];
    quizHistory: QuizHistoryItem[];
    schoolEvents?: SchoolEvent[];
    guestBookEntries?: GuestBookEntry[];
    inventoryItems?: InventoryItem[];
    certificates?: CertificateRecord[];
    announcementBoard?: AnnouncementBoardItem[];
    promotionHistory?: PromotionHistory[];
    alumniRecords?: AlumniRecord[];
    studentTransfers?: StudentTransfer[];
    classrooms?: ClassroomRecord[];
    facilityLoans?: FacilityLoan[];
    remedialRecords?: RemedialRecord[];
    bankQuestions?: BankQuestion[];
    surveyResponses?: SurveyResponse[];
    progressNotes?: StudentProgressNote[];
    consultations?: TeacherConsultation[];
  };
}
