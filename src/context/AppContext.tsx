import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  AcademicYear,
  Achievement,
  ActivityAction,
  ActivityLog,
  AppDataSnapshot,
  AppearanceSettings,
  Assignment,
  AttendanceRecord,
  AttendanceStatus,
  Book,
  CalendarEvent,
  ChatMessage,
  ChatThread,
  ClassName,
  CounselingRecord,
  DashboardLayout,
  ExamSchedule,
  Extracurricular,
  FacilityItem,
  GradeRecord,
  LetterRequest,
  LoanRecord,
  ModuleId,
  News,
  NotificationItem,
  NotificationType,
  PPDBApplication,
  QuizHistoryItem,
  ScheduleSlot,
  SchoolClass,
  SchoolDocument,
  SPPPayment,
  Student,
  SubjectItem,
  SuggestionItem,
  Teacher,
  UserAccount,
  UserBookmarks,
  UserRole,
  ViolationRecord,
  SchoolEvent,
  GuestBookEntry,
  InventoryItem,
  CertificateRecord,
  AnnouncementBoardItem,
  PromotionHistory,
  AlumniRecord,
  StudentTransfer,
  ClassroomRecord,
  FacilityLoan,
  RemedialRecord,
  BankQuestion,
  SurveyResponse,
  StudentProgressNote,
  TeacherConsultation,
  NotificationPreferences,
} from '../types';
import {
  INITIAL_ACADEMIC_YEARS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCES,
  INITIAL_BOOKS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHAT_THREADS,
  INITIAL_COUNSELING,
  INITIAL_DOCUMENTS,
  INITIAL_EXAMS,
  INITIAL_EXTRACURRICULARS,
  INITIAL_FACILITIES,
  INITIAL_GRADES,
  INITIAL_LETTERS,
  INITIAL_LOANS,
  INITIAL_NEWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PPDB,
  INITIAL_QUIZ_HISTORY,
  INITIAL_SCHEDULES,
  INITIAL_SCHOOL_CLASSES,
  INITIAL_SPP_PAYMENTS,
  INITIAL_STUDENTS,
  INITIAL_SUBJECT_ITEMS,
  INITIAL_SUGGESTIONS,
  INITIAL_TEACHERS,
  INITIAL_USERS,
  INITIAL_VIOLATIONS,
  INITIAL_SCHOOL_EVENTS,
  INITIAL_GUEST_BOOK,
  INITIAL_INVENTORY,
  INITIAL_CERTIFICATES,
  INITIAL_ANNOUNCEMENT_BOARD,
  INITIAL_PROMOTION_HISTORY,
  INITIAL_ALUMNI,
  INITIAL_TRANSFERS,
  INITIAL_CLASSROOMS,
  INITIAL_FACILITY_LOANS,
  INITIAL_REMEDIAL,
  INITIAL_BANK_QUESTIONS,
  INITIAL_SURVEYS,
  INITIAL_PROGRESS_NOTES,
  INITIAL_CONSULTATIONS,
} from '../data/mockData';
import { AppLanguage } from '../utils/i18n';
import { todayISO, uid } from '../utils/helpers';

const STORAGE_KEYS = {
  theme: 'smpn1_theme',
  currentUserId: 'smpn1_current_user_id',
  loginAttempts: 'smpn1_login_attempts',
  lockoutUntil: 'smpn1_lockout_until',
  bookmarks: 'smpn1_bookmarks',
  appearance: 'smpn1_appearance',
  dashboardLayout: 'smpn1_dashboard_layout',
  users: 'smpn1_users',
  students: 'smpn1_students',
  teachers: 'smpn1_teachers',
  schoolClasses: 'smpn1_classes',
  subjectItems: 'smpn1_subjects',
  academicYears: 'smpn1_academic_years',
  extracurriculars: 'smpn1_extracurriculars',
  assignments: 'smpn1_assignments',
  exams: 'smpn1_exams',
  achievements: 'smpn1_achievements',
  violations: 'smpn1_violations',
  counselingRecords: 'smpn1_counseling',
  ppdbApplications: 'smpn1_ppdb',
  letterRequests: 'smpn1_letters',
  facilities: 'smpn1_facilities',
  sppPayments: 'smpn1_spp',
  suggestions: 'smpn1_suggestions',
  documents: 'smpn1_documents',
  schedules: 'smpn1_schedules',
  attendances: 'smpn1_attendances',
  grades: 'smpn1_grades',
  news: 'smpn1_news',
  books: 'smpn1_books',
  loans: 'smpn1_loans',
  calendarEvents: 'smpn1_calendar_events',
  chatThreads: 'smpn1_chat_threads',
  chatMessages: 'smpn1_chat_messages',
  notifications: 'smpn1_notifications',
  activityLogs: 'smpn1_activity_logs',
  quizHistory: 'smpn1_quiz_history',
  schoolEvents: 'smpn1_school_events',
  guestBookEntries: 'smpn1_guest_book',
  inventoryItems: 'smpn1_inventory',
  certificates: 'smpn1_certificates',
  announcementBoard: 'smpn1_announcement_board',
  promotionHistory: 'smpn1_promotion_history',
  alumniRecords: 'smpn1_alumni',
  studentTransfers: 'smpn1_transfers',
  classrooms: 'smpn1_classrooms',
  facilityLoans: 'smpn1_facility_loans',
  remedialRecords: 'smpn1_remedial',
  bankQuestions: 'smpn1_bank_questions',
  surveyResponses: 'smpn1_surveys',
  progressNotes: 'smpn1_progress_notes',
  consultations: 'smpn1_consultations',
  language: 'smpn1_lang',
  onboardingDone: 'smpn1_onboarding_done',
  lastBackupAt: 'smpn1_last_backup',
} as const;

export type ResettableModule =
  | 'students'
  | 'teachers'
  | 'schoolClasses'
  | 'subjectItems'
  | 'academicYears'
  | 'extracurriculars'
  | 'assignments'
  | 'exams'
  | 'achievements'
  | 'violations'
  | 'counselingRecords'
  | 'ppdbApplications'
  | 'letterRequests'
  | 'facilities'
  | 'sppPayments'
  | 'suggestions'
  | 'documents'
  | 'schedules'
  | 'attendances'
  | 'grades'
  | 'news'
  | 'books'
  | 'loans'
  | 'calendarEvents'
  | 'chat'
  | 'notifications'
  | 'activityLogs'
  | 'users'
  | 'quizHistory'
  | 'schoolEvents'
  | 'guestBookEntries'
  | 'inventoryItems'
  | 'certificates'
  | 'announcementBoard'
  | 'promotionHistory'
  | 'alumniRecords'
  | 'studentTransfers'
  | 'classrooms'
  | 'facilityLoans'
  | 'remedialRecords'
  | 'bankQuestions'
  | 'surveyResponses'
  | 'progressNotes'
  | 'consultations';

export const ROLE_ALLOWED_MODULES: Record<UserRole, ModuleId[]> = {
  admin: [
    'dashboard', 'elearning', 'executive_dashboard', 'command_center', 'ai_assistant', 'profil', 'favorit', 'asisten', 'papan_pengumuman',
    'kelas', 'mapel', 'tahun_ajaran', 'siswa', 'guru', 'inventaris', 'buku_tamu',
    'kenaikan_kelas', 'alumni', 'mutasi_siswa', 'ruang_kelas', 'pinjam_fasilitas',
    'jadwal', 'absensi', 'nilai', 'tugas', 'ujian', 'prestasi', 'kedisiplinan', 'bk', 'ekskul', 'kalender',
    'analitik_siswa', 'monitor_absensi', 'kegiatan', 'remedial', 'bank_soal', 'perkembangan_siswa', 'konsultasi_guru',
    'pengumuman', 'perpus', 'kuis', 'portal', 'pesan', 'ppdb', 'surat', 'fasilitas', 'spp', 'saran', 'dokumen',
    'kartu_siswa', 'kartu_guru', 'sertifikat', 'survei', 'pusat_cetak',
    'laporan', 'akun', 'aktivitas', 'profil_saya', 'kesehatan_sistem', 'tampilan', 'bantuan',
  ],
  guru: [
    'dashboard', 'elearning', 'command_center', 'ai_assistant', 'profil', 'favorit', 'asisten', 'papan_pengumuman',
    'buku_tamu', 'ruang_kelas', 'pinjam_fasilitas',
    'jadwal', 'absensi', 'nilai', 'tugas', 'ujian', 'prestasi', 'kedisiplinan', 'bk', 'ekskul', 'kalender',
    'analitik_siswa', 'monitor_absensi', 'kegiatan', 'remedial', 'bank_soal', 'perkembangan_siswa', 'konsultasi_guru',
    'pengumuman', 'pesan', 'fasilitas', 'dokumen',
    'kartu_guru', 'sertifikat', 'pusat_cetak',
    'laporan', 'profil_saya', 'tampilan', 'bantuan',
  ],
  siswa: [
    'dashboard', 'elearning', 'ai_assistant', 'profil', 'favorit', 'asisten', 'papan_pengumuman',
    'jadwal', 'nilai', 'tugas', 'ujian', 'prestasi', 'kedisiplinan', 'ekskul', 'kalender',
    'kegiatan', 'perkembangan_siswa',
    'pengumuman', 'perpus', 'kuis', 'surat', 'fasilitas', 'saran', 'dokumen',
    'kartu_siswa', 'survei', 'pusat_cetak',
    'profil_saya', 'tampilan', 'bantuan',
  ],
  ortu: [
    'dashboard', 'elearning', 'ai_assistant', 'profil', 'favorit', 'asisten', 'papan_pengumuman',
    'portal', 'nilai', 'ujian', 'prestasi', 'kedisiplinan', 'kalender',
    'kegiatan', 'perkembangan_siswa', 'konsultasi_guru',
    'pengumuman', 'pesan', 'ppdb', 'surat', 'fasilitas', 'spp', 'saran', 'dokumen',
    'kartu_siswa', 'survei', 'pusat_cetak',
    'profil_saya', 'tampilan', 'bantuan',
  ],
};

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  accentColor: 'blue',
  fontSize: 'normal',
  density: 'comfortable',
  sidebarCollapsed: false,
  animationsEnabled: true,
};

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayout = {
  order: ['kpi', 'favorites', 'grades_attendance', 'schedule', 'news', 'activity'],
  hidden: [],
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Gagal menyimpan ke localStorage [${key}]:`, err);
  }
}

export interface NavigationPayload {
  searchQuery?: string;
  selectedId?: string;
  tab?: string;
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;

  onboardingDone: boolean;
  completeOnboarding: () => void;
  resetOnboarding: () => void;

  lastBackupAt: string | null;

  updateMyProfile: (patch: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    photoUrl?: string;
    password?: string;
    notifPrefs?: NotificationPreferences;
  }) => { ok: boolean; error?: string };

  appearance: AppearanceSettings;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  resetAppearance: () => void;

  dashboardLayout: DashboardLayout;
  updateDashboardLayout: (next: DashboardLayout) => void;
  resetDashboardLayout: () => void;

  notFoundRoute: string | null;
  triggerNotFound: (routeLabel: string) => void;
  clearNotFound: () => void;

  activeModule: ModuleId;
  navPayload: NavigationPayload | null;
  navigate: (moduleId: ModuleId, payload?: NavigationPayload) => void;
  clearNavPayload: () => void;
  allowedModules: ModuleId[];

  currentUser: UserAccount | null;
  isLoggingOut: boolean;
  loginAttempts: number;
  lockoutRemainingSec: number;
  loginPortal: 'sekolah' | 'elearning';
  login: (username: string, password: string, portal?: 'sekolah' | 'elearning') => { ok: boolean; error?: string; mustChangePassword?: boolean };
  logout: () => void;

  // Bookmarks
  bookmarks: UserBookmarks;
  toggleMenuBookmark: (moduleId: ModuleId) => void;
  toggleNewsBookmark: (newsId: string) => void;
  toggleBookBookmark: (bookId: string) => void;

  // Entities
  users: UserAccount[];
  students: Student[];
  teachers: Teacher[];
  schoolClasses: SchoolClass[];
  subjectItems: SubjectItem[];
  academicYears: AcademicYear[];
  activeAcademicYear: AcademicYear;
  extracurriculars: Extracurricular[];
  assignments: Assignment[];
  exams: ExamSchedule[];
  achievements: Achievement[];
  violations: ViolationRecord[];
  counselingRecords: CounselingRecord[];
  ppdbApplications: PPDBApplication[];
  letterRequests: LetterRequest[];
  facilities: FacilityItem[];
  sppPayments: SPPPayment[];
  suggestions: SuggestionItem[];
  documents: SchoolDocument[];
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
  schoolEvents: SchoolEvent[];
  guestBookEntries: GuestBookEntry[];
  inventoryItems: InventoryItem[];
  certificates: CertificateRecord[];
  announcementBoard: AnnouncementBoardItem[];
  promotionHistory: PromotionHistory[];
  alumniRecords: AlumniRecord[];
  studentTransfers: StudentTransfer[];
  classrooms: ClassroomRecord[];
  facilityLoans: FacilityLoan[];
  remedialRecords: RemedialRecord[];
  bankQuestions: BankQuestion[];
  surveyResponses: SurveyResponse[];
  progressNotes: StudentProgressNote[];
  consultations: TeacherConsultation[];

  // CRUD: Classes
  addSchoolClass: (data: Omit<SchoolClass, 'id'>) => void;
  updateSchoolClass: (id: string, data: Partial<Omit<SchoolClass, 'id'>>) => void;
  deleteSchoolClass: (id: string) => void;

  // CRUD: Subjects
  addSubjectItem: (data: Omit<SubjectItem, 'id'>) => void;
  updateSubjectItem: (id: string, data: Partial<Omit<SubjectItem, 'id'>>) => void;
  deleteSubjectItem: (id: string) => void;

  // Academic Years
  addAcademicYear: (data: Omit<AcademicYear, 'id'>) => void;
  setActiveAcademicYear: (id: string) => void;
  toggleArchiveAcademicYear: (id: string) => void;
  deleteAcademicYear: (id: string) => void;

  // Extracurriculars
  addExtracurricular: (data: Omit<Extracurricular, 'id'>) => void;
  updateExtracurricular: (id: string, data: Partial<Omit<Extracurricular, 'id'>>) => void;
  deleteExtracurricular: (id: string) => void;
  registerExtracurricularMember: (exId: string, studentId: string) => void;
  toggleExtracurricularMemberStatus: (exId: string, studentId: string) => void;
  removeExtracurricularMember: (exId: string, studentId: string) => void;

  // Assignments
  addAssignment: (data: Omit<Assignment, 'id' | 'createdAt' | 'completedByStudentIds'>) => void;
  updateAssignment: (id: string, data: Partial<Omit<Assignment, 'id'>>) => void;
  deleteAssignment: (id: string) => void;
  toggleAssignmentDone: (assignmentId: string, studentId: string) => void;

  // Exams
  addExam: (data: Omit<ExamSchedule, 'id'>) => void;
  updateExam: (id: string, data: Partial<Omit<ExamSchedule, 'id'>>) => void;
  deleteExam: (id: string) => void;

  // Achievements
  addAchievement: (data: Omit<Achievement, 'id'>) => void;
  deleteAchievement: (id: string) => void;

  // Violations
  addViolation: (data: Omit<ViolationRecord, 'id'>) => void;
  updateViolation: (id: string, data: Partial<Omit<ViolationRecord, 'id'>>) => void;
  deleteViolation: (id: string) => void;

  // BK Counseling
  addCounseling: (data: Omit<CounselingRecord, 'id'>) => void;
  updateCounseling: (id: string, data: Partial<Omit<CounselingRecord, 'id'>>) => void;
  deleteCounseling: (id: string) => void;

  // PPDB
  addPPDBApplication: (data: Omit<PPDBApplication, 'id' | 'regNumber' | 'status' | 'submittedAt'>) => void;
  updatePPDBStatus: (id: string, status: PPDBApplication['status'], notes?: string) => void;
  deletePPDBApplication: (id: string) => void;

  // Letter Requests
  addLetterRequest: (data: Omit<LetterRequest, 'id' | 'requestNumber' | 'status' | 'submittedAt'>) => void;
  updateLetterStatus: (id: string, status: LetterRequest['status'], adminNote?: string) => void;
  deleteLetterRequest: (id: string) => void;

  // Facilities
  addFacility: (data: Omit<FacilityItem, 'id'>) => void;
  updateFacility: (id: string, data: Partial<Omit<FacilityItem, 'id'>>) => void;
  deleteFacility: (id: string) => void;

  // SPP Payments
  addSPPPayment: (data: Omit<SPPPayment, 'id' | 'receiptNo'>) => void;
  markSPPPaid: (id: string, method: string) => void;
  deleteSPPPayment: (id: string) => void;

  // Suggestions
  addSuggestion: (data: Omit<SuggestionItem, 'id' | 'status' | 'createdAt'>) => void;
  replySuggestion: (id: string, status: SuggestionItem['status'], adminReply: string) => void;
  deleteSuggestion: (id: string) => void;

  // Documents
  addDocument: (data: Omit<SchoolDocument, 'id' | 'updatedAt'>) => void;
  deleteDocument: (id: string) => void;

  // School Events (synced with Calendar)
  addSchoolEvent: (data: Omit<SchoolEvent, 'id' | 'calendarEventId'>) => void;
  updateSchoolEvent: (id: string, data: Partial<Omit<SchoolEvent, 'id'>>) => void;
  deleteSchoolEvent: (id: string) => void;

  // Digital Guest Book
  addGuestBookEntry: (data: Omit<GuestBookEntry, 'id'>) => void;
  deleteGuestBookEntry: (id: string) => void;

  // Inventory
  addInventoryItem: (data: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (id: string, data: Partial<Omit<InventoryItem, 'id'>>) => void;
  deleteInventoryItem: (id: string) => void;

  // Digital Certificates
  addCertificate: (data: Omit<CertificateRecord, 'id'>) => void;
  deleteCertificate: (id: string) => void;

  // Digital Announcement Board
  addAnnouncementBoard: (data: Omit<AnnouncementBoardItem, 'id'>) => void;
  updateAnnouncementBoard: (id: string, data: Partial<Omit<AnnouncementBoardItem, 'id'>>) => void;
  deleteAnnouncementBoard: (id: string) => void;

  // Class Promotion (71) & Alumni (72)
  processClassPromotion: (sourceClass: string, targetClass: string, promoteIds: string[], retainIds: string[], graduateToAlumni: boolean) => void;
  addAlumni: (data: Omit<AlumniRecord, 'id'>) => void;
  updateAlumni: (id: string, data: Partial<Omit<AlumniRecord, 'id'>>) => void;
  deleteAlumni: (id: string) => void;

  // Student Transfers (73)
  addStudentTransfer: (data: Omit<StudentTransfer, 'id'>) => void;
  updateStudentTransferStatus: (id: string, status: StudentTransfer['status']) => void;
  deleteStudentTransfer: (id: string) => void;

  // Classrooms (74)
  addClassroom: (data: Omit<ClassroomRecord, 'id'>) => void;
  updateClassroom: (id: string, data: Partial<Omit<ClassroomRecord, 'id'>>) => void;
  deleteClassroom: (id: string) => void;

  // Facility Loans (75)
  addFacilityLoan: (data: Omit<FacilityLoan, 'id'>) => void;
  updateFacilityLoanStatus: (id: string, status: FacilityLoan['status']) => void;
  deleteFacilityLoan: (id: string) => void;

  // Remedial (76)
  addRemedialRecord: (data: Omit<RemedialRecord, 'id'>) => void;
  updateRemedialRecord: (id: string, data: Partial<Omit<RemedialRecord, 'id'>>) => void;
  deleteRemedialRecord: (id: string) => void;

  // Question Bank (77)
  addBankQuestion: (data: Omit<BankQuestion, 'id'>) => void;
  deleteBankQuestion: (id: string) => void;

  // Surveys (78)
  addSurveyResponse: (data: Omit<SurveyResponse, 'id' | 'createdAt'>) => void;

  // Student Progress Notes (79)
  upsertProgressNote: (data: Omit<StudentProgressNote, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteProgressNote: (id: string) => void;

  // Teacher Consultations (80)
  addConsultation: (data: Omit<TeacherConsultation, 'id' | 'status'>) => void;
  updateConsultationStatus: (id: string, status: TeacherConsultation['status'], teacherNote?: string) => void;
  deleteConsultation: (id: string) => void;

  // Existing CRUD
  addStudent: (data: Omit<Student, 'id'>) => void;
  updateStudent: (id: string, data: Partial<Omit<Student, 'id'>>) => void;
  deleteStudent: (id: string) => void;
  moveStudentClass: (id: string, targetClass: ClassName) => void;

  addTeacher: (data: Omit<Teacher, 'id'>) => void;
  updateTeacher: (id: string, data: Partial<Omit<Teacher, 'id'>>) => void;
  deleteTeacher: (id: string) => void;

  upsertScheduleSlot: (slot: Omit<ScheduleSlot, 'id'> & { id?: string }) => void;
  deleteScheduleSlot: (id: string) => void;

  saveAttendance: (date: string, className: ClassName, updates: Record<string, AttendanceStatus>) => void;
  saveGrade: (record: GradeRecord) => void;

  addNews: (data: Omit<News, 'id' | 'date'> & { date?: string }) => void;
  updateNews: (id: string, data: Partial<Omit<News, 'id'>>) => void;
  deleteNews: (id: string) => void;

  addBook: (data: Omit<Book, 'id'>) => void;
  updateBook: (id: string, data: Partial<Omit<Book, 'id'>>) => void;
  deleteBook: (id: string) => void;
  borrowBook: (bookId: string, studentId: string, durationDays: number) => { ok: boolean; error?: string };
  returnBook: (loanId: string) => void;

  addCalendarEvent: (data: Omit<CalendarEvent, 'id'>) => void;
  updateCalendarEvent: (id: string, data: Partial<Omit<CalendarEvent, 'id'>>) => void;
  deleteCalendarEvent: (id: string) => void;

  createChatThread: (studentId: string, teacherId: string, subject: string, firstMessage: string) => string;
  sendChatMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;

  visibleNotifications: NotificationItem[];
  unreadNotifCount: number;
  pushNotification: (
    type: NotificationType,
    title: string,
    message: string,
    targetModule: ModuleId,
    targetRoles?: UserRole[]
  ) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;

  addQuizHistory: (item: Omit<QuizHistoryItem, 'id' | 'userId' | 'userName' | 'date'>) => void;

  addUserAccount: (data: Omit<UserAccount, 'id' | 'createdAt'>) => { ok: boolean; error?: string };
  updateUserAccount: (id: string, data: Partial<Omit<UserAccount, 'id' | 'createdAt'>>) => { ok: boolean; error?: string };
  deleteUserAccount: (id: string) => { ok: boolean; error?: string };
  resetUserPassword: (id: string, tempPassword: string) => { ok: boolean; error?: string };

  exportBackupSnapshot: () => AppDataSnapshot;
  importBackupSnapshot: (rawJson: string) => { ok: boolean; error?: string };
  resetData: (modules: ResettableModule[] | 'all') => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    readStorage<'light' | 'dark'>(STORAGE_KEYS.theme, 'light') === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    writeStorage(STORAGE_KEYS.theme, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(prev => (prev === 'light' ? 'dark' : 'light')), []);

  // Appearance preferences (Features 53, 56, 59)
  const [appearance, setAppearance] = useState<AppearanceSettings>(() => ({
    ...DEFAULT_APPEARANCE,
    ...readStorage<Partial<AppearanceSettings>>(STORAGE_KEYS.appearance, {}),
  }));

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', appearance.accentColor);
    root.setAttribute('data-font', appearance.fontSize);
    root.setAttribute('data-density', appearance.density);
    if (appearance.animationsEnabled) root.classList.remove('no-animations');
    else root.classList.add('no-animations');
    writeStorage(STORAGE_KEYS.appearance, appearance);
  }, [appearance]);

  const updateAppearance = useCallback((patch: Partial<AppearanceSettings>) => {
    setAppearance(prev => ({ ...prev, ...patch }));
  }, []);

  const resetAppearance = useCallback(() => {
    setAppearance(DEFAULT_APPEARANCE);
    setTheme('light');
  }, []);

  // Customizable Dashboard Layout (Feature 52)
  const [dashboardLayout, setDashboardLayout] = useState<DashboardLayout>(() => {
    const stored = readStorage<Partial<DashboardLayout>>(STORAGE_KEYS.dashboardLayout, {});
    const validOrder = Array.isArray(stored.order) && stored.order.length > 0
      ? stored.order
      : DEFAULT_DASHBOARD_LAYOUT.order;
    const missing = DEFAULT_DASHBOARD_LAYOUT.order.filter(id => !validOrder.includes(id));
    return {
      order: [...validOrder, ...missing],
      hidden: Array.isArray(stored.hidden) ? stored.hidden : [],
    };
  });

  useEffect(() => writeStorage(STORAGE_KEYS.dashboardLayout, dashboardLayout), [dashboardLayout]);

  const updateDashboardLayout = useCallback((next: DashboardLayout) => {
    setDashboardLayout(next);
  }, []);

  const resetDashboardLayout = useCallback(() => {
    setDashboardLayout(DEFAULT_DASHBOARD_LAYOUT);
  }, []);

  // 404 route fallback state (Feature 60)
  const [notFoundRoute, setNotFoundRoute] = useState<string | null>(null);
  const triggerNotFound = useCallback((routeLabel: string) => setNotFoundRoute(routeLabel), []);
  const clearNotFound = useCallback(() => setNotFoundRoute(null), []);

  // Bookmarks per browser
  const [bookmarks, setBookmarks] = useState<UserBookmarks>(() =>
    readStorage<UserBookmarks>(STORAGE_KEYS.bookmarks, {
      menuIds: ['dashboard', 'nilai', 'absensi'],
      newsIds: ['n1'],
      bookIds: ['b1'],
    })
  );
  useEffect(() => writeStorage(STORAGE_KEYS.bookmarks, bookmarks), [bookmarks]);

  const toggleMenuBookmark = useCallback((moduleId: ModuleId) => {
    setBookmarks(prev => ({
      ...prev,
      menuIds: prev.menuIds.includes(moduleId)
        ? prev.menuIds.filter(id => id !== moduleId)
        : [...prev.menuIds, moduleId],
    }));
  }, []);

  const toggleNewsBookmark = useCallback((newsId: string) => {
    setBookmarks(prev => ({
      ...prev,
      newsIds: prev.newsIds.includes(newsId)
        ? prev.newsIds.filter(id => id !== newsId)
        : [...prev.newsIds, newsId],
    }));
  }, []);

  const toggleBookBookmark = useCallback((bookId: string) => {
    setBookmarks(prev => ({
      ...prev,
      bookIds: prev.bookIds.includes(bookId)
        ? prev.bookIds.filter(id => id !== bookId)
        : [...prev.bookIds, bookId],
    }));
  }, []);

  // Entities
  const [users, setUsers] = useState<UserAccount[]>(() => {
    let loaded = readStorage<UserAccount[]>(STORAGE_KEYS.users, INITIAL_USERS);
    try {
      const migratedFlag = 'smpn1_pw_migrated_admin123';
      if (!localStorage.getItem(migratedFlag)) {
        loaded = loaded.map(u => ({ ...u, password: 'admin@123', mustChangePassword: false }));
        localStorage.setItem(migratedFlag, '1');
        writeStorage(STORAGE_KEYS.users, loaded);
      }
      const superAdminFlag = 'smpn1_superadmin_seeded';
      if (!localStorage.getItem(superAdminFlag)) {
        const hasSuper = loaded.some(u => u.username.toLowerCase() === 'super admin');
        if (!hasSuper) {
          loaded = [
            {
              id: 'u_superadmin',
              username: 'Super Admin',
              password: 'speradmin@123',
              name: 'Super Admin',
              email: 'superadmin@smpn1.sch.id',
              role: 'admin',
              isActive: true,
              status: 'Aktif',
              createdAt: '2025-07-01T07:00:00.000Z',
            },
            ...loaded,
          ];
          writeStorage(STORAGE_KEYS.users, loaded);
        }
        localStorage.setItem(superAdminFlag, '1');
      }
    } catch {
      // Ignore storage error
    }
    return loaded;
  });
  const [students, setStudents] = useState<Student[]>(() => readStorage(STORAGE_KEYS.students, INITIAL_STUDENTS));
  const [teachers, setTeachers] = useState<Teacher[]>(() => readStorage(STORAGE_KEYS.teachers, INITIAL_TEACHERS));
  const [schoolClasses, setSchoolClasses] = useState<SchoolClass[]>(() => readStorage(STORAGE_KEYS.schoolClasses, INITIAL_SCHOOL_CLASSES));
  const [subjectItems, setSubjectItems] = useState<SubjectItem[]>(() => readStorage(STORAGE_KEYS.subjectItems, INITIAL_SUBJECT_ITEMS));
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>(() => readStorage(STORAGE_KEYS.academicYears, INITIAL_ACADEMIC_YEARS));
  const [extracurriculars, setExtracurriculars] = useState<Extracurricular[]>(() => readStorage(STORAGE_KEYS.extracurriculars, INITIAL_EXTRACURRICULARS));
  const [assignments, setAssignments] = useState<Assignment[]>(() => readStorage(STORAGE_KEYS.assignments, INITIAL_ASSIGNMENTS));
  const [exams, setExams] = useState<ExamSchedule[]>(() => readStorage(STORAGE_KEYS.exams, INITIAL_EXAMS));
  const [achievements, setAchievements] = useState<Achievement[]>(() => readStorage(STORAGE_KEYS.achievements, INITIAL_ACHIEVEMENTS));
  const [violations, setViolations] = useState<ViolationRecord[]>(() => readStorage(STORAGE_KEYS.violations, INITIAL_VIOLATIONS));
  const [counselingRecords, setCounselingRecords] = useState<CounselingRecord[]>(() => readStorage(STORAGE_KEYS.counselingRecords, INITIAL_COUNSELING));
  const [ppdbApplications, setPPDBApplications] = useState<PPDBApplication[]>(() => readStorage(STORAGE_KEYS.ppdbApplications, INITIAL_PPDB));
  const [letterRequests, setLetterRequests] = useState<LetterRequest[]>(() => readStorage(STORAGE_KEYS.letterRequests, INITIAL_LETTERS));
  const [facilities, setFacilities] = useState<FacilityItem[]>(() => readStorage(STORAGE_KEYS.facilities, INITIAL_FACILITIES));
  const [sppPayments, setSPPPayments] = useState<SPPPayment[]>(() => readStorage(STORAGE_KEYS.sppPayments, INITIAL_SPP_PAYMENTS));
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>(() => readStorage(STORAGE_KEYS.suggestions, INITIAL_SUGGESTIONS));
  const [documents, setDocuments] = useState<SchoolDocument[]>(() => readStorage(STORAGE_KEYS.documents, INITIAL_DOCUMENTS));
  const [schedules, setSchedules] = useState<ScheduleSlot[]>(() => readStorage(STORAGE_KEYS.schedules, INITIAL_SCHEDULES));
  const [attendances, setAttendances] = useState<AttendanceRecord[]>(() => readStorage(STORAGE_KEYS.attendances, INITIAL_ATTENDANCES));
  const [grades, setGrades] = useState<GradeRecord[]>(() => readStorage(STORAGE_KEYS.grades, INITIAL_GRADES));
  const [news, setNews] = useState<News[]>(() => readStorage(STORAGE_KEYS.news, INITIAL_NEWS));
  const [books, setBooks] = useState<Book[]>(() => readStorage(STORAGE_KEYS.books, INITIAL_BOOKS));
  const [loans, setLoans] = useState<LoanRecord[]>(() => readStorage(STORAGE_KEYS.loans, INITIAL_LOANS));
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(() => readStorage(STORAGE_KEYS.calendarEvents, INITIAL_CALENDAR_EVENTS));
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => readStorage(STORAGE_KEYS.chatThreads, INITIAL_CHAT_THREADS));
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => readStorage(STORAGE_KEYS.chatMessages, INITIAL_CHAT_MESSAGES));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS));
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => readStorage(STORAGE_KEYS.activityLogs, INITIAL_ACTIVITY_LOGS));
  const [quizHistory, setQuizHistory] = useState<QuizHistoryItem[]>(() => readStorage(STORAGE_KEYS.quizHistory, INITIAL_QUIZ_HISTORY));
  const [schoolEvents, setSchoolEvents] = useState<SchoolEvent[]>(() => readStorage(STORAGE_KEYS.schoolEvents, INITIAL_SCHOOL_EVENTS));
  const [guestBookEntries, setGuestBookEntries] = useState<GuestBookEntry[]>(() => readStorage(STORAGE_KEYS.guestBookEntries, INITIAL_GUEST_BOOK));
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(() => readStorage(STORAGE_KEYS.inventoryItems, INITIAL_INVENTORY));
  const [certificates, setCertificates] = useState<CertificateRecord[]>(() => readStorage(STORAGE_KEYS.certificates, INITIAL_CERTIFICATES));
  const [announcementBoard, setAnnouncementBoard] = useState<AnnouncementBoardItem[]>(() => readStorage(STORAGE_KEYS.announcementBoard, INITIAL_ANNOUNCEMENT_BOARD));
  const [promotionHistory, setPromotionHistory] = useState<PromotionHistory[]>(() => readStorage(STORAGE_KEYS.promotionHistory, INITIAL_PROMOTION_HISTORY));
  const [alumniRecords, setAlumniRecords] = useState<AlumniRecord[]>(() => readStorage(STORAGE_KEYS.alumniRecords, INITIAL_ALUMNI));
  const [studentTransfers, setStudentTransfers] = useState<StudentTransfer[]>(() => readStorage(STORAGE_KEYS.studentTransfers, INITIAL_TRANSFERS));
  const [classrooms, setClassrooms] = useState<ClassroomRecord[]>(() => readStorage(STORAGE_KEYS.classrooms, INITIAL_CLASSROOMS));
  const [facilityLoans, setFacilityLoans] = useState<FacilityLoan[]>(() => readStorage(STORAGE_KEYS.facilityLoans, INITIAL_FACILITY_LOANS));
  const [remedialRecords, setRemedialRecords] = useState<RemedialRecord[]>(() => readStorage(STORAGE_KEYS.remedialRecords, INITIAL_REMEDIAL));
  const [bankQuestions, setBankQuestions] = useState<BankQuestion[]>(() => readStorage(STORAGE_KEYS.bankQuestions, INITIAL_BANK_QUESTIONS));
  const [surveyResponses, setSurveyResponses] = useState<SurveyResponse[]>(() => readStorage(STORAGE_KEYS.surveyResponses, INITIAL_SURVEYS));
  const [progressNotes, setProgressNotes] = useState<StudentProgressNote[]>(() => readStorage(STORAGE_KEYS.progressNotes, INITIAL_PROGRESS_NOTES));
  const [consultations, setConsultations] = useState<TeacherConsultation[]>(() => readStorage(STORAGE_KEYS.consultations, INITIAL_CONSULTATIONS));

  const [language, setLanguageState] = useState<AppLanguage>(() =>
    readStorage<AppLanguage>(STORAGE_KEYS.language, 'id') === 'en' ? 'en' : 'id'
  );
  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    writeStorage(STORAGE_KEYS.language, lang);
  }, []);
  const toggleLanguage = useCallback(() => {
    setLanguageState(prev => {
      const next = prev === 'id' ? 'en' : 'id';
      writeStorage(STORAGE_KEYS.language, next);
      return next;
    });
  }, []);

  const [onboardingDone, setOnboardingDone] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.onboardingDone, false)
  );
  const completeOnboarding = useCallback(() => {
    setOnboardingDone(true);
    writeStorage(STORAGE_KEYS.onboardingDone, true);
  }, []);
  const resetOnboarding = useCallback(() => {
    setOnboardingDone(false);
    writeStorage(STORAGE_KEYS.onboardingDone, false);
  }, []);

  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.lastBackupAt, null)
  );

  useEffect(() => writeStorage(STORAGE_KEYS.users, users), [users]);
  useEffect(() => writeStorage(STORAGE_KEYS.students, students), [students]);
  useEffect(() => writeStorage(STORAGE_KEYS.teachers, teachers), [teachers]);
  useEffect(() => writeStorage(STORAGE_KEYS.schoolClasses, schoolClasses), [schoolClasses]);
  useEffect(() => writeStorage(STORAGE_KEYS.subjectItems, subjectItems), [subjectItems]);
  useEffect(() => writeStorage(STORAGE_KEYS.academicYears, academicYears), [academicYears]);
  useEffect(() => writeStorage(STORAGE_KEYS.extracurriculars, extracurriculars), [extracurriculars]);
  useEffect(() => writeStorage(STORAGE_KEYS.assignments, assignments), [assignments]);
  useEffect(() => writeStorage(STORAGE_KEYS.exams, exams), [exams]);
  useEffect(() => writeStorage(STORAGE_KEYS.achievements, achievements), [achievements]);
  useEffect(() => writeStorage(STORAGE_KEYS.violations, violations), [violations]);
  useEffect(() => writeStorage(STORAGE_KEYS.counselingRecords, counselingRecords), [counselingRecords]);
  useEffect(() => writeStorage(STORAGE_KEYS.ppdbApplications, ppdbApplications), [ppdbApplications]);
  useEffect(() => writeStorage(STORAGE_KEYS.letterRequests, letterRequests), [letterRequests]);
  useEffect(() => writeStorage(STORAGE_KEYS.facilities, facilities), [facilities]);
  useEffect(() => writeStorage(STORAGE_KEYS.sppPayments, sppPayments), [sppPayments]);
  useEffect(() => writeStorage(STORAGE_KEYS.suggestions, suggestions), [suggestions]);
  useEffect(() => writeStorage(STORAGE_KEYS.documents, documents), [documents]);
  useEffect(() => writeStorage(STORAGE_KEYS.schedules, schedules), [schedules]);
  useEffect(() => writeStorage(STORAGE_KEYS.attendances, attendances), [attendances]);
  useEffect(() => writeStorage(STORAGE_KEYS.grades, grades), [grades]);
  useEffect(() => writeStorage(STORAGE_KEYS.news, news), [news]);
  useEffect(() => writeStorage(STORAGE_KEYS.books, books), [books]);
  useEffect(() => writeStorage(STORAGE_KEYS.loans, loans), [loans]);
  useEffect(() => writeStorage(STORAGE_KEYS.calendarEvents, calendarEvents), [calendarEvents]);
  useEffect(() => writeStorage(STORAGE_KEYS.chatThreads, chatThreads), [chatThreads]);
  useEffect(() => writeStorage(STORAGE_KEYS.chatMessages, chatMessages), [chatMessages]);
  useEffect(() => writeStorage(STORAGE_KEYS.notifications, notifications), [notifications]);
  useEffect(() => writeStorage(STORAGE_KEYS.activityLogs, activityLogs), [activityLogs]);
  useEffect(() => writeStorage(STORAGE_KEYS.quizHistory, quizHistory), [quizHistory]);
  useEffect(() => writeStorage(STORAGE_KEYS.schoolEvents, schoolEvents), [schoolEvents]);
  useEffect(() => writeStorage(STORAGE_KEYS.guestBookEntries, guestBookEntries), [guestBookEntries]);
  useEffect(() => writeStorage(STORAGE_KEYS.inventoryItems, inventoryItems), [inventoryItems]);
  useEffect(() => writeStorage(STORAGE_KEYS.certificates, certificates), [certificates]);
  useEffect(() => writeStorage(STORAGE_KEYS.announcementBoard, announcementBoard), [announcementBoard]);
  useEffect(() => writeStorage(STORAGE_KEYS.promotionHistory, promotionHistory), [promotionHistory]);
  useEffect(() => writeStorage(STORAGE_KEYS.alumniRecords, alumniRecords), [alumniRecords]);
  useEffect(() => writeStorage(STORAGE_KEYS.studentTransfers, studentTransfers), [studentTransfers]);
  useEffect(() => writeStorage(STORAGE_KEYS.classrooms, classrooms), [classrooms]);
  useEffect(() => writeStorage(STORAGE_KEYS.facilityLoans, facilityLoans), [facilityLoans]);
  useEffect(() => writeStorage(STORAGE_KEYS.remedialRecords, remedialRecords), [remedialRecords]);
  useEffect(() => writeStorage(STORAGE_KEYS.bankQuestions, bankQuestions), [bankQuestions]);
  useEffect(() => writeStorage(STORAGE_KEYS.surveyResponses, surveyResponses), [surveyResponses]);
  useEffect(() => writeStorage(STORAGE_KEYS.progressNotes, progressNotes), [progressNotes]);
  useEffect(() => writeStorage(STORAGE_KEYS.consultations, consultations), [consultations]);

  const activeAcademicYear = academicYears.find(y => y.isActive) || academicYears[0] || INITIAL_ACADEMIC_YEARS[0];

  // Auth
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => readStorage<string | null>(STORAGE_KEYS.currentUserId, null));
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState<number>(() => readStorage<number>(STORAGE_KEYS.loginAttempts, 0));
  const [lockoutUntil, setLockoutUntil] = useState<number>(() => readStorage<number>(STORAGE_KEYS.lockoutUntil, 0));
  const [lockoutRemainingSec, setLockoutRemainingSec] = useState<number>(0);

  useEffect(() => writeStorage(STORAGE_KEYS.currentUserId, currentUserId), [currentUserId]);
  useEffect(() => writeStorage(STORAGE_KEYS.loginAttempts, loginAttempts), [loginAttempts]);
  useEffect(() => writeStorage(STORAGE_KEYS.lockoutUntil, lockoutUntil), [lockoutUntil]);

  useEffect(() => {
    const updateTick = () => {
      const rem = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setLockoutRemainingSec(rem);
      if (rem === 0 && lockoutUntil > 0) {
        setLockoutUntil(0);
        setLoginAttempts(0);
      }
    };
    updateTick();
    if (lockoutUntil > Date.now()) {
      const timer = setInterval(updateTick, 500);
      return () => clearInterval(timer);
    }
  }, [lockoutUntil]);

  const currentUser = currentUserId ? users.find(u => u.id === currentUserId && u.isActive) || null : null;

  const [loginPortal, setLoginPortal] = useState<'sekolah' | 'elearning'>(() => {
    try {
      const saved = localStorage.getItem('smpn1_login_portal');
      return saved === 'elearning' ? 'elearning' : 'sekolah';
    } catch {
      return 'sekolah';
    }
  });
  const [activeModule, setActiveModule] = useState<ModuleId>(() => {
    try {
      return localStorage.getItem('smpn1_login_portal') === 'elearning' ? 'elearning' : 'dashboard';
    } catch {
      return 'dashboard';
    }
  });
  const [navPayload, setNavPayload] = useState<NavigationPayload | null>(null);
  const allowedModules = currentUser ? ROLE_ALLOWED_MODULES[currentUser.role] : [];

  useEffect(() => {
    if (currentUser && !ROLE_ALLOWED_MODULES[currentUser.role].includes(activeModule)) {
      setActiveModule('dashboard');
    }
  }, [currentUser, activeModule]);

  const navigate = useCallback(
    (moduleId: ModuleId, payload?: NavigationPayload) => {
      setNotFoundRoute(null);
      if (currentUser && !ROLE_ALLOWED_MODULES[currentUser.role].includes(moduleId)) {
        setNotFoundRoute(`/${moduleId}`);
        return;
      }
      setNavPayload(payload || null);
      setActiveModule(moduleId);
    },
    [currentUser]
  );

  const clearNavPayload = useCallback(() => setNavPayload(null), []);

  const logActivity = useCallback(
    (action: ActivityAction, module: string, description: string, actor?: UserAccount) => {
      const user = actor || currentUser;
      const entry: ActivityLog = {
        id: uid('log'),
        userId: user?.id || 'system',
        userName: user?.name || 'Sistem',
        userRole: user?.role || 'admin',
        action,
        module,
        description,
        timestamp: new Date().toISOString(),
      };
      setActivityLogs(prev => [entry, ...prev].slice(0, 300));
    },
    [currentUser]
  );

  const pushNotification = useCallback(
    (type: NotificationType, title: string, message: string, targetModule: ModuleId, targetRoles?: UserRole[]) => {
      setNotifications(prev =>
        [
          {
            id: uid('notif'),
            type,
            title,
            message,
            timestamp: new Date().toISOString(),
            read: false,
            targetModule,
            targetRoles,
          },
          ...prev,
        ].slice(0, 100)
      );
    },
    []
  );

  const login = useCallback(
    (username: string, password: string, portal: 'sekolah' | 'elearning' = 'sekolah'): { ok: boolean; error?: string; mustChangePassword?: boolean } => {
      if (lockoutUntil > Date.now()) {
        const sec = Math.ceil((lockoutUntil - Date.now()) / 1000);
        return { ok: false, error: `Terlalu banyak percobaan gagal. Tunggu ${sec} detik lagi.` };
      }
      const found = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
      if (!found || found.password !== password) {
        const nextAttempts = loginAttempts + 1;
        setLoginAttempts(nextAttempts);
        if (nextAttempts >= MAX_LOGIN_ATTEMPTS) {
          setLockoutUntil(Date.now() + LOCKOUT_MS);
          return { ok: false, error: `Batas percobaan (${MAX_LOGIN_ATTEMPTS}x) tercapai. Akses dikunci 30 detik.` };
        }
        return { ok: false, error: `Username atau password salah. Sisa percobaan: ${MAX_LOGIN_ATTEMPTS - nextAttempts}x.` };
      }
      const effStatus = found.status || (found.isActive ? 'Aktif' : 'Nonaktif');
      if (effStatus === 'Nonaktif') {
        return { ok: false, error: 'Akun ini sedang dinonaktifkan oleh Administrator.' };
      }
      if (effStatus === 'Menunggu Aktivasi') {
        return { ok: false, error: 'Akun ini masih Menunggu Aktivasi dan belum dapat digunakan. Hubungi Administrator.' };
      }
      const nowIso = new Date().toISOString();
      setUsers(prev => prev.map(u => (u.id === found.id ? { ...u, lastLoginAt: nowIso } : u)));
      setLoginAttempts(0);
      setLockoutUntil(0);
      setCurrentUserId(found.id);
      setLoginPortal(portal);
      try {
        localStorage.setItem('smpn1_login_portal', portal);
      } catch {
        // Ignore storage error
      }
      setActiveModule(portal === 'elearning' ? 'elearning' : 'dashboard');
      logActivity(
        'Login',
        'Autentikasi',
        `${found.name} masuk ke ${portal === 'elearning' ? 'Portal E-Learning' : 'Sistem Sekolah'} sebagai ${found.role}`,
        found
      );
      return { ok: true, mustChangePassword: Boolean(found.mustChangePassword) };
    },
    [lockoutUntil, loginAttempts, users, logActivity]
  );

  // Smooth logout transition without wiping school data
  const logout = useCallback(() => {
    setIsLoggingOut(true);
    const actor = currentUser;
    setTimeout(() => {
      if (actor) {
        logActivity('Logout', 'Autentikasi', `${actor.name} keluar dari sistem`, actor);
      }
      localStorage.removeItem(STORAGE_KEYS.currentUserId);
      localStorage.removeItem('smpn1_login_portal');
      setCurrentUserId(null);
      setLoginPortal('sekolah');
      setActiveModule('dashboard');
      setNavPayload(null);
      setIsLoggingOut(false);
    }, 320);
  }, [currentUser, logActivity]);

  // --- Classes CRUD ---
  const addSchoolClass = useCallback((data: Omit<SchoolClass, 'id'>) => {
    const created: SchoolClass = { ...data, id: uid('cls') };
    setSchoolClasses(prev => [...prev, created]);
    logActivity('Tambah', 'Manajemen Kelas', `Menambahkan kelas baru ${created.name}`);
  }, [logActivity]);

  const updateSchoolClass = useCallback((id: string, data: Partial<Omit<SchoolClass, 'id'>>) => {
    setSchoolClasses(prev => {
      const old = prev.find(c => c.id === id);
      if (old && data.name && data.name !== old.name) {
        setStudents(s => s.map(st => (st.class === old.name ? { ...st, class: data.name! } : st)));
        setSchedules(sc => sc.map(slot => (slot.className === old.name ? { ...slot, className: data.name! } : slot)));
      }
      return prev.map(c => (c.id === id ? { ...c, ...data } : c));
    });
    logActivity('Edit', 'Manajemen Kelas', `Memperbarui informasi kelas ${data.name || id}`);
  }, [logActivity]);

  const deleteSchoolClass = useCallback((id: string) => {
    const target = schoolClasses.find(c => c.id === id);
    setSchoolClasses(prev => prev.filter(c => c.id !== id));
    logActivity('Hapus', 'Manajemen Kelas', `Menghapus kelas ${target?.name || id}`);
  }, [schoolClasses, logActivity]);

  // --- Subjects CRUD ---
  const addSubjectItem = useCallback((data: Omit<SubjectItem, 'id'>) => {
    const created: SubjectItem = { ...data, id: uid('sub') };
    setSubjectItems(prev => [...prev, created]);
    logActivity('Tambah', 'Mata Pelajaran', `Menambahkan mata pelajaran ${created.name} (KKM ${created.kkm})`);
  }, [logActivity]);

  const updateSubjectItem = useCallback((id: string, data: Partial<Omit<SubjectItem, 'id'>>) => {
    setSubjectItems(prev => prev.map(s => (s.id === id ? { ...s, ...data } : s)));
    logActivity('Edit', 'Mata Pelajaran', `Memperbarui mata pelajaran ${data.name || id}`);
  }, [logActivity]);

  const deleteSubjectItem = useCallback((id: string) => {
    const target = subjectItems.find(s => s.id === id);
    setSubjectItems(prev => prev.filter(s => s.id !== id));
    logActivity('Hapus', 'Mata Pelajaran', `Menghapus mata pelajaran ${target?.name || id}`);
  }, [subjectItems, logActivity]);

  // --- Academic Years ---
  const addAcademicYear = useCallback((data: Omit<AcademicYear, 'id'>) => {
    const created: AcademicYear = { ...data, id: uid('ay') };
    setAcademicYears(prev => {
      const mapped = data.isActive ? prev.map(y => ({ ...y, isActive: false })) : prev;
      return [created, ...mapped];
    });
    logActivity('Tambah', 'Tahun Ajaran', `Menambahkan periode ${created.year} (${created.semester})`);
  }, [logActivity]);

  const setActiveAcademicYear = useCallback((id: string) => {
    setAcademicYears(prev => prev.map(y => ({ ...y, isActive: y.id === id, isArchived: y.id === id ? false : y.isArchived })));
    const found = academicYears.find(y => y.id === id);
    logActivity('Edit', 'Tahun Ajaran', `Mengaktifkan tahun ajaran ${found?.year || ''} (${found?.semester || ''})`);
  }, [academicYears, logActivity]);

  const toggleArchiveAcademicYear = useCallback((id: string) => {
    setAcademicYears(prev => prev.map(y => (y.id === id ? { ...y, isArchived: !y.isArchived, isActive: !y.isArchived ? false : y.isActive } : y)));
    logActivity('Edit', 'Tahun Ajaran', `Mengubah status arsip periode akademik`);
  }, [logActivity]);

  const deleteAcademicYear = useCallback((id: string) => {
    setAcademicYears(prev => prev.filter(y => y.id !== id));
    logActivity('Hapus', 'Tahun Ajaran', `Menghapus periode tahun ajaran`);
  }, [logActivity]);

  // --- Extracurriculars ---
  const addExtracurricular = useCallback((data: Omit<Extracurricular, 'id'>) => {
    const created: Extracurricular = { ...data, id: uid('ex') };
    setExtracurriculars(prev => [...prev, created]);
    logActivity('Tambah', 'Ekstrakurikuler', `Menambahkan ekstrakurikuler ${created.name}`);
  }, [logActivity]);

  const updateExtracurricular = useCallback((id: string, data: Partial<Omit<Extracurricular, 'id'>>) => {
    setExtracurriculars(prev => prev.map(e => (e.id === id ? { ...e, ...data } : e)));
    logActivity('Edit', 'Ekstrakurikuler', `Memperbarui ekstrakurikuler ${data.name || id}`);
  }, [logActivity]);

  const deleteExtracurricular = useCallback((id: string) => {
    const target = extracurriculars.find(e => e.id === id);
    setExtracurriculars(prev => prev.filter(e => e.id !== id));
    logActivity('Hapus', 'Ekstrakurikuler', `Menghapus ekstrakurikuler ${target?.name || id}`);
  }, [extracurriculars, logActivity]);

  const registerExtracurricularMember = useCallback((exId: string, studentId: string) => {
    setExtracurriculars(prev =>
      prev.map(e =>
        e.id === exId && !e.members.some(m => m.studentId === studentId)
          ? { ...e, members: [...e.members, { studentId, status: 'Aktif', joinedAt: todayISO() }] }
          : e
      )
    );
    logActivity('Tambah', 'Ekstrakurikuler', `Mendaftarkan siswa ke ekstrakurikuler`);
  }, [logActivity]);

  const toggleExtracurricularMemberStatus = useCallback((exId: string, studentId: string) => {
    setExtracurriculars(prev =>
      prev.map(e =>
        e.id === exId
          ? {
              ...e,
              members: e.members.map(m =>
                m.studentId === studentId ? { ...m, status: m.status === 'Aktif' ? 'Nonaktif' : 'Aktif' } : m
              ),
            }
          : e
      )
    );
  }, []);

  const removeExtracurricularMember = useCallback((exId: string, studentId: string) => {
    setExtracurriculars(prev =>
      prev.map(e =>
        e.id === exId ? { ...e, members: e.members.filter(m => m.studentId !== studentId) } : e
      )
    );
  }, []);

  // --- Assignments ---
  const addAssignment = useCallback((data: Omit<Assignment, 'id' | 'createdAt' | 'completedByStudentIds'>) => {
    const created: Assignment = { ...data, id: uid('tg'), createdAt: todayISO(), completedByStudentIds: [] };
    setAssignments(prev => [created, ...prev]);
    logActivity('Tambah', 'Tugas Siswa', `Membuat tugas "${created.title}" untuk kelas ${created.className}`);
    pushNotification('pengumuman', `Tugas Baru: ${created.subject}`, `${created.title} (Kelas ${created.className}, tenggat ${created.dueDate})`, 'tugas', ['admin', 'siswa', 'ortu']);
  }, [logActivity, pushNotification]);

  const updateAssignment = useCallback((id: string, data: Partial<Omit<Assignment, 'id'>>) => {
    setAssignments(prev => prev.map(a => (a.id === id ? { ...a, ...data } : a)));
    logActivity('Edit', 'Tugas Siswa', `Memperbarui tugas ${data.title || id}`);
  }, [logActivity]);

  const deleteAssignment = useCallback((id: string) => {
    setAssignments(prev => prev.filter(a => a.id !== id));
    logActivity('Hapus', 'Tugas Siswa', `Menghapus tugas siswa`);
  }, [logActivity]);

  const toggleAssignmentDone = useCallback((assignmentId: string, studentId: string) => {
    setAssignments(prev =>
      prev.map(a => {
        if (a.id !== assignmentId) return a;
        const done = a.completedByStudentIds.includes(studentId);
        return {
          ...a,
          completedByStudentIds: done
            ? a.completedByStudentIds.filter(id => id !== studentId)
            : [...a.completedByStudentIds, studentId],
        };
      })
    );
  }, []);

  // --- Exams ---
  const addExam = useCallback((data: Omit<ExamSchedule, 'id'>) => {
    const created: ExamSchedule = { ...data, id: uid('exm') };
    setExams(prev => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
    logActivity('Tambah', 'Jadwal Ujian', `Menambahkan jadwal ${created.type} ${created.subject} (${created.className})`);
  }, [logActivity]);

  const updateExam = useCallback((id: string, data: Partial<Omit<ExamSchedule, 'id'>>) => {
    setExams(prev => prev.map(e => (e.id === id ? { ...e, ...data } : e)).sort((a, b) => a.date.localeCompare(b.date)));
    logActivity('Edit', 'Jadwal Ujian', `Memperbarui jadwal ujian`);
  }, [logActivity]);

  const deleteExam = useCallback((id: string) => {
    setExams(prev => prev.filter(e => e.id !== id));
    logActivity('Hapus', 'Jadwal Ujian', `Menghapus jadwal ujian`);
  }, [logActivity]);

  // --- Achievements ---
  const addAchievement = useCallback((data: Omit<Achievement, 'id'>) => {
    const created: Achievement = { ...data, id: uid('ach') };
    setAchievements(prev => [created, ...prev]);
    logActivity('Tambah', 'Prestasi Siswa', `Mencatat prestasi "${created.title}" (${created.rank})`);
  }, [logActivity]);

  const deleteAchievement = useCallback((id: string) => {
    setAchievements(prev => prev.filter(a => a.id !== id));
    logActivity('Hapus', 'Prestasi Siswa', `Menghapus catatan prestasi`);
  }, [logActivity]);

  // --- Violations ---
  const addViolation = useCallback((data: Omit<ViolationRecord, 'id'>) => {
    const created: ViolationRecord = { ...data, id: uid('vl') };
    setViolations(prev => [created, ...prev]);
    logActivity('Tambah', 'Kedisiplinan', `Mencatat ${created.type} (${created.points} poin)`);
  }, [logActivity]);

  const updateViolation = useCallback((id: string, data: Partial<Omit<ViolationRecord, 'id'>>) => {
    setViolations(prev => prev.map(v => (v.id === id ? { ...v, ...data } : v)));
    logActivity('Edit', 'Kedisiplinan', `Memperbarui tindak lanjut catatan kedisiplinan`);
  }, [logActivity]);

  const deleteViolation = useCallback((id: string) => {
    setViolations(prev => prev.filter(v => v.id !== id));
    logActivity('Hapus', 'Kedisiplinan', `Menghapus catatan kedisiplinan`);
  }, [logActivity]);

  // --- Counseling (BK) ---
  const addCounseling = useCallback((data: Omit<CounselingRecord, 'id'>) => {
    const created: CounselingRecord = { ...data, id: uid('bk') };
    setCounselingRecords(prev => [created, ...prev]);
    logActivity('Tambah', 'Bimbingan Konseling', `Menjadwalkan konsultasi BK dengan ${created.counselorName}`);
  }, [logActivity]);

  const updateCounseling = useCallback((id: string, data: Partial<Omit<CounselingRecord, 'id'>>) => {
    setCounselingRecords(prev => prev.map(c => (c.id === id ? { ...c, ...data } : c)));
    logActivity('Edit', 'Bimbingan Konseling', `Memperbarui status/tindak lanjut konsultasi BK`);
  }, [logActivity]);

  const deleteCounseling = useCallback((id: string) => {
    setCounselingRecords(prev => prev.filter(c => c.id !== id));
    logActivity('Hapus', 'Bimbingan Konseling', `Menghapus catatan konsultasi BK`);
  }, [logActivity]);

  // --- PPDB ---
  const addPPDBApplication = useCallback((data: Omit<PPDBApplication, 'id' | 'regNumber' | 'status' | 'submittedAt'>) => {
    const created: PPDBApplication = {
      ...data,
      id: uid('ppdb'),
      regNumber: `PPDB-2026-${String(ppdbApplications.length + 1).padStart(3, '0')}`,
      status: 'Menunggu',
      submittedAt: todayISO(),
    };
    setPPDBApplications(prev => [created, ...prev]);
    logActivity('Tambah', 'PPDB', `Pendaftaran calon siswa baru ${created.fullName} (${created.regNumber})`);
  }, [ppdbApplications.length, logActivity]);

  const updatePPDBStatus = useCallback((id: string, status: PPDBApplication['status'], notes?: string) => {
    setPPDBApplications(prev => prev.map(a => (a.id === id ? { ...a, status, notes: notes ?? a.notes } : a)));
    logActivity('Edit', 'PPDB', `Mengubah status PPDB menjadi ${status}`);
  }, [logActivity]);

  const deletePPDBApplication = useCallback((id: string) => {
    setPPDBApplications(prev => prev.filter(a => a.id !== id));
    logActivity('Hapus', 'PPDB', `Menghapus berkas pendaftaran PPDB`);
  }, [logActivity]);

  // --- Letter Requests ---
  const addLetterRequest = useCallback((data: Omit<LetterRequest, 'id' | 'requestNumber' | 'status' | 'submittedAt'>) => {
    const created: LetterRequest = {
      ...data,
      id: uid('lt'),
      requestNumber: `SRT-2026-${String(letterRequests.length + 1).padStart(3, '0')}`,
      status: 'Menunggu',
      submittedAt: todayISO(),
    };
    setLetterRequests(prev => [created, ...prev]);
    logActivity('Tambah', 'Pengajuan Surat', `Mengajukan ${created.type} (${created.requestNumber})`);
  }, [letterRequests.length, logActivity]);

  const updateLetterStatus = useCallback((id: string, status: LetterRequest['status'], adminNote?: string) => {
    setLetterRequests(prev => prev.map(l => (l.id === id ? { ...l, status, adminNote: adminNote ?? l.adminNote } : l)));
    logActivity('Edit', 'Pengajuan Surat', `Memperbarui status pengajuan surat menjadi ${status}`);
  }, [logActivity]);

  const deleteLetterRequest = useCallback((id: string) => {
    setLetterRequests(prev => prev.filter(l => l.id !== id));
    logActivity('Hapus', 'Pengajuan Surat', `Menghapus pengajuan surat`);
  }, [logActivity]);

  // --- Facilities ---
  const addFacility = useCallback((data: Omit<FacilityItem, 'id'>) => {
    const created: FacilityItem = { ...data, id: uid('fac') };
    setFacilities(prev => [...prev, created]);
    logActivity('Tambah', 'Fasilitas', `Menambahkan fasilitas ${created.name}`);
  }, [logActivity]);

  const updateFacility = useCallback((id: string, data: Partial<Omit<FacilityItem, 'id'>>) => {
    setFacilities(prev => prev.map(f => (f.id === id ? { ...f, ...data } : f)));
    logActivity('Edit', 'Fasilitas', `Memperbarui data fasilitas ${data.name || id}`);
  }, [logActivity]);

  const deleteFacility = useCallback((id: string) => {
    setFacilities(prev => prev.filter(f => f.id !== id));
    logActivity('Hapus', 'Fasilitas', `Menghapus fasilitas sekolah`);
  }, [logActivity]);

  // --- SPP Payments ---
  const addSPPPayment = useCallback((data: Omit<SPPPayment, 'id' | 'receiptNo'>) => {
    const created: SPPPayment = {
      ...data,
      id: uid('spp'),
      receiptNo: `KW-${data.year}-${String(sppPayments.length + 1).padStart(4, '0')}`,
    };
    setSPPPayments(prev => [created, ...prev]);
    logActivity('Tambah', 'Pembayaran SPP', `Membuat tagihan SPP ${created.month} ${created.year}`);
  }, [sppPayments.length, logActivity]);

  const markSPPPaid = useCallback((id: string, method: string) => {
    setSPPPayments(prev => prev.map(p => (p.id === id ? { ...p, status: 'Lunas', paidAt: todayISO(), method } : p)));
    logActivity('Edit', 'Pembayaran SPP', `Mencatat pelunasan SPP (simulasi: ${method})`);
  }, [logActivity]);

  const deleteSPPPayment = useCallback((id: string) => {
    setSPPPayments(prev => prev.filter(p => p.id !== id));
    logActivity('Hapus', 'Pembayaran SPP', `Menghapus tagihan SPP`);
  }, [logActivity]);

  // --- Suggestions ---
  const addSuggestion = useCallback((data: Omit<SuggestionItem, 'id' | 'status' | 'createdAt'>) => {
    const created: SuggestionItem = { ...data, id: uid('sg'), status: 'Menunggu', createdAt: todayISO() };
    setSuggestions(prev => [created, ...prev]);
    logActivity('Tambah', 'Kotak Saran', `Saran baru dari ${created.senderName} (${created.category})`);
  }, [logActivity]);

  const replySuggestion = useCallback((id: string, status: SuggestionItem['status'], adminReply: string) => {
    setSuggestions(prev => prev.map(s => (s.id === id ? { ...s, status, adminReply } : s)));
    logActivity('Edit', 'Kotak Saran', `Membalas kotak saran & memperbarui status menjadi ${status}`);
  }, [logActivity]);

  const deleteSuggestion = useCallback((id: string) => {
    setSuggestions(prev => prev.filter(s => s.id !== id));
    logActivity('Hapus', 'Kotak Saran', `Menghapus saran sekolah`);
  }, [logActivity]);

  // --- Documents ---
  const addDocument = useCallback((data: Omit<SchoolDocument, 'id' | 'updatedAt'>) => {
    const created: SchoolDocument = { ...data, id: uid('doc'), updatedAt: todayISO() };
    setDocuments(prev => [created, ...prev]);
    logActivity('Tambah', 'Pusat Dokumen', `Menambahkan dokumen "${created.title}"`);
  }, [logActivity]);

  const deleteDocument = useCallback((id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
    logActivity('Hapus', 'Pusat Dokumen', `Menghapus dokumen sekolah`);
  }, [logActivity]);

  // --- Existing CRUD ---
  const addStudent = useCallback((data: Omit<Student, 'id'>) => {
    const created: Student = { ...data, id: uid('s') };
    setStudents(prev => [...prev, created]);
    logActivity('Tambah', 'Data Siswa', `Menambahkan siswa ${created.name} (NIS ${created.nis}) ke kelas ${created.class}`);
  }, [logActivity]);

  const updateStudent = useCallback((id: string, data: Partial<Omit<Student, 'id'>>) => {
    setStudents(prev => prev.map(s => (s.id === id ? { ...s, ...data } : s)));
    const target = students.find(s => s.id === id);
    logActivity('Edit', 'Data Siswa', `Memperbarui data siswa ${data.name || target?.name || id}`);
  }, [students, logActivity]);

  const deleteStudent = useCallback((id: string) => {
    const target = students.find(s => s.id === id);
    setStudents(prev => prev.filter(s => s.id !== id));
    setGrades(prev => prev.filter(g => g.studentId !== id));
    setLoans(prev => prev.filter(l => l.studentId !== id));
    logActivity('Hapus', 'Data Siswa', `Menghapus siswa ${target?.name || id}`);
  }, [students, logActivity]);

  const moveStudentClass = useCallback((id: string, targetClass: ClassName) => {
    const target = students.find(s => s.id === id);
    if (!target || target.class === targetClass) return;
    setStudents(prev => prev.map(s => (s.id === id ? { ...s, class: targetClass } : s)));
    logActivity('Edit', 'Data Siswa', `Memindahkan ${target.name} dari ${target.class} ke ${targetClass}`);
  }, [students, logActivity]);

  const addTeacher = useCallback((data: Omit<Teacher, 'id'>) => {
    const created: Teacher = { ...data, id: uid('t') };
    setTeachers(prev => [...prev, created]);
    logActivity('Tambah', 'Data Guru', `Menambahkan guru ${created.name} (${created.subject})`);
  }, [logActivity]);

  const updateTeacher = useCallback((id: string, data: Partial<Omit<Teacher, 'id'>>) => {
    setTeachers(prev => prev.map(t => (t.id === id ? { ...t, ...data } : t)));
    const target = teachers.find(t => t.id === id);
    logActivity('Edit', 'Data Guru', `Memperbarui profil guru ${data.name || target?.name || id}`);
  }, [teachers, logActivity]);

  const deleteTeacher = useCallback((id: string) => {
    const target = teachers.find(t => t.id === id);
    setTeachers(prev => prev.filter(t => t.id !== id));
    setSchedules(prev => prev.filter(sc => sc.teacherId !== id));
    logActivity('Hapus', 'Data Guru', `Menghapus guru ${target?.name || id}`);
  }, [teachers, logActivity]);

  const upsertScheduleSlot = useCallback((slot: Omit<ScheduleSlot, 'id'> & { id?: string }) => {
    setSchedules(prev => {
      if (slot.id) return prev.map(s => (s.id === slot.id ? { ...slot, id: slot.id! } : s));
      const existingIdx = prev.findIndex(s => s.className === slot.className && s.day === slot.day && s.hour === slot.hour);
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = { ...slot, id: prev[existingIdx].id };
        return next;
      }
      return [...prev, { ...slot, id: uid('sch') }];
    });
    logActivity(slot.id ? 'Edit' : 'Tambah', 'Jadwal', `Mengatur jadwal ${slot.subject} kelas ${slot.className} (${slot.day}, Jam ${slot.hour})`);
  }, [logActivity]);

  const deleteScheduleSlot = useCallback((id: string) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
    logActivity('Hapus', 'Jadwal', `Menghapus slot jadwal pelajaran`);
  }, [logActivity]);

  const saveAttendance = useCallback((date: string, className: ClassName, updates: Record<string, AttendanceStatus>) => {
    setAttendances(prev => {
      const idx = prev.findIndex(r => r.date === date);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], records: { ...next[idx].records, ...updates } };
        return next;
      }
      return [...prev, { date, records: updates }].sort((a, b) => a.date.localeCompare(b.date));
    });
    logActivity('Edit', 'Absensi', `Menyimpan daftar hadir kelas ${className} tanggal ${date}`);
  }, [logActivity]);

  const saveGrade = useCallback((record: GradeRecord) => {
    const ay = record.academicYear || activeAcademicYear.year;
    const sem = record.semester || activeAcademicYear.semester;
    const withMeta: GradeRecord = { ...record, academicYear: ay, semester: sem, updatedAt: new Date().toISOString() };
    setGrades(prev => {
      const idx = prev.findIndex(
        g =>
          g.studentId === record.studentId &&
          g.subject === record.subject &&
          (g.academicYear || activeAcademicYear.year) === ay &&
          (g.semester || activeAcademicYear.semester) === sem
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = withMeta;
        return next;
      }
      return [...prev, withMeta];
    });
    const st = students.find(s => s.id === record.studentId);
    logActivity('Edit', 'Nilai & Rapor', `Memperbarui nilai ${record.subject} (${ay} ${sem}) untuk ${st?.name || record.studentId}`);
    pushNotification('nilai', 'Nilai Baru Diperbarui', `Nilai ${record.subject} untuk ${st?.name || 'siswa'} telah disimpan.`, 'nilai', ['admin', 'siswa', 'ortu']);
  }, [activeAcademicYear, students, logActivity, pushNotification]);

  const addNews = useCallback((data: Omit<News, 'id' | 'date'> & { date?: string }) => {
    const colors: Record<News['category'], string> = {
      Prestasi: '#1a73e8',
      Akademik: '#059669',
      Ekstrakurikuler: '#d97706',
      Umum: '#4f46e5',
    };
    const created: News = {
      id: uid('n'),
      ...data,
      date: data.date || todayISO(),
      author: data.author || currentUser?.name || 'Administrator Sekolah',
      accentColor: data.accentColor || colors[data.category],
    };
    setNews(prev => [created, ...prev]);
    logActivity('Tambah', 'Pengumuman', `Mempublikasikan berita "${created.title}"`);
    pushNotification('pengumuman', `Pengumuman: ${created.category}`, created.title, 'pengumuman');
  }, [currentUser, logActivity, pushNotification]);

  const updateNews = useCallback((id: string, data: Partial<Omit<News, 'id'>>) => {
    setNews(prev => prev.map(n => (n.id === id ? { ...n, ...data } : n)));
    logActivity('Edit', 'Pengumuman', `Memperbarui berita "${data.title || id}"`);
  }, [logActivity]);

  const deleteNews = useCallback((id: string) => {
    const target = news.find(n => n.id === id);
    setNews(prev => prev.filter(n => n.id !== id));
    logActivity('Hapus', 'Pengumuman', `Menghapus berita "${target?.title || id}"`);
  }, [news, logActivity]);

  const addBook = useCallback((data: Omit<Book, 'id'>) => {
    const created: Book = { ...data, id: uid('b') };
    setBooks(prev => [created, ...prev]);
    logActivity('Tambah', 'Perpustakaan', `Menambahkan buku "${created.title}"`);
  }, [logActivity]);

  const updateBook = useCallback((id: string, data: Partial<Omit<Book, 'id'>>) => {
    setBooks(prev => prev.map(b => (b.id === id ? { ...b, ...data } : b)));
    logActivity('Edit', 'Perpustakaan', `Memperbarui data buku "${data.title || id}"`);
  }, [logActivity]);

  const deleteBook = useCallback((id: string) => {
    const target = books.find(b => b.id === id);
    setBooks(prev => prev.filter(b => b.id !== id));
    setLoans(prev => prev.filter(l => l.bookId !== id));
    logActivity('Hapus', 'Perpustakaan', `Menghapus buku "${target?.title || id}"`);
  }, [books, logActivity]);

  const borrowBook = useCallback((bookId: string, studentId: string, durationDays: number) => {
    const book = books.find(b => b.id === bookId);
    const student = students.find(s => s.id === studentId);
    if (!book) return { ok: false, error: 'Buku tidak ditemukan.' };
    if (!student) return { ok: false, error: 'Siswa peminjam tidak ditemukan.' };
    if (book.stock <= 0) return { ok: false, error: 'Stok buku sedang habis.' };
    const due = new Date();
    due.setDate(due.getDate() + durationDays);
    const dueStr = due.toISOString().split('T')[0];
    setBooks(prev => prev.map(b => (b.id === bookId ? { ...b, stock: Math.max(0, b.stock - 1) } : b)));
    setLoans(prev => [{ id: uid('ln'), bookId, studentId, borrowDate: todayISO(), dueDate: dueStr, status: 'Dipinjam' }, ...prev]);
    logActivity('Pinjam', 'Perpustakaan', `${student.name} meminjam "${book.title}" (tenggat ${dueStr})`);
    pushNotification('perpustakaan', 'Peminjaman Buku', `${student.name} meminjam "${book.title}". Tenggat: ${dueStr}.`, 'perpus', ['admin', 'siswa', 'ortu']);
    return { ok: true };
  }, [books, students, logActivity, pushNotification]);

  const returnBook = useCallback((loanId: string) => {
    const loan = loans.find(l => l.id === loanId);
    if (!loan || loan.status === 'Dikembalikan') return;
    const book = books.find(b => b.id === loan.bookId);
    const student = students.find(s => s.id === loan.studentId);
    setLoans(prev => prev.map(l => (l.id === loanId ? { ...l, status: 'Dikembalikan', returnDate: todayISO() } : l)));
    setBooks(prev => prev.map(b => (b.id === loan.bookId ? { ...b, stock: Math.min(b.totalStock, b.stock + 1) } : b)));
    logActivity('Kembali', 'Perpustakaan', `${student?.name || 'Siswa'} mengembalikan "${book?.title || 'Buku'}"`);
    pushNotification('perpustakaan', 'Pengembalian Buku', `Buku "${book?.title || ''}" dikembalikan oleh ${student?.name || 'siswa'}.`, 'perpus', ['admin', 'siswa', 'ortu']);
  }, [loans, books, students, logActivity, pushNotification]);

  const addCalendarEvent = useCallback((data: Omit<CalendarEvent, 'id'>) => {
    const created: CalendarEvent = { ...data, id: uid('ev') };
    setCalendarEvents(prev => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
    logActivity('Tambah', 'Kalender', `Menambahkan agenda "${created.title}" pada ${created.date}`);
    pushNotification('kalender', `Agenda Baru: ${created.category}`, `${created.title} (${created.date})`, 'kalender');
  }, [logActivity, pushNotification]);

  const updateCalendarEvent = useCallback((id: string, data: Partial<Omit<CalendarEvent, 'id'>>) => {
    setCalendarEvents(prev => prev.map(e => (e.id === id ? { ...e, ...data } : e)).sort((a, b) => a.date.localeCompare(b.date)));
    logActivity('Edit', 'Kalender', `Memperbarui agenda "${data.title || id}"`);
  }, [logActivity]);

  const deleteCalendarEvent = useCallback((id: string) => {
    setCalendarEvents(prev => prev.filter(e => e.id !== id));
    logActivity('Hapus', 'Kalender', `Menghapus agenda kalender`);
  }, [logActivity]);

  const createChatThread = useCallback((studentId: string, teacherId: string, subject: string, firstMessage: string) => {
    const student = students.find(s => s.id === studentId);
    const teacher = teachers.find(t => t.id === teacherId);
    const now = new Date().toISOString();
    const threadId = uid('th');
    setChatThreads(prev => [
      {
        id: threadId,
        studentId,
        parentUserId: currentUser?.role === 'ortu' ? currentUser.id : 'u_ortu1',
        parentName: student?.parentName || currentUser?.name || 'Orang Tua',
        teacherId,
        teacherName: teacher?.name || 'Wali Kelas',
        subject,
        updatedAt: now,
      },
      ...prev,
    ]);
    setChatMessages(prev => [
      ...prev,
      {
        id: uid('msg'),
        threadId,
        senderId: currentUser?.id || 'system',
        senderName: currentUser?.name || 'Pengguna',
        senderRole: currentUser?.role || 'ortu',
        text: firstMessage,
        timestamp: now,
        read: false,
      },
    ]);
    logActivity('Tambah', 'Pesan', `Memulai percakapan "${subject}"`);
    return threadId;
  }, [students, teachers, currentUser, logActivity]);

  const sendChatMessage = useCallback((threadId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    const now = new Date().toISOString();
    setChatMessages(prev => [
      ...prev,
      {
        id: uid('msg'),
        threadId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        text: text.trim(),
        timestamp: now,
        read: false,
      },
    ]);
    setChatThreads(prev => prev.map(t => (t.id === threadId ? { ...t, updatedAt: now } : t)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
  }, [currentUser]);

  const markThreadRead = useCallback((threadId: string) => {
    if (!currentUser) return;
    setChatMessages(prev => prev.map(m => (m.threadId === threadId && m.senderId !== currentUser.id && !m.read ? { ...m, read: true } : m)));
  }, [currentUser]);

  const visibleNotifications = currentUser ? notifications.filter(n => !n.targetRoles || n.targetRoles.includes(currentUser.role)) : [];
  const unreadNotifCount = visibleNotifications.filter(n => !n.read).length;

  const markNotificationRead = useCallback((id: string) => setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n))), []);
  const markAllNotificationsRead = useCallback(() => setNotifications(prev => prev.map(n => ({ ...n, read: true }))), []);
  const deleteNotification = useCallback((id: string) => setNotifications(prev => prev.filter(n => n.id !== id)), []);

  const addQuizHistory = useCallback((item: Omit<QuizHistoryItem, 'id' | 'userId' | 'userName' | 'date'>) => {
    setQuizHistory(prev => [{ ...item, id: uid('qh'), userId: currentUser?.id || 'guest', userName: currentUser?.name || 'Siswa', date: todayISO() }, ...prev].slice(0, 50));
    logActivity('Tambah', 'Kuis Interaktif', `Menyelesaikan kuis ${item.subject} dengan skor ${item.score}`);
  }, [currentUser, logActivity]);

  // School Events (synced with Calendar)
  const addSchoolEvent = useCallback((data: Omit<SchoolEvent, 'id' | 'calendarEventId'>) => {
    const calId = uid('ev');
    const created: SchoolEvent = { ...data, id: uid('sev'), calendarEventId: calId };
    setSchoolEvents(prev => [created, ...prev]);
    setCalendarEvents(prev => [
      {
        id: calId,
        title: data.title,
        date: data.date,
        endDate: data.endDate,
        category: data.category,
        description: `${data.description}${data.pic ? ` (PJ: ${data.pic})` : ''}`,
        location: data.location,
      },
      ...prev,
    ]);
    logActivity('Tambah', 'Manajemen Kegiatan', `Menambahkan kegiatan "${created.title}" & sinkron ke kalender`);
  }, [logActivity]);

  const updateSchoolEvent = useCallback((id: string, data: Partial<Omit<SchoolEvent, 'id'>>) => {
    setSchoolEvents(prev => {
      const target = prev.find(e => e.id === id);
      const updated = prev.map(e => (e.id === id ? { ...e, ...data } : e));
      if (target?.calendarEventId) {
        const merged = { ...target, ...data };
        setCalendarEvents(cPrev =>
          cPrev.map(c =>
            c.id === target.calendarEventId
              ? {
                  ...c,
                  title: merged.title,
                  date: merged.date,
                  endDate: merged.endDate,
                  category: merged.category,
                  description: `${merged.description}${merged.pic ? ` (PJ: ${merged.pic})` : ''}`,
                  location: merged.location,
                }
              : c
          )
        );
      }
      return updated;
    });
    logActivity('Edit', 'Manajemen Kegiatan', `Memperbarui kegiatan sekolah`);
  }, [logActivity]);

  const deleteSchoolEvent = useCallback((id: string) => {
    setSchoolEvents(prev => {
      const target = prev.find(e => e.id === id);
      if (target?.calendarEventId) {
        setCalendarEvents(cPrev => cPrev.filter(c => c.id !== target.calendarEventId));
      }
      return prev.filter(e => e.id !== id);
    });
    logActivity('Hapus', 'Manajemen Kegiatan', `Menghapus kegiatan sekolah`);
  }, [logActivity]);

  // Digital Guest Book
  const addGuestBookEntry = useCallback((data: Omit<GuestBookEntry, 'id'>) => {
    const created: GuestBookEntry = { ...data, id: uid('gb') };
    setGuestBookEntries(prev => [created, ...prev]);
    logActivity('Tambah', 'Buku Tamu', `Mencatat tamu "${created.visitorName}" dari ${created.institution}`);
  }, [logActivity]);

  const deleteGuestBookEntry = useCallback((id: string) => {
    setGuestBookEntries(prev => prev.filter(g => g.id !== id));
    logActivity('Hapus', 'Buku Tamu', `Menghapus catatan kunjungan tamu`);
  }, [logActivity]);

  // Inventory
  const addInventoryItem = useCallback((data: Omit<InventoryItem, 'id'>) => {
    const created: InventoryItem = { ...data, id: uid('inv') };
    setInventoryItems(prev => [created, ...prev]);
    logActivity('Tambah', 'Inventaris', `Menambahkan barang "${created.name}" (${created.code})`);
  }, [logActivity]);

  const updateInventoryItem = useCallback((id: string, data: Partial<Omit<InventoryItem, 'id'>>) => {
    setInventoryItems(prev => prev.map(item => (item.id === id ? { ...item, ...data } : item)));
    logActivity('Edit', 'Inventaris', `Memperbarui data inventaris`);
  }, [logActivity]);

  const deleteInventoryItem = useCallback((id: string) => {
    setInventoryItems(prev => prev.filter(item => item.id !== id));
    logActivity('Hapus', 'Inventaris', `Menghapus data inventaris`);
  }, [logActivity]);

  // Certificates
  const addCertificate = useCallback((data: Omit<CertificateRecord, 'id'>) => {
    const created: CertificateRecord = { ...data, id: uid('cert') };
    setCertificates(prev => [created, ...prev]);
    logActivity('Tambah', 'Sertifikat', `Membuat sertifikat untuk "${created.recipientName}"`);
  }, [logActivity]);

  const deleteCertificate = useCallback((id: string) => {
    setCertificates(prev => prev.filter(c => c.id !== id));
    logActivity('Hapus', 'Sertifikat', `Menghapus riwayat sertifikat`);
  }, [logActivity]);

  // Announcement Board
  const addAnnouncementBoard = useCallback((data: Omit<AnnouncementBoardItem, 'id'>) => {
    const created: AnnouncementBoardItem = { ...data, id: uid('ab') };
    setAnnouncementBoard(prev => [created, ...prev]);
    if (created.isPriority) {
      setNotifications(prev => [
        {
          id: uid('notif'),
          type: 'pengumuman',
          title: `Pengumuman Penting: ${created.title}`,
          message: created.content.slice(0, 120),
          timestamp: new Date().toISOString(),
          read: false,
          targetModule: 'papan_pengumuman',
        },
        ...prev,
      ]);
    }
    logActivity('Tambah', 'Papan Pengumuman', `Mempublikasikan "${created.title}"`);
  }, [logActivity]);

  const updateAnnouncementBoard = useCallback((id: string, data: Partial<Omit<AnnouncementBoardItem, 'id'>>) => {
    setAnnouncementBoard(prev => prev.map(a => (a.id === id ? { ...a, ...data } : a)));
    logActivity('Edit', 'Papan Pengumuman', `Memperbarui pengumuman`);
  }, [logActivity]);

  const deleteAnnouncementBoard = useCallback((id: string) => {
    setAnnouncementBoard(prev => prev.filter(a => a.id !== id));
    logActivity('Hapus', 'Papan Pengumuman', `Menghapus pengumuman`);
  }, [logActivity]);

  const addUserAccount = useCallback((data: Omit<UserAccount, 'id' | 'createdAt'>) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, error: 'Hanya Administrator yang dapat menambah akun baru.' };
    }
    const cleanUsername = data.username.trim();
    if (!cleanUsername) return { ok: false, error: 'Username wajib diisi.' };
    if (users.some(u => u.username.toLowerCase() === cleanUsername.toLowerCase())) {
      return { ok: false, error: 'Username sudah digunakan.' };
    }
    const resolvedStatus = data.status || (data.isActive ? 'Aktif' : 'Nonaktif');
    const created: UserAccount = {
      ...data,
      username: cleanUsername,
      status: resolvedStatus,
      isActive: resolvedStatus === 'Aktif',
      id: uid('u'),
      createdAt: new Date().toISOString(),
    };
    setUsers(prev => [...prev, created]);
    logActivity('Tambah', 'Manajemen Akun', `Menambahkan akun "${created.username}" (${created.name} — ${created.role})`);
    return { ok: true };
  }, [currentUser, users, logActivity]);

  const updateUserAccount = useCallback((id: string, data: Partial<Omit<UserAccount, 'id' | 'createdAt'>>) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, error: 'Hanya Administrator yang dapat mengubah akun pengguna.' };
    }
    if (data.username && users.some(u => u.id !== id && u.username.toLowerCase() === data.username!.trim().toLowerCase())) {
      return { ok: false, error: 'Username sudah digunakan akun lain.' };
    }
    const target = users.find(u => u.id === id);
    if (id === currentUser?.id && data.role && data.role !== currentUser.role) {
      return { ok: false, error: 'Tidak dapat mengubah role akun yang sedang Anda gunakan.' };
    }
    setUsers(prev =>
      prev.map(u => {
        if (u.id !== id) return u;
        const resolvedStatus =
          data.status ?? (typeof data.isActive === 'boolean' ? (data.isActive ? 'Aktif' : 'Nonaktif') : u.status || (u.isActive ? 'Aktif' : 'Nonaktif'));
        return {
          ...u,
          ...data,
          username: data.username ? data.username.trim() : u.username,
          status: resolvedStatus,
          isActive: resolvedStatus === 'Aktif',
        };
      })
    );
    logActivity('Edit', 'Manajemen Akun', `Memperbarui akun "${data.username || target?.username || id}" (${target?.name || ''})`);
    return { ok: true };
  }, [users, currentUser, logActivity]);

  const deleteUserAccount = useCallback((id: string) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, error: 'Hanya Administrator yang dapat menghapus akun pengguna.' };
    }
    if (id === currentUser?.id) return { ok: false, error: 'Tidak dapat menghapus akun yang sedang login.' };
    const target = users.find(u => u.id === id);
    setUsers(prev => prev.filter(u => u.id !== id));
    logActivity(
      'Hapus',
      'Manajemen Akun',
      `Menghapus akun "${target?.username || id}" (${target?.name || 'Pengguna'} — ${target?.role || '-'})`
    );
    return { ok: true };
  }, [currentUser, users, logActivity]);

  const resetUserPassword = useCallback((id: string, tempPassword: string) => {
    if (currentUser?.role !== 'admin') {
      return { ok: false, error: 'Hanya Administrator yang dapat mereset password pengguna.' };
    }
    if (!tempPassword || tempPassword.length < 6) {
      return { ok: false, error: 'Password sementara minimal 6 karakter.' };
    }
    const target = users.find(u => u.id === id);
    if (!target) return { ok: false, error: 'Akun tidak ditemukan.' };
    setUsers(prev =>
      prev.map(u => (u.id === id ? { ...u, password: tempPassword, mustChangePassword: true } : u))
    );
    logActivity('Edit', 'Manajemen Akun', `Reset password untuk akun "${target.username}" (${target.name})`);
    pushNotification(
      'pengumuman',
      'Reset Password Berhasil',
      `Password sementara telah dibuat untuk akun "${target.username}". Pengguna wajib mengganti password saat login berikutnya.`,
      'akun',
      ['admin']
    );
    return { ok: true };
  }, [currentUser, users, logActivity, pushNotification]);

  const updateMyProfile = useCallback((patch: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    photoUrl?: string;
    password?: string;
    notifPrefs?: NotificationPreferences;
  }) => {
    if (!currentUser) return { ok: false, error: 'Tidak ada sesi pengguna aktif.' };
    setUsers(prev =>
      prev.map(u =>
        u.id === currentUser.id
          ? { ...u, ...patch, ...(patch.password ? { mustChangePassword: false } : {}) }
          : u
      )
    );
    logActivity('Edit', 'Profil Saya', patch.password ? 'Mengganti password akun pengguna' : 'Memperbarui profil akun pengguna');
    return { ok: true };
  }, [currentUser, logActivity]);

  // 71. Class Promotion & 72. Alumni
  const processClassPromotion = useCallback((
    sourceClass: string,
    targetClass: string,
    promoteIds: string[],
    retainIds: string[],
    graduateToAlumni: boolean
  ) => {
    const promoted = students.filter(s => promoteIds.includes(s.id));
    const retained = students.filter(s => retainIds.includes(s.id));
    if (graduateToAlumni) {
      const year = new Date().getFullYear();
      setAlumniRecords(prev => [
        ...promoted.map(s => ({
          id: uid('al'),
          name: s.name,
          nis: s.nis,
          graduationYear: year,
          lastClass: sourceClass,
          contact: s.phone || s.parentPhone || '-',
          status: `Lulusan ${year}`,
          notes: 'Diluluskan melalui sistem kenaikan kelas otomatis.',
        })),
        ...prev,
      ]);
      setStudents(prev => prev.filter(s => !promoteIds.includes(s.id)));
    } else {
      setStudents(prev =>
        prev.map(s => (promoteIds.includes(s.id) ? { ...s, class: targetClass } : s))
      );
    }
    setPromotionHistory(prev => [
      {
        id: uid('pr'),
        date: todayISO(),
        sourceClass,
        targetClass: graduateToAlumni ? 'LULUS (Alumni)' : targetClass,
        promotedNames: promoted.map(s => s.name),
        retainedNames: retained.map(s => s.name),
        processedBy: currentUser?.name || 'Admin',
      },
      ...prev,
    ]);
    logActivity(
      'Edit',
      'Kenaikan Kelas',
      `Memproses ${promoted.length} siswa dari ${sourceClass} ke ${graduateToAlumni ? 'Alumni' : targetClass} (${retained.length} tinggal kelas)`
    );
  }, [students, currentUser, logActivity]);

  const addAlumni = useCallback((data: Omit<AlumniRecord, 'id'>) => {
    setAlumniRecords(prev => [{ ...data, id: uid('al') }, ...prev]);
    logActivity('Tambah', 'Alumni', `Menambahkan data alumni "${data.name}"`);
  }, [logActivity]);
  const updateAlumni = useCallback((id: string, data: Partial<Omit<AlumniRecord, 'id'>>) => {
    setAlumniRecords(prev => prev.map(a => (a.id === id ? { ...a, ...data } : a)));
    logActivity('Edit', 'Alumni', `Memperbarui data alumni`);
  }, [logActivity]);
  const deleteAlumni = useCallback((id: string) => {
    setAlumniRecords(prev => prev.filter(a => a.id !== id));
    logActivity('Hapus', 'Alumni', `Menghapus data alumni`);
  }, [logActivity]);

  // 73. Student Transfers
  const addStudentTransfer = useCallback((data: Omit<StudentTransfer, 'id'>) => {
    setStudentTransfers(prev => [{ ...data, id: uid('tr') }, ...prev]);
    logActivity('Tambah', 'Mutasi Siswa', `Mencatat ${data.type} untuk "${data.studentName}"`);
  }, [logActivity]);
  const updateStudentTransferStatus = useCallback((id: string, status: StudentTransfer['status']) => {
    setStudentTransfers(prev => prev.map(t => (t.id === id ? { ...t, status } : t)));
    logActivity('Edit', 'Mutasi Siswa', `Mengubah status mutasi menjadi ${status}`);
  }, [logActivity]);
  const deleteStudentTransfer = useCallback((id: string) => {
    setStudentTransfers(prev => prev.filter(t => t.id !== id));
    logActivity('Hapus', 'Mutasi Siswa', `Menghapus riwayat mutasi siswa`);
  }, [logActivity]);

  // 74. Classrooms
  const addClassroom = useCallback((data: Omit<ClassroomRecord, 'id'>) => {
    setClassrooms(prev => [...prev, { ...data, id: uid('rm') }]);
    logActivity('Tambah', 'Ruang Kelas', `Menambahkan ruangan "${data.name}" (${data.code})`);
  }, [logActivity]);
  const updateClassroom = useCallback((id: string, data: Partial<Omit<ClassroomRecord, 'id'>>) => {
    setClassrooms(prev => prev.map(r => (r.id === id ? { ...r, ...data } : r)));
    logActivity('Edit', 'Ruang Kelas', `Memperbarui data ruang kelas`);
  }, [logActivity]);
  const deleteClassroom = useCallback((id: string) => {
    setClassrooms(prev => prev.filter(r => r.id !== id));
    logActivity('Hapus', 'Ruang Kelas', `Menghapus ruang kelas`);
  }, [logActivity]);

  // 75. Facility Loans
  const addFacilityLoan = useCallback((data: Omit<FacilityLoan, 'id'>) => {
    setFacilityLoans(prev => [{ ...data, id: uid('fl') }, ...prev]);
    logActivity('Pinjam', 'Peminjaman Fasilitas', `Peminjaman "${data.itemName}" oleh ${data.borrowerName}`);
  }, [logActivity]);
  const updateFacilityLoanStatus = useCallback((id: string, status: FacilityLoan['status']) => {
    setFacilityLoans(prev => prev.map(f => (f.id === id ? { ...f, status } : f)));
    logActivity('Edit', 'Peminjaman Fasilitas', `Status peminjaman diubah menjadi ${status}`);
  }, [logActivity]);
  const deleteFacilityLoan = useCallback((id: string) => {
    setFacilityLoans(prev => prev.filter(f => f.id !== id));
    logActivity('Hapus', 'Peminjaman Fasilitas', `Menghapus riwayat peminjaman fasilitas`);
  }, [logActivity]);

  // 76. Remedial
  const addRemedialRecord = useCallback((data: Omit<RemedialRecord, 'id'>) => {
    setRemedialRecords(prev => [{ ...data, id: uid('rem') }, ...prev]);
    logActivity('Tambah', 'Remedial', `Menjadwalkan remedial ${data.subject}`);
  }, [logActivity]);
  const updateRemedialRecord = useCallback((id: string, data: Partial<Omit<RemedialRecord, 'id'>>) => {
    setRemedialRecords(prev => prev.map(r => (r.id === id ? { ...r, ...data } : r)));
    logActivity('Edit', 'Remedial', `Memperbarui nilai/status remedial`);
  }, [logActivity]);
  const deleteRemedialRecord = useCallback((id: string) => {
    setRemedialRecords(prev => prev.filter(r => r.id !== id));
    logActivity('Hapus', 'Remedial', `Menghapus data remedial`);
  }, [logActivity]);

  // 77. Question Bank
  const addBankQuestion = useCallback((data: Omit<BankQuestion, 'id'>) => {
    setBankQuestions(prev => [{ ...data, id: uid('bq') }, ...prev]);
    logActivity('Tambah', 'Bank Soal', `Menambahkan soal ${data.subject} (${data.difficulty})`);
  }, [logActivity]);
  const deleteBankQuestion = useCallback((id: string) => {
    setBankQuestions(prev => prev.filter(q => q.id !== id));
    logActivity('Hapus', 'Bank Soal', `Menghapus soal dari bank soal`);
  }, [logActivity]);

  // 78. Surveys
  const addSurveyResponse = useCallback((data: Omit<SurveyResponse, 'id' | 'createdAt'>) => {
    setSurveyResponses(prev => [{ ...data, id: uid('sv'), createdAt: todayISO() }, ...prev]);
    logActivity('Tambah', 'Survei Kepuasan', `Mengirim penilaian survei ${data.category} (${data.rating}/5)`);
  }, [logActivity]);

  // 79. Student Progress Notes
  const upsertProgressNote = useCallback((data: Omit<StudentProgressNote, 'id' | 'updatedAt'> & { id?: string }) => {
    const nowDate = todayISO();
    setProgressNotes(prev => {
      if (data.id) {
        return prev.map(p => (p.id === data.id ? { ...p, ...data, id: data.id!, updatedAt: nowDate } : p));
      }
      return [{ ...data, id: uid('pn'), updatedAt: nowDate }, ...prev];
    });
    logActivity('Edit', 'Perkembangan Siswa', `Menyimpan catatan perkembangan siswa semester ${data.semester}`);
  }, [logActivity]);
  const deleteProgressNote = useCallback((id: string) => {
    setProgressNotes(prev => prev.filter(p => p.id !== id));
    logActivity('Hapus', 'Perkembangan Siswa', `Menghapus catatan perkembangan siswa`);
  }, [logActivity]);

  // 80. Consultations
  const addConsultation = useCallback((data: Omit<TeacherConsultation, 'id' | 'status'>) => {
    setConsultations(prev => [{ ...data, id: uid('cs'), status: 'Menunggu' }, ...prev]);
    logActivity('Tambah', 'Konsultasi Guru', `Pengajuan konsultasi oleh ${data.parentName}`);
  }, [logActivity]);
  const updateConsultationStatus = useCallback((id: string, status: TeacherConsultation['status'], teacherNote?: string) => {
    setConsultations(prev => prev.map(c => (c.id === id ? { ...c, status, teacherNote: teacherNote ?? c.teacherNote } : c)));
    logActivity('Edit', 'Konsultasi Guru', `Status konsultasi diubah menjadi ${status}`);
  }, [logActivity]);
  const deleteConsultation = useCallback((id: string) => {
    setConsultations(prev => prev.filter(c => c.id !== id));
    logActivity('Hapus', 'Konsultasi Guru', `Menghapus riwayat konsultasi`);
  }, [logActivity]);

  const exportBackupSnapshot = useCallback((): AppDataSnapshot => {
    const ts = new Date().toISOString();
    setLastBackupAt(ts);
    writeStorage(STORAGE_KEYS.lastBackupAt, ts);
    logActivity('Backup', 'Backup & Restore', 'Mengekspor seluruh data ke JSON');
    return {
      version: 3,
      exportedAt: ts,
      data: {
        users,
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
        chatMessages,
        notifications,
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
      },
    };
  }, [
    users, students, teachers, schoolClasses, subjectItems, academicYears,
    extracurriculars, assignments, exams, achievements, violations, counselingRecords,
    ppdbApplications, letterRequests, facilities, sppPayments, suggestions, documents,
    schedules, attendances, grades, news, books, loans, calendarEvents,
    chatThreads, chatMessages, notifications, activityLogs, quizHistory,
    schoolEvents, guestBookEntries, inventoryItems, certificates, announcementBoard,
    promotionHistory, alumniRecords, studentTransfers, classrooms, facilityLoans,
    remedialRecords, bankQuestions, surveyResponses, progressNotes, consultations, logActivity,
  ]);

  const importBackupSnapshot = useCallback((rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson) as AppDataSnapshot;
      if (!parsed?.data || typeof parsed.data !== 'object') {
        return { ok: false, error: 'Format file JSON tidak valid.' };
      }
      const d = parsed.data;
      if (!Array.isArray(d.users) || !Array.isArray(d.students) || !Array.isArray(d.teachers)) {
        return { ok: false, error: 'Struktur backup tidak lengkap.' };
      }
      setUsers(d.users);
      setStudents(d.students);
      setTeachers(d.teachers);
      if (Array.isArray(d.schoolClasses)) setSchoolClasses(d.schoolClasses);
      if (Array.isArray(d.subjectItems)) setSubjectItems(d.subjectItems);
      if (Array.isArray(d.academicYears)) setAcademicYears(d.academicYears);
      if (Array.isArray(d.extracurriculars)) setExtracurriculars(d.extracurriculars);
      if (Array.isArray(d.assignments)) setAssignments(d.assignments);
      if (Array.isArray(d.exams)) setExams(d.exams);
      if (Array.isArray(d.achievements)) setAchievements(d.achievements);
      if (Array.isArray(d.violations)) setViolations(d.violations);
      if (Array.isArray(d.counselingRecords)) setCounselingRecords(d.counselingRecords);
      if (Array.isArray(d.ppdbApplications)) setPPDBApplications(d.ppdbApplications);
      if (Array.isArray(d.letterRequests)) setLetterRequests(d.letterRequests);
      if (Array.isArray(d.facilities)) setFacilities(d.facilities);
      if (Array.isArray(d.sppPayments)) setSPPPayments(d.sppPayments);
      if (Array.isArray(d.suggestions)) setSuggestions(d.suggestions);
      if (Array.isArray(d.documents)) setDocuments(d.documents);
      if (Array.isArray(d.schedules)) setSchedules(d.schedules);
      if (Array.isArray(d.attendances)) setAttendances(d.attendances);
      if (Array.isArray(d.grades)) setGrades(d.grades);
      if (Array.isArray(d.news)) setNews(d.news);
      if (Array.isArray(d.books)) setBooks(d.books);
      if (Array.isArray(d.loans)) setLoans(d.loans);
      if (Array.isArray(d.calendarEvents)) setCalendarEvents(d.calendarEvents);
      if (Array.isArray(d.chatThreads)) setChatThreads(d.chatThreads);
      if (Array.isArray(d.chatMessages)) setChatMessages(d.chatMessages);
      if (Array.isArray(d.notifications)) setNotifications(d.notifications);
      if (Array.isArray(d.activityLogs)) setActivityLogs(d.activityLogs);
      if (Array.isArray(d.quizHistory)) setQuizHistory(d.quizHistory);
      if (Array.isArray(d.schoolEvents)) setSchoolEvents(d.schoolEvents);
      if (Array.isArray(d.guestBookEntries)) setGuestBookEntries(d.guestBookEntries);
      if (Array.isArray(d.inventoryItems)) setInventoryItems(d.inventoryItems);
      if (Array.isArray(d.certificates)) setCertificates(d.certificates);
      if (Array.isArray(d.announcementBoard)) setAnnouncementBoard(d.announcementBoard);
      if (Array.isArray(d.promotionHistory)) setPromotionHistory(d.promotionHistory);
      if (Array.isArray(d.alumniRecords)) setAlumniRecords(d.alumniRecords);
      if (Array.isArray(d.studentTransfers)) setStudentTransfers(d.studentTransfers);
      if (Array.isArray(d.classrooms)) setClassrooms(d.classrooms);
      if (Array.isArray(d.facilityLoans)) setFacilityLoans(d.facilityLoans);
      if (Array.isArray(d.remedialRecords)) setRemedialRecords(d.remedialRecords);
      if (Array.isArray(d.bankQuestions)) setBankQuestions(d.bankQuestions);
      if (Array.isArray(d.surveyResponses)) setSurveyResponses(d.surveyResponses);
      if (Array.isArray(d.progressNotes)) setProgressNotes(d.progressNotes);
      if (Array.isArray(d.consultations)) setConsultations(d.consultations);
      logActivity('Restore', 'Backup & Restore', 'Memulihkan data dari backup JSON');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Berkas JSON rusak atau tidak dapat dibaca.' };
    }
  }, [logActivity]);

  const resetData = useCallback((modules: ResettableModule[] | 'all') => {
    const allKeys: ResettableModule[] = [
      'users', 'students', 'teachers', 'schoolClasses', 'subjectItems', 'academicYears',
      'extracurriculars', 'assignments', 'exams', 'achievements', 'violations', 'counselingRecords',
      'ppdbApplications', 'letterRequests', 'facilities', 'sppPayments', 'suggestions', 'documents',
      'schedules', 'attendances', 'grades', 'news', 'books', 'loans', 'calendarEvents',
      'chat', 'notifications', 'activityLogs', 'quizHistory',
      'schoolEvents', 'guestBookEntries', 'inventoryItems', 'certificates', 'announcementBoard',
      'promotionHistory', 'alumniRecords', 'studentTransfers', 'classrooms', 'facilityLoans',
      'remedialRecords', 'bankQuestions', 'surveyResponses', 'progressNotes', 'consultations',
    ];
    const targets = modules === 'all' ? allKeys : modules;
    targets.forEach(m => {
      if (m === 'users') setUsers(INITIAL_USERS);
      if (m === 'students') setStudents(INITIAL_STUDENTS);
      if (m === 'teachers') setTeachers(INITIAL_TEACHERS);
      if (m === 'schoolClasses') setSchoolClasses(INITIAL_SCHOOL_CLASSES);
      if (m === 'subjectItems') setSubjectItems(INITIAL_SUBJECT_ITEMS);
      if (m === 'academicYears') setAcademicYears(INITIAL_ACADEMIC_YEARS);
      if (m === 'extracurriculars') setExtracurriculars(INITIAL_EXTRACURRICULARS);
      if (m === 'assignments') setAssignments(INITIAL_ASSIGNMENTS);
      if (m === 'exams') setExams(INITIAL_EXAMS);
      if (m === 'achievements') setAchievements(INITIAL_ACHIEVEMENTS);
      if (m === 'violations') setViolations(INITIAL_VIOLATIONS);
      if (m === 'counselingRecords') setCounselingRecords(INITIAL_COUNSELING);
      if (m === 'ppdbApplications') setPPDBApplications(INITIAL_PPDB);
      if (m === 'letterRequests') setLetterRequests(INITIAL_LETTERS);
      if (m === 'facilities') setFacilities(INITIAL_FACILITIES);
      if (m === 'sppPayments') setSPPPayments(INITIAL_SPP_PAYMENTS);
      if (m === 'suggestions') setSuggestions(INITIAL_SUGGESTIONS);
      if (m === 'documents') setDocuments(INITIAL_DOCUMENTS);
      if (m === 'schedules') setSchedules(INITIAL_SCHEDULES);
      if (m === 'attendances') setAttendances(INITIAL_ATTENDANCES);
      if (m === 'grades') setGrades(INITIAL_GRADES);
      if (m === 'news') setNews(INITIAL_NEWS);
      if (m === 'books') setBooks(INITIAL_BOOKS);
      if (m === 'loans') setLoans(INITIAL_LOANS);
      if (m === 'calendarEvents') setCalendarEvents(INITIAL_CALENDAR_EVENTS);
      if (m === 'chat') { setChatThreads(INITIAL_CHAT_THREADS); setChatMessages(INITIAL_CHAT_MESSAGES); }
      if (m === 'notifications') setNotifications(INITIAL_NOTIFICATIONS);
      if (m === 'activityLogs') setActivityLogs(INITIAL_ACTIVITY_LOGS);
      if (m === 'quizHistory') setQuizHistory(INITIAL_QUIZ_HISTORY);
      if (m === 'schoolEvents') setSchoolEvents(INITIAL_SCHOOL_EVENTS);
      if (m === 'guestBookEntries') setGuestBookEntries(INITIAL_GUEST_BOOK);
      if (m === 'inventoryItems') setInventoryItems(INITIAL_INVENTORY);
      if (m === 'certificates') setCertificates(INITIAL_CERTIFICATES);
      if (m === 'announcementBoard') setAnnouncementBoard(INITIAL_ANNOUNCEMENT_BOARD);
      if (m === 'promotionHistory') setPromotionHistory(INITIAL_PROMOTION_HISTORY);
      if (m === 'alumniRecords') setAlumniRecords(INITIAL_ALUMNI);
      if (m === 'studentTransfers') setStudentTransfers(INITIAL_TRANSFERS);
      if (m === 'classrooms') setClassrooms(INITIAL_CLASSROOMS);
      if (m === 'facilityLoans') setFacilityLoans(INITIAL_FACILITY_LOANS);
      if (m === 'remedialRecords') setRemedialRecords(INITIAL_REMEDIAL);
      if (m === 'bankQuestions') setBankQuestions(INITIAL_BANK_QUESTIONS);
      if (m === 'surveyResponses') setSurveyResponses(INITIAL_SURVEYS);
      if (m === 'progressNotes') setProgressNotes(INITIAL_PROGRESS_NOTES);
      if (m === 'consultations') setConsultations(INITIAL_CONSULTATIONS);
    });
    if (modules === 'all') {
      setCurrentUserId('u_admin');
      setActiveModule('dashboard');
    }
    logActivity('Reset', 'Backup & Restore', modules === 'all' ? 'Mereset seluruh data ke setelan awal' : `Mereset modul: ${targets.join(', ')}`);
  }, [logActivity]);

  return (
    <AppContext.Provider
      value={{
        theme, toggleTheme,
        language, setLanguage, toggleLanguage,
        onboardingDone, completeOnboarding, resetOnboarding,
        lastBackupAt, updateMyProfile,
        appearance, updateAppearance, resetAppearance,
        dashboardLayout, updateDashboardLayout, resetDashboardLayout,
        notFoundRoute, triggerNotFound, clearNotFound,
        activeModule, navPayload, navigate, clearNavPayload, allowedModules,
        currentUser, isLoggingOut, loginAttempts, lockoutRemainingSec, loginPortal, login, logout,
        bookmarks, toggleMenuBookmark, toggleNewsBookmark, toggleBookBookmark,
        users, students, teachers, schoolClasses, subjectItems, academicYears, activeAcademicYear,
        extracurriculars, assignments, exams, achievements, violations, counselingRecords,
        ppdbApplications, letterRequests, facilities, sppPayments, suggestions, documents,
        schedules, attendances, grades, news, books, loans, calendarEvents,
        chatThreads, chatMessages, notifications, activityLogs, quizHistory,
        schoolEvents, guestBookEntries, inventoryItems, certificates, announcementBoard,
        promotionHistory, alumniRecords, studentTransfers, classrooms, facilityLoans,
        remedialRecords, bankQuestions, surveyResponses, progressNotes, consultations,
        addSchoolClass, updateSchoolClass, deleteSchoolClass,
        addSubjectItem, updateSubjectItem, deleteSubjectItem,
        addAcademicYear, setActiveAcademicYear, toggleArchiveAcademicYear, deleteAcademicYear,
        addExtracurricular, updateExtracurricular, deleteExtracurricular,
        registerExtracurricularMember, toggleExtracurricularMemberStatus, removeExtracurricularMember,
        addAssignment, updateAssignment, deleteAssignment, toggleAssignmentDone,
        addExam, updateExam, deleteExam,
        addAchievement, deleteAchievement,
        addViolation, updateViolation, deleteViolation,
        addCounseling, updateCounseling, deleteCounseling,
        addPPDBApplication, updatePPDBStatus, deletePPDBApplication,
        addLetterRequest, updateLetterStatus, deleteLetterRequest,
        addFacility, updateFacility, deleteFacility,
        addSPPPayment, markSPPPaid, deleteSPPPayment,
        addSuggestion, replySuggestion, deleteSuggestion,
        addDocument, deleteDocument,
        addSchoolEvent, updateSchoolEvent, deleteSchoolEvent,
        addGuestBookEntry, deleteGuestBookEntry,
        addInventoryItem, updateInventoryItem, deleteInventoryItem,
        addCertificate, deleteCertificate,
        addAnnouncementBoard, updateAnnouncementBoard, deleteAnnouncementBoard,
        processClassPromotion, addAlumni, updateAlumni, deleteAlumni,
        addStudentTransfer, updateStudentTransferStatus, deleteStudentTransfer,
        addClassroom, updateClassroom, deleteClassroom,
        addFacilityLoan, updateFacilityLoanStatus, deleteFacilityLoan,
        addRemedialRecord, updateRemedialRecord, deleteRemedialRecord,
        addBankQuestion, deleteBankQuestion,
        addSurveyResponse,
        upsertProgressNote, deleteProgressNote,
        addConsultation, updateConsultationStatus, deleteConsultation,
        addStudent, updateStudent, deleteStudent, moveStudentClass,
        addTeacher, updateTeacher, deleteTeacher,
        upsertScheduleSlot, deleteScheduleSlot,
        saveAttendance, saveGrade,
        addNews, updateNews, deleteNews,
        addBook, updateBook, deleteBook, borrowBook, returnBook,
        addCalendarEvent, updateCalendarEvent, deleteCalendarEvent,
        createChatThread, sendChatMessage, markThreadRead,
        visibleNotifications, unreadNotifCount, pushNotification, markNotificationRead, markAllNotificationsRead, deleteNotification,
        addQuizHistory,
        addUserAccount, updateUserAccount, deleteUserAccount, resetUserPassword,
        exportBackupSnapshot, importBackupSnapshot, resetData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
};
