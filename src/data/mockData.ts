import {
  Student,
  Teacher,
  News,
  Book,
  ClassName,
  Subject,
  ScheduleSlot,
  UserAccount,
  AttendanceRecord,
  GradeRecord,
  LoanRecord,
  CalendarEvent,
  ChatThread,
  ChatMessage,
  NotificationItem,
  ActivityLog,
  QuizHistoryItem,
  SchoolClass,
  SubjectItem,
  AcademicYear,
  Extracurricular,
  Assignment,
  ExamSchedule,
  Achievement,
  ViolationRecord,
  CounselingRecord,
  PPDBApplication,
  LetterRequest,
  FacilityItem,
  SPPPayment,
  SuggestionItem,
  SchoolDocument,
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
} from '../types';
import { DAYS, offsetDaysISO, todayISO } from '../utils/helpers';

export const CLASSES: ClassName[] = ['7A', '7B', '8A', '8B', '9A', '9B'];

export const SUBJECTS: Subject[] = [
  'Matematika',
  'IPA',
  'IPS',
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'PKn',
  'Seni Budaya',
  'Olahraga',
];

export const SUBJECT_STYLES: Record<string, { light: string; dark: string; text: string }> = {
  Matematika: { light: '#eff6ff', dark: 'rgba(59,130,246,0.16)', text: '#1d4ed8' },
  IPA: { light: '#ecfdf5', dark: 'rgba(16,185,129,0.16)', text: '#047857' },
  IPS: { light: '#fffbeb', dark: 'rgba(245,158,11,0.16)', text: '#b45309' },
  'Bahasa Indonesia': { light: '#eef2ff', dark: 'rgba(99,102,241,0.16)', text: '#4338ca' },
  'Bahasa Inggris': { light: '#fdf4ff', dark: 'rgba(192,38,211,0.16)', text: '#a21caf' },
  PKn: { light: '#f1f5f9', dark: 'rgba(148,163,184,0.16)', text: '#334155' },
  'Seni Budaya': { light: '#fff7ed', dark: 'rgba(249,115,22,0.16)', text: '#c2410c' },
  Olahraga: { light: '#f0fdfa', dark: 'rgba(20,184,166,0.16)', text: '#0f766e' },
};

export const INITIAL_SCHOOL_CLASSES: SchoolClass[] = [
  { id: 'c_7a', name: '7A', gradeLevel: 7, homeroomTeacherId: 't1', capacity: 32, room: 'Gedung A Lt. 1' },
  { id: 'c_7b', name: '7B', gradeLevel: 7, homeroomTeacherId: 't2', capacity: 32, room: 'Gedung A Lt. 1' },
  { id: 'c_8a', name: '8A', gradeLevel: 8, homeroomTeacherId: 't3', capacity: 32, room: 'Gedung A Lt. 2' },
  { id: 'c_8b', name: '8B', gradeLevel: 8, homeroomTeacherId: 't4', capacity: 32, room: 'Gedung A Lt. 2' },
  { id: 'c_9a', name: '9A', gradeLevel: 9, homeroomTeacherId: 't5', capacity: 32, room: 'Gedung B Lt. 1' },
  { id: 'c_9b', name: '9B', gradeLevel: 9, homeroomTeacherId: 't6', capacity: 32, room: 'Gedung B Lt. 1' },
];

export const INITIAL_SUBJECT_ITEMS: SubjectItem[] = [
  { id: 'sub1', name: 'Matematika', code: 'MTK', teacherId: 't1', hoursPerWeek: 5, kkm: 75 },
  { id: 'sub2', name: 'IPA', code: 'IPA', teacherId: 't2', hoursPerWeek: 5, kkm: 75 },
  { id: 'sub3', name: 'IPS', code: 'IPS', teacherId: 't3', hoursPerWeek: 4, kkm: 72 },
  { id: 'sub4', name: 'Bahasa Indonesia', code: 'BIN', teacherId: 't4', hoursPerWeek: 5, kkm: 75 },
  { id: 'sub5', name: 'Bahasa Inggris', code: 'BIG', teacherId: 't5', hoursPerWeek: 4, kkm: 75 },
  { id: 'sub6', name: 'PKn', code: 'PKN', teacherId: 't6', hoursPerWeek: 3, kkm: 75 },
  { id: 'sub7', name: 'Seni Budaya', code: 'SBD', teacherId: 't7', hoursPerWeek: 2, kkm: 70 },
  { id: 'sub8', name: 'Olahraga', code: 'PJOK', teacherId: 't8', hoursPerWeek: 3, kkm: 75 },
];

export const INITIAL_ACADEMIC_YEARS: AcademicYear[] = [
  {
    id: 'ay_2627_ganjil',
    year: '2026/2027',
    semester: 'Ganjil',
    isActive: true,
    isArchived: false,
    startDate: '2026-07-13',
    endDate: '2026-12-19',
  },
  {
    id: 'ay_2526_genap',
    year: '2025/2026',
    semester: 'Genap',
    isActive: false,
    isArchived: true,
    startDate: '2026-01-05',
    endDate: '2026-06-20',
  },
  {
    id: 'ay_2526_ganjil',
    year: '2025/2026',
    semester: 'Ganjil',
    isActive: false,
    isArchived: true,
    startDate: '2025-07-14',
    endDate: '2025-12-20',
  },
];

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 't1',
    nip: '198003152005011002',
    name: 'Drs. Budi Santoso, M.Pd',
    subject: 'Matematika',
    classesTaught: ['7A', '7B', '8A'],
    homeroomClass: '7A',
    phone: '0812-3456-7801',
    email: 'budi.santoso@smpn1.sch.id',
  },
  {
    id: 't2',
    nip: '198407212008012004',
    name: 'Siti Aminah, M.Pd',
    subject: 'IPA',
    classesTaught: ['7A', '8A', '9A'],
    homeroomClass: '7B',
    phone: '0812-3456-7802',
    email: 'siti.aminah@smpn1.sch.id',
  },
  {
    id: 't3',
    nip: '197911092004011001',
    name: 'Drs. Agus Salim',
    subject: 'IPS',
    classesTaught: ['7B', '8B', '9B'],
    homeroomClass: '8A',
    phone: '0812-3456-7803',
    email: 'agus.salim@smpn1.sch.id',
  },
  {
    id: 't4',
    nip: '198702142010012009',
    name: 'Rini Wulandari, S.S',
    subject: 'Bahasa Indonesia',
    classesTaught: ['7A', '7B', '8B'],
    homeroomClass: '8B',
    phone: '0812-3456-7804',
    email: 'rini.wulandari@smpn1.sch.id',
  },
  {
    id: 't5',
    nip: '198905032014012011',
    name: 'Anita Wijaya, S.Pd',
    subject: 'Bahasa Inggris',
    classesTaught: ['8A', '8B', '9A', '9B'],
    homeroomClass: '9A',
    phone: '0812-3456-7805',
    email: 'anita.wijaya@smpn1.sch.id',
  },
  {
    id: 't6',
    nip: '198209182009012007',
    name: 'Sri Rahayu, S.Pd',
    subject: 'PKn',
    classesTaught: ['7A', '7B', '9A', '9B'],
    homeroomClass: '9B',
    phone: '0812-3456-7806',
    email: 'sri.rahayu@smpn1.sch.id',
  },
  {
    id: 't7',
    nip: '199104272017011003',
    name: 'Eko Prasetyo, S.Sn',
    subject: 'Seni Budaya',
    classesTaught: ['7A', '7B', '8A', '8B', '9A', '9B'],
    phone: '0812-3456-7807',
    email: 'eko.prasetyo@smpn1.sch.id',
  },
  {
    id: 't8',
    nip: '198812112015011005',
    name: 'Ahmad Faisal, S.Pd',
    subject: 'Olahraga',
    classesTaught: ['7A', '7B', '8A', '8B', '9A', '9B'],
    phone: '0812-3456-7808',
    email: 'ahmad.faisal@smpn1.sch.id',
  },
];

const STUDENT_NAMES: Array<{ name: string; gender: 'L' | 'P'; parent: string }> = [
  { name: 'Aditya Pratama', gender: 'L', parent: 'Hendra Pratama' },
  { name: 'Aulia Rahmadhani', gender: 'P', parent: 'Dewi Lestari' },
  { name: 'Bagas Saputra', gender: 'L', parent: 'Bambang Saputra' },
  { name: 'Citra Kirana Putri', gender: 'P', parent: 'Yuniarti' },
  { name: 'Dimas Arya Wiguna', gender: 'L', parent: 'Slamet Wiguna' },
  { name: 'Eka Putri Ningsih', gender: 'P', parent: 'Suryadi' },
  { name: 'Fajar Nugroho', gender: 'L', parent: 'Wahyu Nugroho' },
  { name: 'Gita Maharani', gender: 'P', parent: 'Ratna Sari' },
  { name: 'Hafizh Al-Farisi', gender: 'L', parent: 'Hasan Basri' },
  { name: 'Intan Permata Sari', gender: 'P', parent: 'Lilis Suryani' },
  { name: 'Joko Prasetyo', gender: 'L', parent: 'Darto Prasetyo' },
  { name: 'Kania Azzahra', gender: 'P', parent: 'Nurmala Dewi' },
  { name: 'Lukman Hakim', gender: 'L', parent: 'M. Yusuf' },
  { name: 'Maya Puspita', gender: 'P', parent: 'Sri Wahyuni' },
  { name: 'Naufal Ramadhan', gender: 'L', parent: 'Rizal Effendi' },
  { name: 'Olivia Salsabila', gender: 'P', parent: 'Taufik Hidayat' },
  { name: 'Pandu Wijaya', gender: 'L', parent: 'Hermawan' },
  { name: 'Qoriatul Hasanah', gender: 'P', parent: 'Abdul Rahman' },
  { name: 'Riko Fernandes', gender: 'L', parent: 'Sugiarto' },
  { name: 'Salsa Bila Nuraini', gender: 'P', parent: 'Mulyani' },
  { name: 'Tegar Prakoso', gender: 'L', parent: 'Suprapto' },
  { name: 'Ulfa Khairunnisa', gender: 'P', parent: 'Zainal Abidin' },
  { name: 'Vino Bastian Putra', gender: 'L', parent: 'Andi Wijaya' },
  { name: 'Wulan Dari', gender: 'P', parent: 'Kurniawan' },
  { name: 'Yoga Mahendra', gender: 'L', parent: 'Gatot Subroto' },
  { name: 'Zahra Amelia', gender: 'P', parent: 'Dedy Kurnia' },
  { name: 'Raka Aditya', gender: 'L', parent: 'Agung Santoso' },
  { name: 'Nadia Safitri', gender: 'P', parent: 'Endang Rahayu' },
  { name: 'Ilham Maulana', gender: 'L', parent: 'Syarifuddin' },
  { name: 'Tiara Andini Putri', gender: 'P', parent: 'Budi Hartono' },
];

export const INITIAL_STUDENTS: Student[] = STUDENT_NAMES.map((item, idx) => {
  const classIndex = Math.floor(idx / 5);
  const cls = CLASSES[classIndex];
  const num = idx + 1;
  return {
    id: `s${num}`,
    nis: `2425${String(num).padStart(3, '0')}`,
    name: item.name,
    class: cls,
    gender: item.gender,
    phone: `0857-2025-${String(1000 + num)}`,
    address: `Jl. Pendidikan No. ${10 + num}, Kota Cerdas`,
    parentName: item.parent,
    parentPhone: `0813-8800-${String(2000 + num)}`,
  };
});

export const INITIAL_USERS: UserAccount[] = [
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
  {
    id: 'u_admin',
    username: 'admin',
    password: 'admin@123',
    name: 'Administrator Sekolah',
    email: 'admin@smpn1.sch.id',
    role: 'admin',
    isActive: true,
    createdAt: '2025-07-01T08:00:00.000Z',
  },
  {
    id: 'u_guru1',
    username: 'guru',
    password: 'admin@123',
    name: 'Drs. Budi Santoso, M.Pd',
    email: 'budi.santoso@smpn1.sch.id',
    role: 'guru',
    isActive: true,
    linkedTeacherId: 't1',
    createdAt: '2025-07-01T08:05:00.000Z',
  },
  {
    id: 'u_siswa1',
    username: 'siswa',
    password: 'admin@123',
    name: 'Aditya Pratama',
    email: 'aditya.7a@smpn1.sch.id',
    role: 'siswa',
    isActive: true,
    linkedStudentId: 's1',
    createdAt: '2025-07-01T08:10:00.000Z',
  },
  {
    id: 'u_ortu1',
    username: 'ortu',
    password: 'admin@123',
    name: 'Hendra Pratama',
    email: 'hendra.pratama@gmail.com',
    role: 'ortu',
    isActive: true,
    linkedStudentId: 's1',
    createdAt: '2025-07-01T08:15:00.000Z',
  },
  {
    id: 'u_guru2',
    username: 'siti.guru',
    password: 'admin@123',
    name: 'Siti Aminah, M.Pd',
    email: 'siti.aminah@smpn1.sch.id',
    role: 'guru',
    isActive: true,
    linkedTeacherId: 't2',
    createdAt: '2025-07-02T08:00:00.000Z',
  },
];

export const INITIAL_SCHEDULES: ScheduleSlot[] = CLASSES.flatMap((cls, cIdx) => {
  const slots: ScheduleSlot[] = [];
  DAYS.forEach((day, dIdx) => {
    const maxHours = day === 'Jumat' ? 5 : day === 'Sabtu' ? 4 : 6;
    for (let hour = 1; hour <= maxHours; hour++) {
      const subIdx = (cIdx * 3 + dIdx * 2 + hour - 1) % SUBJECTS.length;
      const subject = SUBJECTS[subIdx];
      const teacher = INITIAL_TEACHERS.find(t => t.subject === subject) || INITIAL_TEACHERS[0];
      slots.push({
        id: `sch_${cls}_${day}_${hour}`,
        className: cls,
        day,
        hour,
        subject,
        teacherId: teacher.id,
        room: subject === 'Olahraga' ? 'Lapangan' : subject === 'IPA' ? 'Lab IPA' : `R. ${cls}`,
      });
    }
  });
  return slots;
});

export const INITIAL_ATTENDANCES: AttendanceRecord[] = [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((daysAgo, dIdx) => {
  const records: Record<string, 'Hadir' | 'Izin' | 'Sakit' | 'Alpa'> = {};
  INITIAL_STUDENTS.forEach((s, sIdx) => {
    // Make two demo students intentionally below 75% to showcase Smart Attendance alerts
    if (s.id === 's7') {
      records[s.id] = dIdx % 3 === 0 ? 'Alpa' : dIdx % 5 === 0 ? 'Izin' : 'Hadir';
      return;
    }
    if (s.id === 's14') {
      records[s.id] = dIdx % 4 === 0 ? 'Sakit' : dIdx % 3 === 1 ? 'Alpa' : 'Hadir';
      return;
    }
    const seed = (sIdx * 7 + dIdx * 13) % 30;
    if (seed === 0) records[s.id] = 'Alpa';
    else if (seed <= 2) records[s.id] = 'Sakit';
    else if (seed <= 4) records[s.id] = 'Izin';
    else records[s.id] = 'Hadir';
  });
  return { date: offsetDaysISO(-daysAgo), records };
});

export const INITIAL_GRADES: GradeRecord[] = INITIAL_STUDENTS.flatMap((s, sIdx) =>
  SUBJECTS.flatMap((sub, subIdx) => {
    const base = 72 + ((sIdx * 5 + subIdx * 7) % 22);
    return [
      {
        studentId: s.id,
        subject: sub,
        uh: Math.min(100, base + ((sIdx + subIdx) % 6)),
        uts: Math.min(100, base + ((sIdx * 2 + subIdx) % 5) - 2),
        uas: Math.min(100, base + ((sIdx + subIdx * 3) % 7) - 2),
        academicYear: '2026/2027',
        semester: 'Ganjil' as const,
        updatedAt: new Date(Date.now() - subIdx * 86400000).toISOString(),
      },
      {
        studentId: s.id,
        subject: sub,
        uh: Math.min(100, Math.max(62, base - 3 + ((sIdx + subIdx) % 5))),
        uts: Math.min(100, Math.max(62, base - 2 + ((sIdx + subIdx) % 4))),
        uas: Math.min(100, Math.max(62, base - 1 + ((sIdx + subIdx) % 6))),
        academicYear: '2025/2026',
        semester: 'Genap' as const,
        updatedAt: '2026-06-15T08:00:00.000Z',
      },
    ];
  })
);

export const INITIAL_EXTRACURRICULARS: Extracurricular[] = [
  {
    id: 'ex1',
    name: 'Pramuka',
    category: 'Wajib',
    coachName: 'Ahmad Faisal, S.Pd',
    schedule: 'Jumat, 14:30 – 16:30',
    location: 'Lapangan Utama',
    description: 'Kegiatan kepanduan untuk melatih kemandirian, kepemimpinan, dan gotong royong siswa.',
    members: [
      { studentId: 's1', status: 'Aktif', joinedAt: '2026-07-20' },
      { studentId: 's2', status: 'Aktif', joinedAt: '2026-07-20' },
      { studentId: 's6', status: 'Aktif', joinedAt: '2026-07-21' },
    ],
  },
  {
    id: 'ex2',
    name: 'PMR (Palang Merah Remaja)',
    category: 'Sosial',
    coachName: 'Siti Aminah, M.Pd',
    schedule: 'Sabtu, 08:00 – 10:00',
    location: 'Ruang UKS',
    description: 'Pelatihan pertolongan pertama, kesehatan remaja, dan kepedulian sosial di lingkungan sekolah.',
    members: [
      { studentId: 's4', status: 'Aktif', joinedAt: '2026-07-22' },
      { studentId: 's8', status: 'Aktif', joinedAt: '2026-07-22' },
    ],
  },
  {
    id: 'ex3',
    name: 'Paskibra',
    category: 'Sosial',
    coachName: 'Sri Rahayu, S.Pd',
    schedule: 'Selasa & Kamis, 15:00 – 16:30',
    location: 'Halaman Upacara',
    description: 'Pasukan Pengibar Bendera sekolah yang melatih kedisiplinan baris-berbaris dan nasionalisme.',
    members: [
      { studentId: 's3', status: 'Aktif', joinedAt: '2026-07-25' },
      { studentId: 's11', status: 'Aktif', joinedAt: '2026-07-25' },
    ],
  },
  {
    id: 'ex4',
    name: 'Futsal',
    category: 'Olahraga',
    coachName: 'Ahmad Faisal, S.Pd',
    schedule: 'Rabu, 15:30 – 17:00',
    location: 'Lapangan Olahraga',
    description: 'Pembinaan teknik bermain futsal, kebugaran jasmani, dan persiapan turnamen antar sekolah.',
    members: [
      { studentId: 's1', status: 'Aktif', joinedAt: '2026-07-20' },
      { studentId: 's5', status: 'Aktif', joinedAt: '2026-07-23' },
      { studentId: 's7', status: 'Nonaktif', joinedAt: '2026-07-23' },
    ],
  },
  {
    id: 'ex5',
    name: 'Pencak Silat',
    category: 'Olahraga',
    coachName: 'Eko Prasetyo, S.Sn',
    schedule: 'Sabtu, 10:00 – 12:00',
    location: 'Aula SMPN 1',
    description: 'Seni bela diri tradisional Indonesia untuk membina mental, kesehatan, dan pelestarian budaya.',
    members: [
      { studentId: 's9', status: 'Aktif', joinedAt: '2026-07-26' },
      { studentId: 's13', status: 'Aktif', joinedAt: '2026-07-26' },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'tg1',
    title: 'Latihan Persamaan Linear Satu Variabel',
    subject: 'Matematika',
    className: '7A',
    description: 'Kerjakan soal nomor 1–10 pada buku paket halaman 45 beserta langkah penyelesaian lengkap.',
    dueDate: offsetDaysISO(3),
    createdBy: 'Drs. Budi Santoso, M.Pd',
    createdAt: offsetDaysISO(-2),
    completedByStudentIds: ['s2', 's3'],
  },
  {
    id: 'tg2',
    title: 'Laporan Pengamatan Sel Tumbuhan',
    subject: 'IPA',
    className: '7A',
    description: 'Tuliskan hasil praktikum mikroskop menggunakan format laporan praktikum standar dan gambar sel bawang.',
    dueDate: offsetDaysISO(5),
    createdBy: 'Siti Aminah, M.Pd',
    createdAt: offsetDaysISO(-1),
    completedByStudentIds: ['s1'],
  },
  {
    id: 'tg3',
    title: 'Esai Pendek Teks Deskripsi',
    subject: 'Bahasa Indonesia',
    className: '7A',
    description: 'Buat karangan deskripsi tentang lingkungan sekolah minimal 3 paragraf dengan ejaan baku.',
    dueDate: offsetDaysISO(-2),
    createdBy: 'Rini Wulandari, S.S',
    createdAt: offsetDaysISO(-7),
    completedByStudentIds: ['s2', 's4'],
  },
  {
    id: 'tg4',
    title: 'Summary Reading Comprehension Unit 3',
    subject: 'Bahasa Inggris',
    className: '8A',
    description: 'Summarize the story on page 62 in 100-150 English words.',
    dueDate: offsetDaysISO(4),
    createdBy: 'Anita Wijaya, S.Pd',
    createdAt: offsetDaysISO(-1),
    completedByStudentIds: ['s11'],
  },
];

export const INITIAL_EXAMS: ExamSchedule[] = [
  {
    id: 'exm1',
    type: 'UTS',
    subject: 'Matematika',
    className: '7A',
    date: offsetDaysISO(6),
    startTime: '07:30',
    endTime: '09:30',
    room: 'Ruang 7A',
    supervisor: 'Drs. Budi Santoso, M.Pd',
  },
  {
    id: 'exm2',
    type: 'UTS',
    subject: 'IPA',
    className: '7A',
    date: offsetDaysISO(7),
    startTime: '07:30',
    endTime: '09:30',
    room: 'Ruang 7A',
    supervisor: 'Siti Aminah, M.Pd',
  },
  {
    id: 'exm3',
    type: 'UAS',
    subject: 'Bahasa Indonesia',
    className: '8A',
    date: offsetDaysISO(18),
    startTime: '08:00',
    endTime: '10:00',
    room: 'Ruang 8A',
    supervisor: 'Rini Wulandari, S.S',
  },
  {
    id: 'exm4',
    type: 'Praktik',
    subject: 'Seni Budaya',
    className: '9A',
    date: offsetDaysISO(12),
    startTime: '09:00',
    endTime: '11:00',
    room: 'Ruang Seni',
    supervisor: 'Eko Prasetyo, S.Sn',
  },
  {
    id: 'exm5',
    type: 'Praktik',
    subject: 'Olahraga',
    className: '7B',
    date: offsetDaysISO(14),
    startTime: '07:30',
    endTime: '09:00',
    room: 'Lapangan Utama',
    supervisor: 'Ahmad Faisal, S.Pd',
  },
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach1',
    studentId: 's1',
    title: 'Olimpiade Sains Nasional (OSN) Fisika',
    category: 'Akademik',
    competitionType: 'Olimpiade Sains',
    level: 'Provinsi',
    rank: 'Juara 1',
    date: offsetDaysISO(-15),
    notes: 'Mewakili kota ke seleksi tingkat nasional.',
  },
  {
    id: 'ach2',
    studentId: 's2',
    title: 'Lomba Cerdas Cermat Bahasa Indonesia',
    category: 'Akademik',
    competitionType: 'Cerdas Cermat',
    level: 'Kota/Kabupaten',
    rank: 'Juara 2',
    date: offsetDaysISO(-28),
    notes: 'Tim beregu putri SMP Negeri 1.',
  },
  {
    id: 'ach3',
    studentId: 's19',
    title: 'O2SN Cabang Renang Gaya Bebas',
    category: 'Nonakademik',
    competitionType: 'Olahraga Renang',
    level: 'Nasional',
    rank: 'Medali Emas',
    date: offsetDaysISO(-45),
    notes: 'Mencetak rekor terbaik tingkat SMP.',
  },
];

export const INITIAL_VIOLATIONS: ViolationRecord[] = [
  {
    id: 'vl1',
    studentId: 's3',
    type: 'Keterlambatan',
    description: 'Terlambat hadir upacara bendera hari Senin selama 15 menit.',
    points: 5,
    date: offsetDaysISO(-5),
    followUp: 'Pembinaan lisan dan membuat janji tidak mengulangi.',
    reportedBy: 'Sri Rahayu, S.Pd',
  },
  {
    id: 'vl2',
    studentId: 's1',
    type: 'Kerapian',
    description: 'Atribut dasi tidak lengkap saat apel pagi.',
    points: 3,
    date: offsetDaysISO(-12),
    followUp: 'Teguran ringan dari wali kelas.',
    reportedBy: 'Drs. Budi Santoso, M.Pd',
  },
];

export const INITIAL_COUNSELING: CounselingRecord[] = [
  {
    id: 'bk1',
    studentId: 's1',
    counselorName: 'Dra. Endang Sulistyawati (BK)',
    date: offsetDaysISO(2),
    time: '10:30',
    topic: 'Persiapan mental menghadapi OSN tingkat nasional',
    status: 'Terjadwal',
    followUp: 'Penjadwalan simulasi manajemen waktu belajar.',
    confidentialNotes: 'Siswa merasa sedikit cemas menghadapi beban latihan tambahan; perlu pendampingan santai dan komunikasi dengan orang tua.',
    isSensitive: true,
  },
  {
    id: 'bk2',
    studentId: 's3',
    counselorName: 'Dra. Endang Sulistyawati (BK)',
    date: offsetDaysISO(-4),
    time: '11:00',
    topic: 'Evaluasi disiplin kehadiran pagi',
    status: 'Selesai',
    followUp: 'Siswa membuat jadwal tidur malam lebih teratur dan dipantau selama 2 minggu.',
    confidentialNotes: 'Kendala transportasi pagi karena orang tua bekerja shift malam.',
    isSensitive: true,
  },
];

export const INITIAL_PPDB: PPDBApplication[] = [
  {
    id: 'ppdb1',
    regNumber: 'PPDB-2026-001',
    fullName: 'Alif Rahman Hakim',
    birthPlace: 'Bandung',
    birthDate: '2014-04-12',
    address: 'Jl. Melati No. 8, Kel. Sukamaju',
    parentName: 'Rudi Hakim',
    originSchool: 'SDN 01 Sukamaju',
    phone: '0812-7700-1122',
    documentName: 'Ijazah_Alif_Rahman.pdf',
    documentSize: '1.2 MB',
    status: 'Diterima',
    submittedAt: offsetDaysISO(-8),
    notes: 'Berkas lengkap dan memenuhi syarat zonasi.',
  },
  {
    id: 'ppdb2',
    regNumber: 'PPDB-2026-002',
    fullName: 'Naila Putri Azahra',
    birthPlace: 'Jakarta',
    birthDate: '2014-08-21',
    address: 'Jl. Kenanga No. 14, Kel. Harapan',
    parentName: 'Bambang Sutrisno',
    originSchool: 'SDN 05 Harapan',
    phone: '0856-3322-9988',
    documentName: 'KK_Naila_Putri.pdf',
    documentSize: '840 KB',
    status: 'Menunggu',
    submittedAt: offsetDaysISO(-2),
  },
];

export const INITIAL_LETTERS: LetterRequest[] = [
  {
    id: 'lt1',
    requestNumber: 'SRT-2026-001',
    studentId: 's1',
    type: 'Surat Keterangan Siswa Aktif',
    purpose: 'Persyaratan administrasi beasiswa prestasi daerah',
    dateNeeded: offsetDaysISO(3),
    status: 'Disetujui',
    submittedBy: 'Hendra Pratama',
    submittedAt: offsetDaysISO(-3),
    adminNote: 'Surat telah diterbitkan dan siap dicetak.',
  },
  {
    id: 'lt2',
    requestNumber: 'SRT-2026-002',
    studentId: 's2',
    type: 'Surat Izin Tidak Masuk Sekolah',
    purpose: 'Keperluan acara keluarga di luar kota selama 2 hari',
    dateNeeded: offsetDaysISO(5),
    status: 'Menunggu',
    submittedBy: 'Dewi Lestari',
    submittedAt: offsetDaysISO(-1),
  },
];

export const INITIAL_FACILITIES: FacilityItem[] = [
  {
    id: 'fac1',
    name: 'Ruang Kelas 7A – 9B',
    category: 'Ruang Kelas',
    condition: 'Baik',
    capacity: '32 siswa / kelas',
    location: 'Gedung A & B',
    description: 'Dilengkapi papan tulis kaca, proyektor LCD, kipas angin/AC, dan ventilasi cahaya alami.',
    photoUrl: '/src/assets/images/school_campus_hero_1798692110334.jpg',
  },
  {
    id: 'fac2',
    name: 'Perpustakaan Digital SMPN 1',
    category: 'Perpustakaan',
    condition: 'Baik',
    capacity: '60 pengunjung',
    location: 'Gedung A Lt. 2',
    description: 'Koleksi buku pelajaran, fiksi, sains, meja baca ergonomis, dan komputer katalog digital.',
    photoUrl: '/src/assets/images/school_library_scene_1798692110456.jpg',
  },
  {
    id: 'fac3',
    name: 'Laboratorium Komputer',
    category: 'Laboratorium',
    condition: 'Baik',
    capacity: '36 unit PC',
    location: 'Gedung B Lt. 2',
    description: 'Digunakan untuk praktik informatika, asesmen berbasis komputer, dan klub robotik.',
  },
  {
    id: 'fac4',
    name: 'Ruang Guru & Tata Usaha',
    category: 'Kantor',
    condition: 'Baik',
    capacity: '25 pendidik',
    location: 'Gedung Utama Lt. 1',
    description: 'Pusat administrasi sekolah, pelayanan surat-menyurat, dan ruang koordinasi guru.',
  },
  {
    id: 'fac5',
    name: 'Unit Kesehatan Sekolah (UKS)',
    category: 'Kesehatan',
    condition: 'Perlu Perbaikan',
    capacity: '4 tempat tidur',
    location: 'Samping Masjid Sekolah',
    description: 'Layanan pertolongan pertama siswa oleh petugas PMR dan guru pembina kesehatan.',
  },
  {
    id: 'fac6',
    name: 'Lapangan Olahraga Multifungsi',
    category: 'Olahraga',
    condition: 'Baik',
    capacity: 'Upacara & Futsal/Basket',
    location: 'Halaman Tengah',
    description: 'Lapangan luas dengan ring basket, gawang futsal portabel, dan jalur lari pemanasan.',
  },
];

export const INITIAL_SPP_PAYMENTS: SPPPayment[] = [
  ...INITIAL_STUDENTS.slice(0, 12).map((s, idx) => ({
    id: `spp_okt_${s.id}`,
    receiptNo: `KW-2026-10${String(idx + 1).padStart(2, '0')}`,
    studentId: s.id,
    month: 'Oktober',
    year: 2026,
    amount: 250000,
    status: idx % 3 === 0 ? ('Belum Lunas' as const) : ('Lunas' as const),
    paidAt: idx % 3 === 0 ? undefined : '2026-10-08',
    method: idx % 3 === 0 ? undefined : 'Simulasi Transfer Bank',
  })),
  ...INITIAL_STUDENTS.slice(0, 6).map((s, idx) => ({
    id: `spp_nov_${s.id}`,
    receiptNo: `KW-2026-11${String(idx + 1).padStart(2, '0')}`,
    studentId: s.id,
    month: 'November',
    year: 2026,
    amount: 250000,
    status: idx < 3 ? ('Lunas' as const) : ('Belum Lunas' as const),
    paidAt: idx < 3 ? '2026-11-05' : undefined,
    method: idx < 3 ? 'Simulasi Loket Sekolah' : undefined,
  })),
];

export const INITIAL_SUGGESTIONS: SuggestionItem[] = [
  {
    id: 'sg1',
    senderName: 'Hendra Pratama',
    senderRole: 'ortu',
    category: 'Fasilitas',
    message: 'Mohon penambahan rak sepeda di dekat gerbang samping agar siswa lebih rapi saat parkir pagi hari.',
    status: 'Diproses',
    adminReply: 'Terima kasih atas masukannya. Pengadaan rak sepeda sudah diajukan ke rapat komite bulan ini.',
    createdAt: offsetDaysISO(-6),
  },
  {
    id: 'sg2',
    senderName: 'Aditya Pratama',
    senderRole: 'siswa',
    category: 'Kegiatan',
    message: 'Apakah perpustakaan bisa dibuka lebih lama hingga pukul 15:30 pada hari Kamis untuk diskusi kelompok?',
    status: 'Selesai',
    adminReply: 'Mulai minggu depan jam layanan perpustakaan hari Kamis diperpanjang hingga 15:30 WIB.',
    createdAt: offsetDaysISO(-10),
  },
];

export const INITIAL_DOCUMENTS: SchoolDocument[] = [
  {
    id: 'doc1',
    title: 'Tata Tertib Siswa SMP Negeri 1',
    category: 'Tata Tertib',
    version: 'Edisi 2026/2027',
    updatedAt: '2026-07-10',
    description: 'Ketentuan seragam, jam hadir, etika berperilaku, dan sistem poin kedisiplinan siswa.',
    content:
      'TATA TERTIB SISWA SMP NEGERI 1\n\n1. Kehadiran:\n- Siswa wajib hadir di sekolah paling lambat pukul 06:55 WIB.\n- Siswa yang berhalangan hadir wajib menyampaikan surat izin orang tua atau keterangan dokter.\n\n2. Seragam & Kerapian:\n- Senin–Selasa: Putih–Biru lengkap dengan dasi dan topi saat upacara.\n- Rabu–Kamis: Batik sekolah & bawahan biru.\n- Jumat–Sabtu: Seragam Pramuka lengkap.\n\n3. Etika & Kedisiplinan:\n- Menjaga kebersihan kelas dan fasilitas sekolah.\n- Menggunakan perangkat digital secara bertanggung jawab selama jam belajar.\n- Menghormati guru, staf, dan sesama siswa.',
  },
  {
    id: 'doc2',
    title: 'Panduan Kalender Akademik 2026/2027',
    category: 'Kalender',
    version: 'v2.0',
    updatedAt: '2026-07-12',
    description: 'Ringkasan jadwal hari efektif belajar, masa UTS/UAS, pembagian rapor, dan libur semester.',
    content:
      'KALENDER AKADEMIK SMP NEGERI 1\nTAHUN AJARAN 2026/2027\n\nSemester Ganjil:\n- Hari Pertama Masuk: 13 Juli 2026\n- Masa Pengenalan Lingkungan Sekolah: 13–15 Juli 2026\n- UTS Ganjil: Oktober 2026\n- UAS Ganjil: Desember 2026\n- Pembagian Rapor: 19 Desember 2026\n\nSemester Genap:\n- Awal Semester Genap: 4 Januari 2027\n- UTS Genap: Maret 2027\n- Ujian Akhir Sekolah Kelas 9: Mei 2027\n- Pembagian Rapor Kenaikan Kelas: Juni 2027',
  },
  {
    id: 'doc3',
    title: 'Panduan Orang Tua & Layanan Digital Sekolah',
    category: 'Panduan',
    version: 'v1.4',
    updatedAt: '2026-08-01',
    description: 'Petunjuk memantau absensi, rapor, pembayaran SPP, serta mengirim pesan ke wali kelas.',
    content:
      'PANDUAN LAYANAN DIGITAL SMP NEGERI 1\n\nOrang tua/wali siswa dapat memanfaatkan portal ini untuk:\n1. Memantau rekapitulasi kehadiran harian ananda.\n2. Melihat rapor semester serta grafik capaian mata pelajaran.\n3. Mengajukan surat keterangan aktif/izin secara online.\n4. Mengirim pesan langsung kepada wali kelas.\n5. Memeriksa riwayat pembayaran SPP dan peminjaman buku perpustakaan.',
  },
  {
    id: 'doc4',
    title: 'Formulir Izin Kegiatan Ekstrakurikuler',
    category: 'Formulir',
    version: 'Form-EX-2026',
    updatedAt: '2026-07-18',
    description: 'Template formulir persetujuan orang tua bagi siswa yang mengikuti kegiatan ekstrakurikuler.',
    content:
      'FORMULIR PERSETUJUAN ORANG TUA / WALI\nKEGIATAN EKSTRAKURIKULER SMP NEGERI 1\n\nYang bertanda tangan di bawah ini:\nNama Orang Tua/Wali : ........................................\nNo. Telepon         : ........................................\n\nMemberikan izin kepada putra/putri kami:\nNama Siswa          : ........................................\nKelas / NIS         : ........................................\nEkstrakurikuler     : ........................................\n\nDemikian surat izin ini dibuat untuk digunakan sebagaimana mestinya.\n\n(Tanda Tangan Orang Tua/Wali)',
  },
];

export const INITIAL_NEWS: News[] = [
  {
    id: 'n1',
    title: 'Juara 1 Olimpiade Sains Nasional Tingkat Provinsi',
    category: 'Prestasi',
    content:
      'Selamat kepada tim Olimpiade Sains SMP Negeri 1 yang berhasil meraih Juara 1 pada cabang Fisika dan Biologi tingkat Provinsi. Persiapan pembinaan intensif selama tiga bulan bersama Ibu Siti Aminah membuahkan hasil membanggakan.',
    date: offsetDaysISO(-1),
    author: 'Administrator Sekolah',
    accentColor: '#1a73e8',
  },
  {
    id: 'n2',
    title: 'Persiapan Ujian Tengah Semester Ganjil 2026/2027',
    category: 'Akademik',
    content:
      'Ujian Tengah Semester (UTS) Ganjil akan dimulai dalam waktu dekat. Siswa dimohon memastikan seluruh tugas harian, praktikum, dan pengembalian buku paket perpustakaan telah diselesaikan sebelum kartu ujian dibagikan.',
    date: offsetDaysISO(-2),
    author: 'Drs. Budi Santoso, M.Pd',
    accentColor: '#059669',
  },
  {
    id: 'n3',
    title: 'Jadwal Kegiatan Ekstrakurikuler Sabtu',
    category: 'Ekstrakurikuler',
    content:
      'Seluruh kegiatan ekstrakurikuler hari Sabtu (Pramuka, PMR, Paskibra, Futsal, dan Pencak Silat) dilaksanakan mulai pukul 08:00 WIB. Siswa wajib mengenakan seragam kegiatan masing-masing.',
    date: offsetDaysISO(-4),
    author: 'Ahmad Faisal, S.Pd',
    accentColor: '#d97706',
  },
  {
    id: 'n4',
    title: 'Program Donasi Buku Perpustakaan Sekolah',
    category: 'Umum',
    content:
      'Dalam rangka memperingati Hari Literasi, sekolah membuka donasi buku fiksi edukatif dan sains populer layak baca untuk memperkaya koleksi perpustakaan digital kita. Donasi dapat diserahkan ke ruang perpustakaan.',
    date: offsetDaysISO(-6),
    author: 'Administrator Sekolah',
    accentColor: '#dc2626',
  },
  {
    id: 'n5',
    title: 'Pembagian Rapor & Pertemuan Orang Tua',
    category: 'Akademik',
    content:
      'Pertemuan wali kelas bersama orang tua/wali siswa akan diadakan pada akhir semester di ruang kelas masing-masing mulai pukul 08:30 WIB untuk mengevaluasi perkembangan belajar siswa.',
    date: offsetDaysISO(-9),
    author: 'Rini Wulandari, S.S',
    accentColor: '#4f46e5',
  },
  {
    id: 'n6',
    title: 'Workshop Literasi Digital & Etika Berinternet',
    category: 'Ekstrakurikuler',
    content:
      'Siswa kelas 8 dan 9 diundang mengikuti workshop literasi digital yang membahas keamanan data pribadi, etika komunikasi daring, dan pemanfaatan sumber belajar online secara bijak.',
    date: offsetDaysISO(-12),
    author: 'Anita Wijaya, S.Pd',
    accentColor: '#0891b2',
  },
];

export const INITIAL_BOOKS: Book[] = [
  { id: 'b1', title: 'Laskar Pelangi', author: 'Andrea Hirata', year: 2005, category: 'Fiksi', stock: 5, totalStock: 6, isbn: '978-979-3062-79-2', coverColor: 'bg-sky-600' },
  { id: 'b2', title: 'Bumi Manusia', author: 'Pramoedya A. Toer', year: 1980, category: 'Sejarah', stock: 3, totalStock: 3, isbn: '978-979-97312-3-4', coverColor: 'bg-amber-700' },
  { id: 'b3', title: 'Ensiklopedia Alam Semesta', author: 'DK Publishing', year: 2021, category: 'Sains', stock: 2, totalStock: 3, isbn: '978-0-241-46252-4', coverColor: 'bg-slate-800' },
  { id: 'b4', title: 'Matematika SMP Kelas 7', author: 'Kemdikbud', year: 2022, category: 'Pelajaran', stock: 19, totalStock: 20, isbn: '978-602-244-514-2', coverColor: 'bg-blue-600' },
  { id: 'b5', title: 'IPA Terpadu Kelas 8', author: 'Erlangga', year: 2021, category: 'Pelajaran', stock: 15, totalStock: 15, isbn: '978-602-486-982-1', coverColor: 'bg-emerald-600' },
  { id: 'b6', title: 'Sapiens: Riwayat Singkat', author: 'Yuval Noah Harari', year: 2018, category: 'Sejarah', stock: 3, totalStock: 3, isbn: '978-602-424-416-3', coverColor: 'bg-orange-600' },
  { id: 'b7', title: 'Kosmos', author: 'Carl Sagan', year: 2016, category: 'Sains', stock: 1, totalStock: 2, isbn: '978-602-424-224-4', coverColor: 'bg-indigo-800' },
  { id: 'b8', title: 'Negeri 5 Menara', author: 'A. Fuadi', year: 2009, category: 'Fiksi', stock: 4, totalStock: 4, isbn: '978-979-22-4861-6', coverColor: 'bg-teal-700' },
  { id: 'b9', title: 'Bahasa Indonesia Pelajar', author: 'Kemdikbud', year: 2022, category: 'Pelajaran', stock: 12, totalStock: 12, isbn: '978-602-244-631-6', coverColor: 'bg-rose-600' },
  { id: 'b10', title: 'Sejarah Indonesia Modern', author: 'M. C. Ricklefs', year: 2008, category: 'Sejarah', stock: 3, totalStock: 3, isbn: '978-979-91-0117-4', coverColor: 'bg-stone-700' },
  { id: 'b11', title: 'Pengantar Fisika Kuantum', author: 'Richard Feynman', year: 2019, category: 'Sains', stock: 2, totalStock: 2, isbn: '978-0-465-02414-8', coverColor: 'bg-violet-700' },
  { id: 'b12', title: 'English for Junior High', author: 'Oxford Press', year: 2022, category: 'Pelajaran', stock: 18, totalStock: 18, isbn: '978-0-19-405112-5', coverColor: 'bg-cyan-700' },
];

export const INITIAL_LOANS: LoanRecord[] = [
  {
    id: 'ln1',
    bookId: 'b7',
    studentId: 's1',
    borrowDate: offsetDaysISO(-10),
    dueDate: offsetDaysISO(-3),
    status: 'Dipinjam',
  },
  {
    id: 'ln2',
    bookId: 'b1',
    studentId: 's2',
    borrowDate: offsetDaysISO(-3),
    dueDate: offsetDaysISO(4),
    status: 'Dipinjam',
  },
  {
    id: 'ln3',
    bookId: 'b3',
    studentId: 's11',
    borrowDate: offsetDaysISO(-2),
    dueDate: offsetDaysISO(5),
    status: 'Dipinjam',
  },
  {
    id: 'ln4',
    bookId: 'b4',
    studentId: 's1',
    borrowDate: offsetDaysISO(-18),
    dueDate: offsetDaysISO(-11),
    returnDate: offsetDaysISO(-12),
    status: 'Dikembalikan',
  },
];

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'ev1',
    title: 'Ujian Tengah Semester (UTS)',
    date: offsetDaysISO(6),
    category: 'Ujian',
    description: 'Pelaksanaan UTS untuk seluruh kelas 7, 8, dan 9 mulai pukul 07:30 WIB.',
    location: 'Gedung Utama',
  },
  {
    id: 'ev2',
    title: 'Rapat Koordinasi Wali Kelas',
    date: offsetDaysISO(1),
    category: 'Rapat',
    description: 'Evaluasi kehadiran dan persiapan laporan tengah semester bersama kepala sekolah.',
    location: 'Ruang Guru',
  },
  {
    id: 'ev3',
    title: 'Latihan Gabungan Pramuka',
    date: offsetDaysISO(5),
    category: 'Ekstrakurikuler',
    description: 'Kegiatan kepanduan dan persiapan kemah bakti semester genap.',
    location: 'Lapangan Utama',
  },
  {
    id: 'ev4',
    title: 'Hari Libur Nasional',
    date: offsetDaysISO(10),
    category: 'Libur',
    description: 'Kegiatan belajar mengajar diliburkan sesuai kalender pendidikan.',
    location: 'Seluruh Sekolah',
  },
  {
    id: 'ev5',
    title: 'Praktikum Sains Terbuka',
    date: offsetDaysISO(7),
    category: 'Ekstrakurikuler',
    description: 'Eksperimen fisika dan biologi bersama pembina Olimpiade Sains.',
    location: 'Lab IPA',
  },
  {
    id: 'ev6',
    title: 'Rapat Komite Sekolah',
    date: offsetDaysISO(14),
    category: 'Rapat',
    description: 'Pembahasan program literasi dan fasilitas perpustakaan semester depan.',
    location: 'Aula SMPN 1',
  },
  {
    id: 'ev7',
    title: 'Ujian Praktik Seni Budaya',
    date: offsetDaysISO(12),
    category: 'Ujian',
    description: 'Penilaian akhir karya lukis dan penampilan musik siswa kelas 9.',
    location: 'Ruang Seni',
  },
];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'th1',
    studentId: 's1',
    parentUserId: 'u_ortu1',
    parentName: 'Hendra Pratama',
    teacherId: 't1',
    teacherName: 'Drs. Budi Santoso, M.Pd',
    subject: 'Perkembangan Nilai Matematika & Kehadiran Aditya',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg1',
    threadId: 'th1',
    senderId: 'u_ortu1',
    senderName: 'Hendra Pratama',
    senderRole: 'ortu',
    text: 'Assalamualaikum Pak Budi, bagaimana perkembangan belajar Aditya di kelas 7A minggu ini?',
    timestamp: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    read: true,
  },
  {
    id: 'msg2',
    threadId: 'th1',
    senderId: 'u_guru1',
    senderName: 'Drs. Budi Santoso, M.Pd',
    senderRole: 'guru',
    text: 'Waalaikumsalam Pak Hendra. Alhamdulillah Aditya sangat aktif di kelas Matematika dan nilai tugas hariannya stabil di atas KKM.',
    timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
    read: true,
  },
  {
    id: 'msg3',
    threadId: 'th1',
    senderId: 'u_guru1',
    senderName: 'Drs. Budi Santoso, M.Pd',
    senderRole: 'guru',
    text: 'Mohon diingatkan juga buku Kosmos yang dipinjam di perpustakaan sudah mendekati/melewati tenggat pengembalian ya Pak.',
    timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    read: false,
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif1',
    type: 'pengumuman',
    title: 'Pengumuman Baru: Juara 1 OSN',
    message: 'Tim Olimpiade Sains SMP Negeri 1 meraih Juara 1 tingkat Provinsi.',
    timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    read: false,
    targetModule: 'pengumuman',
  },
  {
    id: 'notif2',
    type: 'perpustakaan',
    title: 'Pengingat Pengembalian Buku',
    message: 'Buku "Kosmos" yang dipinjam Aditya Pratama melewati tenggat pengembalian.',
    timestamp: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
    read: false,
    targetModule: 'perpus',
    targetRoles: ['admin', 'siswa', 'ortu'],
  },
  {
    id: 'notif3',
    type: 'nilai',
    title: 'Nilai Terbaru Telah Diperbarui',
    message: 'Nilai mata pelajaran Matematika dan IPA untuk Semester Ganjil telah diunggah.',
    timestamp: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
    read: false,
    targetModule: 'nilai',
  },
  {
    id: 'notif4',
    type: 'pesan',
    title: 'Pesan dari Wali Kelas',
    message: 'Drs. Budi Santoso, M.Pd mengirim pesan baru mengenai perkembangan Aditya.',
    timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    read: false,
    targetModule: 'pesan',
    targetRoles: ['admin', 'ortu'],
  },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'log1',
    userId: 'u_admin',
    userName: 'Administrator Sekolah',
    userRole: 'admin',
    action: 'Tambah',
    module: 'Pengumuman',
    description: 'Mempublikasikan berita "Juara 1 Olimpiade Sains Nasional Tingkat Provinsi"',
    timestamp: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
  },
  {
    id: 'log2',
    userId: 'u_guru1',
    userName: 'Drs. Budi Santoso, M.Pd',
    userRole: 'guru',
    action: 'Edit',
    module: 'Absensi',
    description: 'Menyimpan daftar hadir harian kelas 7A tanggal ' + todayISO(),
    timestamp: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  },
  {
    id: 'log3',
    userId: 'u_admin',
    userName: 'Administrator Sekolah',
    userRole: 'admin',
    action: 'Pinjam',
    module: 'Perpustakaan',
    description: 'Mencatat peminjaman buku "Ensiklopedia Alam Semesta" oleh Joko Prasetyo',
    timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
  },
  {
    id: 'log4',
    userId: 'u_guru1',
    userName: 'Drs. Budi Santoso, M.Pd',
    userRole: 'guru',
    action: 'Edit',
    module: 'Nilai',
    description: 'Memperbarui nilai UH/UTS/UAS Matematika untuk kelas 7A',
    timestamp: new Date(Date.now() - 3600 * 1000 * 1.5).toISOString(),
  },
];

export const INITIAL_QUIZ_HISTORY: QuizHistoryItem[] = [
  {
    id: 'qh1',
    userId: 'u_siswa1',
    userName: 'Aditya Pratama',
    subject: 'Matematika',
    difficulty: 'Mudah',
    score: 80,
    correctCount: 4,
    totalQuestions: 5,
    date: offsetDaysISO(-2),
  },
];

export const INITIAL_SCHOOL_EVENTS: SchoolEvent[] = [
  {
    id: 'sev1',
    title: 'Ujian Tengah Semester (UTS) Ganjil',
    date: offsetDaysISO(6),
    endDate: offsetDaysISO(10),
    time: '07:30 WIB',
    location: 'Gedung Utama',
    pic: 'Drs. Budi Santoso, M.Pd',
    category: 'Ujian',
    status: 'Mendatang',
    description: 'Pelaksanaan UTS serentak untuk kelas 7, 8, dan 9.',
    calendarEventId: 'ev1',
  },
  {
    id: 'sev2',
    title: 'Rapat Koordinasi Wali Kelas',
    date: offsetDaysISO(1),
    time: '13:00 WIB',
    location: 'Ruang Guru',
    pic: 'Administrator Sekolah',
    category: 'Rapat',
    status: 'Mendatang',
    description: 'Evaluasi kehadiran harian dan persiapan UTS bersama kepala sekolah.',
    calendarEventId: 'ev2',
  },
  {
    id: 'sev3',
    title: 'Latihan Gabungan Pramuka',
    date: offsetDaysISO(5),
    time: '14:30 WIB',
    location: 'Lapangan Utama',
    pic: 'Ahmad Faisal, S.Pd',
    category: 'Ekstrakurikuler',
    status: 'Mendatang',
    description: 'Kegiatan kepanduan dan persiapan kemah bakti semester.',
    calendarEventId: 'ev3',
  },
  {
    id: 'sev4',
    title: 'Rapat Komite Sekolah',
    date: offsetDaysISO(14),
    time: '09:00 WIB',
    location: 'Aula SMPN 1',
    pic: 'Drs. H. Ahmad Suryadi, M.Pd.',
    category: 'Rapat',
    status: 'Mendatang',
    description: 'Pembahasan program literasi dan pembaruan sarana laboratorium.',
    calendarEventId: 'ev6',
  },
  {
    id: 'sev5',
    title: 'Upacara Hari Kemerdekaan',
    date: offsetDaysISO(-12),
    time: '07:00 WIB',
    location: 'Lapangan Utama',
    pic: 'Sri Rahayu, S.Pd',
    category: 'Ekstrakurikuler',
    status: 'Selesai',
    description: 'Upacara bendera dan perlombaan antarkelas.',
  },
];

export const INITIAL_GUEST_BOOK: GuestBookEntry[] = [
  {
    id: 'gb1',
    visitorName: 'Dr. Hendrawan Putra',
    institution: 'Dinas Pendidikan Kota',
    purpose: 'Monitoring persiapan asesmen & akreditasi sekolah',
    hostName: 'Kepala Sekolah',
    arrivalDate: todayISO(),
    arrivalTime: '08:45',
    notes: 'Telah diterima di ruang kepala sekolah.',
  },
  {
    id: 'gb2',
    visitorName: 'Ibu Ratna Dewi',
    institution: 'Wali Murid Kelas 7A',
    purpose: 'Konsultasi hasil belajar dan jadwal remedial',
    hostName: 'Drs. Budi Santoso, M.Pd',
    arrivalDate: offsetDaysISO(-1),
    arrivalTime: '10:15',
    notes: 'Pertemuan berlangsung lancar.',
  },
  {
    id: 'gb3',
    visitorName: 'Rizky Pratama',
    institution: 'CV Media Edukasi Nusantara',
    purpose: 'Pengiriman buku paket perpustakaan semester ganjil',
    hostName: 'Petugas Perpustakaan',
    arrivalDate: offsetDaysISO(-2),
    arrivalTime: '13:20',
    notes: '120 eksemplar diterima dalam kondisi baik.',
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'inv1',
    code: 'INV-ELK-001',
    name: 'Komputer PC All-in-One',
    category: 'Elektronik',
    quantity: 36,
    condition: 'Berfungsi normal, sistem terbarui',
    location: 'Laboratorium Komputer',
    status: 'Baik',
  },
  {
    id: 'inv2',
    code: 'INV-ELK-002',
    name: 'Proyektor LCD Epson EB-X500',
    category: 'Elektronik',
    quantity: 8,
    condition: '6 unit normal, 2 unit lampu redup',
    location: 'Ruang Kelas 7A–9B & Aula',
    status: 'Dalam Perbaikan',
    notes: 'Penggantian lampu dijadwalkan minggu ini.',
  },
  {
    id: 'inv3',
    code: 'INV-FRN-001',
    name: 'Meja Siswa Kayu Jati',
    category: 'Furnitur',
    quantity: 192,
    condition: 'Kokoh dan bersih',
    location: 'Seluruh Ruang Kelas',
    status: 'Baik',
  },
  {
    id: 'inv4',
    code: 'INV-FRN-002',
    name: 'Kursi Siswa Lipat Besi',
    category: 'Furnitur',
    quantity: 192,
    condition: '4 kursi sandaran longgar',
    location: 'Gudang Sarpras & Kelas',
    status: 'Rusak',
    notes: 'Perlu pengelasan ringan di bengkel.',
  },
  {
    id: 'inv5',
    code: 'INV-LAB-001',
    name: 'Mikroskop Binokuler',
    category: 'Laboratorium',
    quantity: 12,
    condition: 'Lensa bersih dan terkalibrasi',
    location: 'Laboratorium IPA',
    status: 'Baik',
  },
  {
    id: 'inv6',
    code: 'INV-OLR-001',
    name: 'Bola Futsal & Basket Set',
    category: 'Olahraga',
    quantity: 14,
    condition: 'Layak pakai',
    location: 'Gudang Olahraga',
    status: 'Baik',
  },
];

export const INITIAL_CERTIFICATES: CertificateRecord[] = [
  {
    id: 'cert1',
    certNumber: '421.3/018/SMPN1/2026',
    type: 'Prestasi Siswa',
    recipientName: 'Aditya Pratama',
    eventName: 'Olimpiade Sains Nasional (OSN) Fisika Tingkat Provinsi',
    date: offsetDaysISO(-10),
    description: 'Atas capaian luar biasa sebagai Juara 1 mewakili SMP Negeri 1.',
    principalName: 'Drs. H. Ahmad Suryadi, M.Pd.',
  },
  {
    id: 'cert2',
    certNumber: '421.3/019/SMPN1/2026',
    type: 'Keikutsertaan Kegiatan',
    recipientName: 'Aulia Rahmadhani',
    eventName: 'Workshop Literasi Digital & Etika Berinternet 2026',
    date: offsetDaysISO(-5),
    description: 'Telah berpartisipasi aktif sebagai peserta workshop.',
    principalName: 'Drs. H. Ahmad Suryadi, M.Pd.',
  },
];

export const INITIAL_ANNOUNCEMENT_BOARD: AnnouncementBoardItem[] = [
  {
    id: 'ab1',
    title: 'Pelaksanaan Ujian Tengah Semester (UTS) Ganjil 2026/2027',
    content: 'Seluruh siswa kelas 7, 8, dan 9 wajib mencetak kartu ujian serta hadir 15 menit sebelum ujian dimulai. Pastikan tugas harian dan pinjaman buku paket telah diselesaikan.',
    publishedAt: todayISO(),
    deadlineDate: offsetDaysISO(6),
    isPriority: true,
    category: 'Penting',
    author: 'Wakasek Kurikulum',
  },
  {
    id: 'ab2',
    title: 'Batas Akhir Pengumpulan Berkas Lomba OSN & O2SN',
    content: 'Peserta perwakilan sekolah dimohon menyerahkan formulir izin orang tua dan pas foto terbaru ke ruang kesiswaan sebelum batas waktu.',
    publishedAt: offsetDaysISO(-1),
    deadlineDate: offsetDaysISO(3),
    isPriority: true,
    category: 'Akademik',
    author: 'Pembina Prestasi',
  },
  {
    id: 'ab3',
    title: 'Perpanjangan Jam Layanan Perpustakaan Hari Kamis',
    content: 'Mulai minggu ini perpustakaan digital buka hingga pukul 15:30 WIB setiap hari Kamis untuk mendukung kegiatan diskusi kelompok dan literasi siswa.',
    publishedAt: offsetDaysISO(-3),
    isPriority: false,
    category: 'Umum',
    author: 'Kepala Perpustakaan',
  },
  {
    id: 'ab4',
    title: 'Latihan Gabungan Ekstrakurikuler Pramuka & PMR',
    content: 'Kegiatan dilaksanakan hari Sabtu pagi di Lapangan Utama. Peserta mengenakan seragam lengkap kegiatan masing-masing dan membawa botol minum pribadi.',
    publishedAt: offsetDaysISO(-4),
    deadlineDate: offsetDaysISO(5),
    isPriority: false,
    category: 'Kegiatan',
    author: 'Ahmad Faisal, S.Pd',
  },
];

export const INITIAL_PROMOTION_HISTORY: PromotionHistory[] = [
  {
    id: 'pr1',
    date: '2026-06-22',
    sourceClass: '7A',
    targetClass: '8A',
    promotedNames: ['Raka Aditya', 'Nadia Safitri', 'Ilham Maulana'],
    retainedNames: [],
    processedBy: 'Administrator Sekolah',
  },
];

export const INITIAL_ALUMNI: AlumniRecord[] = [
  {
    id: 'al1',
    name: 'Farel Kurniawan',
    nis: '2223001',
    graduationYear: 2025,
    lastClass: '9A',
    contact: '0812-9000-1122',
    status: 'SMA Negeri 2 Kota Cerdas (Kelas XI IPA)',
    notes: 'Mantan ketua OSIS periode 2024/2025.',
  },
  {
    id: 'al2',
    name: 'Salsabila Maharani',
    nis: '2223014',
    graduationYear: 2025,
    lastClass: '9B',
    contact: '0856-4411-7788',
    status: 'SMK Telkom Nusantara (Jurusan RPL)',
    notes: 'Peraih juara lomba desain poster provinsi.',
  },
  {
    id: 'al3',
    name: 'Bima Sakti Nugroho',
    nis: '2122005',
    graduationYear: 2024,
    lastClass: '9A',
    contact: '0813-5522-9900',
    status: 'Kuliah — Teknik Informatika ITB',
    notes: 'Aktif menjadi mentor olimpiade sekolah.',
  },
];

export const INITIAL_TRANSFERS: StudentTransfer[] = [
  {
    id: 'tr1',
    studentName: 'Raka Pratama Putra',
    nis: '2526045',
    type: 'Pindah Masuk',
    date: offsetDaysISO(-15),
    schoolName: 'SMP Negeri 4 Bandung',
    reason: 'Mengikuti kepindahan tugas dinas orang tua.',
    targetClass: '7B',
    status: 'Disetujui',
  },
  {
    id: 'tr2',
    studentName: 'Dina Amelia Putri',
    nis: '2425088',
    type: 'Pindah Keluar',
    date: offsetDaysISO(-4),
    schoolName: 'SMP Negeri 1 Surabaya',
    reason: 'Domisili keluarga pindah ke luar kota.',
    targetClass: '8A',
    status: 'Menunggu',
  },
];

export const INITIAL_CLASSROOMS: ClassroomRecord[] = [
  { id: 'rm1', code: 'R-7A', name: 'Ruang 7A', capacity: 32, building: 'Gedung A', floor: 'Lantai 1', status: 'Digunakan', facilities: 'Proyektor LCD, Papan kaca, Kipas angin (2), Lemari arsip' },
  { id: 'rm2', code: 'R-7B', name: 'Ruang 7B', capacity: 32, building: 'Gedung A', floor: 'Lantai 1', status: 'Digunakan', facilities: 'Proyektor LCD, Papan kaca, Kipas angin (2)' },
  { id: 'rm3', code: 'R-8A', name: 'Ruang 8A', capacity: 32, building: 'Gedung A', floor: 'Lantai 2', status: 'Digunakan', facilities: 'Proyektor LCD, AC (1), Papan kaca' },
  { id: 'rm4', code: 'R-8B', name: 'Ruang 8B', capacity: 32, building: 'Gedung A', floor: 'Lantai 2', status: 'Digunakan', facilities: 'Papan tulis kaca, Kipas angin (2), Sudut baca' },
  { id: 'rm5', code: 'R-9A', name: 'Ruang 9A', capacity: 32, building: 'Gedung B', floor: 'Lantai 1', status: 'Tersedia', facilities: 'Proyektor LCD, AC (1), Sound system kecil' },
  { id: 'rm6', code: 'R-9B', name: 'Ruang 9B', capacity: 32, building: 'Gedung B', floor: 'Lantai 1', status: 'Perawatan', facilities: 'Papan kaca, perbaikan lampu & kipas' },
  { id: 'rm7', code: 'LAB-IPA', name: 'Lab IPA', capacity: 36, building: 'Gedung B', floor: 'Lantai 2', status: 'Tersedia', facilities: 'Mikroskop (12), Meja praktikum, Wastafel' },
];

export const INITIAL_FACILITY_LOANS: FacilityLoan[] = [
  {
    id: 'fl1',
    itemName: 'Proyektor LCD Epson EB-X500 #2',
    category: 'Proyektor',
    borrowerName: 'Siti Aminah, M.Pd',
    borrowDate: todayISO(),
    returnDate: offsetDaysISO(1),
    status: 'Dipinjam',
    notes: 'Presentasi praktikum IPA kelas 8A.',
  },
  {
    id: 'fl2',
    itemName: 'Laptop Acer Sekolah #04',
    category: 'Laptop',
    borrowerName: 'Drs. Budi Santoso, M.Pd',
    borrowDate: offsetDaysISO(-3),
    returnDate: offsetDaysISO(-1),
    status: 'Dikembalikan',
    notes: 'Digunakan untuk input nilai tengah semester.',
  },
  {
    id: 'fl3',
    itemName: 'Ruang Rapat Utama',
    category: 'Ruang Rapat',
    borrowerName: 'Panitia Komite Sekolah',
    borrowDate: offsetDaysISO(2),
    returnDate: offsetDaysISO(2),
    status: 'Dipinjam',
    notes: 'Koordinasi program literasi sekolah.',
  },
];

export const INITIAL_REMEDIAL: RemedialRecord[] = [
  {
    id: 'rem1',
    studentId: 's7',
    subject: 'Matematika',
    originalScore: 68,
    kkm: 75,
    scheduleDate: offsetDaysISO(2),
    status: 'Belum Selesai',
    notes: 'Pendalaman ulang materi persamaan linear satu variabel.',
  },
  {
    id: 'rem2',
    studentId: 's14',
    subject: 'IPA',
    originalScore: 70,
    kkm: 75,
    scheduleDate: offsetDaysISO(-2),
    remedialScore: 82,
    status: 'Selesai',
    notes: 'Tuntas setelah latihan soal dan bimbingan kelompok kecil.',
  },
];

export const INITIAL_BANK_QUESTIONS: BankQuestion[] = [
  {
    id: 'bq1',
    subject: 'Matematika',
    difficulty: 'Mudah',
    question: 'Jika 3x + 5 = 20, maka nilai x adalah...',
    options: ['3', '4', '5', '6'],
    correctAnswer: 2,
    explanation: '3x = 20 - 5 = 15, sehingga x = 15 / 3 = 5.',
    createdBy: 'Drs. Budi Santoso, M.Pd',
  },
  {
    id: 'bq2',
    subject: 'IPA',
    difficulty: 'Sedang',
    question: 'Bagian sel tumbuhan yang berfungsi sebagai tempat berlangsungnya fotosintesis adalah...',
    options: ['Mitokondria', 'Kloroplas', 'Ribosom', 'Lisosom'],
    correctAnswer: 1,
    explanation: 'Kloroplas mengandung klorofil yang menangkap cahaya matahari untuk fotosintesis.',
    createdBy: 'Siti Aminah, M.Pd',
  },
  {
    id: 'bq3',
    subject: 'Bahasa Indonesia',
    difficulty: 'Mudah',
    question: 'Teks yang bertujuan menggambarkan suatu objek secara rinci agar pembaca seolah melihat langsung disebut teks...',
    options: ['Narasi', 'Prosedur', 'Deskripsi', 'Eksplanasi'],
    correctAnswer: 2,
    explanation: 'Teks deskripsi melukiskan objek menggunakan pancaindra secara detail.',
    createdBy: 'Rini Wulandari, S.S',
  },
];

export const INITIAL_SURVEYS: SurveyResponse[] = [
  { id: 'sv1', category: 'Pembelajaran', rating: 5, comment: 'Guru menjelaskan materi dengan sabar dan mudah dipahami.', respondentName: 'Aditya Pratama', isAnonymous: false, role: 'siswa', createdAt: offsetDaysISO(-2) },
  { id: 'sv2', category: 'Pembelajaran', rating: 4, comment: 'Materi kuis interaktif sangat membantu latihan ujian.', respondentName: 'Anonim', isAnonymous: true, role: 'siswa', createdAt: offsetDaysISO(-4) },
  { id: 'sv3', category: 'Fasilitas', rating: 4, comment: 'Perpustakaan nyaman, mohon ditambah rak sepeda di halaman.', respondentName: 'Hendra Pratama', isAnonymous: false, role: 'ortu', createdAt: offsetDaysISO(-3) },
  { id: 'sv4', category: 'Administrasi', rating: 5, comment: 'Layanan pengajuan surat online sangat cepat dan praktis.', respondentName: 'Anonim', isAnonymous: true, role: 'ortu', createdAt: offsetDaysISO(-1) },
];

export const INITIAL_PROGRESS_NOTES: StudentProgressNote[] = [
  {
    id: 'pn1',
    studentId: 's1',
    semester: 'Ganjil 2026/2027',
    academicNote: 'Sangat menonjol pada pelajaran Matematika dan IPA, aktif bertanya di kelas.',
    nonAcademicNote: 'Berpartisipasi aktif dalam ekstrakurikuler Pramuka dan Futsal.',
    disciplineNote: 'Tercatat 1 catatan kerapian atribut minor; secara umum sangat tertib.',
    homeroomNote: 'Konsisten menyelesaikan tugas tepat waktu dan kooperatif bersama teman.',
    recommendation: 'Direkomendasikan melanjutkan pembinaan intensif persiapan OSN tingkat nasional.',
    updatedAt: todayISO(),
  },
  {
    id: 'pn2',
    studentId: 's7',
    semester: 'Ganjil 2026/2027',
    academicNote: 'Perlu penguatan konsep dasar aljabar dan ketelitian saat mengerjakan ulangan harian.',
    nonAcademicNote: 'Cukup antusias pada kegiatan olahraga kelompok.',
    disciplineNote: 'Perlu peningkatan kedisiplinan kehadiran pagi.',
    homeroomNote: 'Wali kelas menjadwalkan komunikasi berkala dengan orang tua.',
    recommendation: 'Ikuti kelas remedial Matematika dan pendampingan belajar sore.',
    updatedAt: offsetDaysISO(-1),
  },
];

export const INITIAL_CONSULTATIONS: TeacherConsultation[] = [
  {
    id: 'cs1',
    parentUserId: 'u_ortu1',
    parentName: 'Hendra Pratama',
    studentName: 'Aditya Pratama',
    teacherId: 't1',
    date: offsetDaysISO(2),
    time: '13:30',
    purpose: 'Diskusi strategi belajar menjelang UTS & lomba OSN provinsi.',
    status: 'Disetujui',
    teacherNote: 'Silakan datang ke ruang guru gedung utama lantai 1.',
  },
  {
    id: 'cs2',
    parentUserId: 'u_ortu1',
    parentName: 'Hendra Pratama',
    studentName: 'Aditya Pratama',
    teacherId: 't2',
    date: offsetDaysISO(5),
    time: '10:00',
    purpose: 'Konfirmasi jadwal praktikum tambahan IPA.',
    status: 'Menunggu',
  },
];
