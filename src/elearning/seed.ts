import {
  ELActivity,
  ELAssignment,
  ELAttendanceSession,
  ELBankQuestion,
  ELCertificate,
  ELCourse,
  ELEbook,
  ELExam,
  ELExamAttempt,
  ELForumPost,
  ELLiveSchedule,
  ELMaterial,
  ELModule,
  ELSubmission,
  ELVideo,
} from './types';
import { offsetDaysISO, todayISO } from '../utils/helpers';

export const SEED_COURSES: ELCourse[] = [
  {
    id: 'elc_mtk7',
    subject: 'Matematika',
    gradeLevel: 7,
    className: '7A',
    teacherName: 'Budi Santoso, S.Pd.',
    description: 'Bilangan bulat, aljabar dasar, persamaan linear satu variabel, dan geometri ruang.',
    semester: 'Ganjil',
    academicYear: '2026/2027',
    gradient: 'from-blue-600 to-indigo-600',
  },
  {
    id: 'elc_ipa7',
    subject: 'IPA Terpadu',
    gradeLevel: 7,
    className: '7A',
    teacherName: 'Dr. Siti Rahmawati, M.Pd.',
    description: 'Besaran dan satuan, klasifikasi makhluk hidup, suhu kalor, serta energi kehidupan.',
    semester: 'Ganjil',
    academicYear: '2026/2027',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'elc_bind7',
    subject: 'Bahasa Indonesia',
    gradeLevel: 7,
    className: '7A',
    teacherName: 'Dewi Lestari, S.Pd.',
    description: 'Teks deskripsi, cerita fantasi, teks prosedur, dan laporan hasil observasi.',
    semester: 'Ganjil',
    academicYear: '2026/2027',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    id: 'elc_bing8',
    subject: 'Bahasa Inggris',
    gradeLevel: 8,
    className: '8A',
    teacherName: 'Rina Kurnia, S.Pd.',
    description: 'Daily expressions, recount text, simple past tense, and greeting cards.',
    semester: 'Ganjil',
    academicYear: '2026/2027',
    gradient: 'from-violet-600 to-purple-600',
  },
  {
    id: 'elc_ips9',
    subject: 'IPS',
    gradeLevel: 9,
    className: '9A',
    teacherName: 'Agus Setiawan, S.Pd.',
    description: 'Interaksi antarnegara, perubahan sosial budaya, dan ekonomi kreatif Nusantara.',
    semester: 'Ganjil',
    academicYear: '2026/2027',
    gradient: 'from-rose-500 to-pink-600',
  },
];

export const SEED_MATERIALS: ELMaterial[] = [
  {
    id: 'elm_1',
    courseId: 'elc_mtk7',
    title: 'Konsep Bilangan Bulat dan Garis Bilangan',
    description: 'Memahami operasi penjumlahan, pengurangan, perkalian, dan pembagian bilangan bulat.',
    content:
      'Bilangan bulat terdiri dari bilangan negatif, nol, dan bilangan positif. Pada garis bilangan, semakin ke kanan nilainya semakin besar. Contoh: -3 lebih kecil dari 2. Gunakan aturan tanda saat mengalikan: (+)×(+) = (+), (-)×(-) = (+), dan tanda berbeda menghasilkan (-).',
    category: 'Teks',
    createdBy: 'Budi Santoso, S.Pd.',
    createdAt: offsetDaysISO(-4),
    readByUserIds: ['u_siswa'],
  },
  {
    id: 'elm_2',
    courseId: 'elc_mtk7',
    title: 'Ringkasan Persamaan Linear Satu Variabel',
    description: 'Langkah cepat menyelesaikan PLSV dengan contoh soal kontekstual.',
    content:
      'Persamaan linear satu variabel memiliki bentuk umum ax + b = c dengan a ≠ 0. Lakukan operasi yang sama di kedua ruas untuk mengisolasi variabel x. Contoh: 2x + 4 = 12 → 2x = 8 → x = 4.',
    category: 'Rangkuman',
    createdBy: 'Budi Santoso, S.Pd.',
    createdAt: offsetDaysISO(-2),
    readByUserIds: [],
  },
  {
    id: 'elm_3',
    courseId: 'elc_ipa7',
    title: 'Pengukuran Besaran Pokok & Satuan SI',
    description: 'Daftar 7 besaran pokok internasional beserta alat ukurnya.',
    content:
      'Tujuh besaran pokok dalam Sistem Internasional (SI) meliputi panjang (meter), massa (kilogram), waktu (sekon), suhu (kelvin), kuat arus (ampere), intensitas cahaya (candela), dan jumlah zat (mol).',
    category: 'PDF',
    createdBy: 'Dr. Siti Rahmawati, M.Pd.',
    createdAt: offsetDaysISO(-3),
    readByUserIds: ['u_siswa'],
  },
  {
    id: 'elm_4',
    courseId: 'elc_bind7',
    title: 'Struktur & Kaidah Kebahasaan Teks Deskripsi',
    description: 'Panduan menulis paragraf deskripsi yang hidup dan terstruktur.',
    content:
      'Teks deskripsi memiliki tiga bagian: identifikasi (pengenalan objek), deskripsi bagian (rincian ciri fisik/suasana), dan simpulan/kesan. Gunakan majas perbandingan serta kata sifat yang konkret.',
    category: 'Presentasi',
    createdBy: 'Dewi Lestari, S.Pd.',
    createdAt: offsetDaysISO(-1),
    readByUserIds: [],
  },
];

export const SEED_VIDEOS: ELVideo[] = [
  {
    id: 'elv_1',
    courseId: 'elc_mtk7',
    subject: 'Matematika',
    chapterTitle: 'Bab 1: Bilangan Bulat',
    title: 'Visualisasi Garis Bilangan & Operasi Campuran',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    duration: '12:40',
    thumbnailGradient: 'from-blue-600 via-indigo-600 to-sky-500',
    watchedByUserIds: ['u_siswa'],
    createdAt: offsetDaysISO(-5),
  },
  {
    id: 'elv_2',
    courseId: 'elc_ipa7',
    subject: 'IPA Terpadu',
    chapterTitle: 'Bab 1: Objek IPA & Pengamatannya',
    title: 'Cara Membaca Jangka Sorong dan Mikrometer',
    url: 'https://www.youtube.com/watch?v=placeholder-ipa',
    duration: '15:15',
    thumbnailGradient: 'from-emerald-600 via-teal-500 to-cyan-500',
    watchedByUserIds: [],
    createdAt: offsetDaysISO(-3),
  },
  {
    id: 'elv_3',
    courseId: 'elc_bind7',
    subject: 'Bahasa Indonesia',
    chapterTitle: 'Bab 2: Teks Deskripsi',
    title: 'Tips Menulis Kalimat Rincian yang Memikat',
    url: 'https://www.youtube.com/watch?v=placeholder-bind',
    duration: '09:50',
    thumbnailGradient: 'from-amber-500 via-orange-500 to-rose-500',
    watchedByUserIds: ['u_siswa'],
    createdAt: offsetDaysISO(-2),
  },
];

export const SEED_MODULES: ELModule[] = [
  {
    id: 'elmod_1',
    courseId: 'elc_mtk7',
    title: 'Modul 1: Bilangan Bulat & Pecahan',
    description: 'Fondasi aritmetika tingkat SMP semester ganjil.',
    order: 1,
    chapters: [
      {
        id: 'elch_1',
        title: 'Bab 1.1 Mengenal Bilangan Bulat',
        summary: 'Definisi bilangan negatif, nol, positif dan perbandingan nilai.',
        order: 1,
        durationMinutes: 30,
        completedByUserIds: ['u_siswa'],
      },
      {
        id: 'elch_2',
        title: 'Bab 1.2 Operasi Perkalian & Pembagian',
        summary: 'Sifat komutatif, asosiatif, distributif, dan latihan.',
        order: 2,
        durationMinutes: 40,
        completedByUserIds: ['u_siswa'],
      },
      {
        id: 'elch_3',
        title: 'Bab 1.3 Aplikasi Soal Cerita',
        summary: 'Menyelesaikan masalah suhu, ketinggian, dan transaksi sederhana.',
        order: 3,
        durationMinutes: 35,
        completedByUserIds: [],
      },
    ],
  },
  {
    id: 'elmod_2',
    courseId: 'elc_ipa7',
    title: 'Modul 1: Pengukuran & Satuan SI',
    description: 'Pengenalan metode ilmiah dan teknik pengukuran baku.',
    order: 1,
    chapters: [
      {
        id: 'elch_4',
        title: 'Bab 1.1 Besaran Pokok & Turunan',
        summary: 'Perbedaan besaran dasar dan besaran hasil penurunan.',
        order: 1,
        durationMinutes: 25,
        completedByUserIds: ['u_siswa'],
      },
      {
        id: 'elch_5',
        title: 'Bab 1.2 Alat Ukur Baku & Ketelitian',
        summary: 'Mengenal mistar, neraca ohaus, dan stopwatch.',
        order: 2,
        durationMinutes: 30,
        completedByUserIds: ['u_siswa'],
      },
    ],
  },
];

export const SEED_ASSIGNMENTS: ELAssignment[] = [
  {
    id: 'ela_1',
    courseId: 'elc_mtk7',
    title: 'Latihan Soal Operasi Bilangan Bulat',
    description: 'Kerjakan 5 soal cerita terkait perubahan suhu dan tuliskan langkah penyelesaiannya.',
    subject: 'Matematika',
    targetClass: '7A',
    dueDate: offsetDaysISO(3),
    createdBy: 'Budi Santoso, S.Pd.',
    createdAt: offsetDaysISO(-2),
  },
  {
    id: 'ela_2',
    courseId: 'elc_ipa7',
    title: 'Laporan Praktikum Pengukuran Meja Belajar',
    description: 'Ukur panjang, lebar, dan tinggi meja belajar menggunakan penggaris/meteran lalu ubah ke meter.',
    subject: 'IPA Terpadu',
    targetClass: '7A',
    dueDate: offsetDaysISO(1),
    createdBy: 'Dr. Siti Rahmawati, M.Pd.',
    createdAt: offsetDaysISO(-4),
  },
  {
    id: 'ela_3',
    courseId: 'elc_bind7',
    title: 'Menulis Paragraf Deskripsi Lingkungan Sekolah',
    description: 'Buat minimal 2 paragraf deskripsi tentang tempat favoritmu di SMP Negeri 1.',
    subject: 'Bahasa Indonesia',
    targetClass: '7A',
    dueDate: offsetDaysISO(-1),
    createdBy: 'Dewi Lestari, S.Pd.',
    createdAt: offsetDaysISO(-5),
  },
];

export const SEED_SUBMISSIONS: ELSubmission[] = [
  {
    id: 'elsub_1',
    assignmentId: 'ela_3',
    studentId: 's1',
    studentName: 'Aditya Pratama',
    studentNis: '2026001',
    answerText:
      'Perpustakaan SMP Negeri 1 terasa sejuk dan tenang setiap pagi. Rak-rak buku kayu tertata rapi di sepanjang dinding, dan cahaya matahari lembut masuk melalui jendela kaca besar.',
    submittedAt: offsetDaysISO(-2),
    score: 92,
    feedback: 'Pemilihan diksi sangat hidup dan struktur paragraf sudah tepat!',
    status: 'Dinilai',
    syncedToReport: true,
  },
  {
    id: 'elsub_2',
    assignmentId: 'ela_2',
    studentId: 's1',
    studentName: 'Aditya Pratama',
    studentNis: '2026001',
    answerText: 'Panjang: 120 cm (1,2 m), Lebar: 60 cm (0,6 m), Tinggi: 75 cm (0,75 m).',
    submittedAt: todayISO(),
    status: 'Sudah dikumpulkan',
  },
];

export const SEED_EXAMS: ELExam[] = [
  {
    id: 'elex_1',
    courseId: 'elc_mtk7',
    title: 'Evaluasi Bab 1: Bilangan Bulat',
    subject: 'Matematika',
    targetClass: '7A',
    date: todayISO(),
    startTime: '08:00',
    durationMinutes: 20,
    createdBy: 'Budi Santoso, S.Pd.',
    questions: [
      {
        id: 'q1',
        type: 'pg',
        question: 'Hasil dari (-8) + 15 adalah ...',
        options: ['-7', '7', '23', '-23'],
        correctAnswer: 1,
        explanation: 'Mulai dari -8 lalu bergerak 15 langkah ke kanan pada garis bilangan menghasilkan 7.',
      },
      {
        id: 'q2',
        type: 'pg',
        question: 'Hasil dari (-6) × (-4) adalah ...',
        options: ['-24', '-10', '24', '10'],
        correctAnswer: 2,
        explanation: 'Perkalian dua bilangan negatif selalu menghasilkan bilangan positif.',
      },
      {
        id: 'q3',
        type: 'tf',
        question: 'Bilangan -12 lebih besar daripada -5.',
        options: ['Benar', 'Salah'],
        correctAnswer: 1,
        explanation: 'Salah, karena -12 berada lebih jauh di sebelah kiri nol dibandingkan -5.',
      },
    ],
  },
];

export const SEED_EXAM_ATTEMPTS: ELExamAttempt[] = [];

export const SEED_EL_BANK_QUESTIONS: ELBankQuestion[] = [
  {
    id: 'elbq_1',
    subject: 'Matematika',
    difficulty: 'Mudah',
    question: 'Jika 3x = 21, maka nilai x adalah ...',
    options: ['5', '6', '7', '8'],
    correctAnswer: 2,
    explanation: 'Bagi kedua ruas dengan 3: x = 21 / 3 = 7.',
    createdBy: 'Budi Santoso, S.Pd.',
  },
  {
    id: 'elbq_2',
    subject: 'IPA Terpadu',
    difficulty: 'Mudah',
    question: 'Satuan SI untuk besaran panjang adalah ...',
    options: ['Sentimeter', 'Meter', 'Kilometer', 'Inci'],
    correctAnswer: 1,
    explanation: 'Satuan baku internasional (SI) untuk panjang adalah meter (m).',
    createdBy: 'Dr. Siti Rahmawati, M.Pd.',
  },
  {
    id: 'elbq_3',
    subject: 'Bahasa Indonesia',
    difficulty: 'Sedang',
    question: 'Bagian teks deskripsi yang memuat kesan umum penulis berada di ...',
    options: ['Judul', 'Identifikasi', 'Deskripsi bagian', 'Simpulan / kesan'],
    correctAnswer: 3,
    explanation: 'Kesan umum atau penutup diletakkan pada bagian akhir teks deskripsi.',
    createdBy: 'Dewi Lestari, S.Pd.',
  },
];

export const SEED_FORUM_POSTS: ELForumPost[] = [
  {
    id: 'elf_1',
    courseId: 'elc_mtk7',
    authorId: 'u_siswa',
    authorName: 'Aditya Pratama',
    authorRole: 'siswa',
    title: 'Cara cepat mengingat aturan tanda perkalian negatif?',
    content: 'Pak, apakah ada trik mudah agar tidak tertukar saat mengerjakan soal perkalian bilangan negatif?',
    createdAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
    replies: [
      {
        id: 'elfr_1',
        authorId: 'u_guru',
        authorName: 'Budi Santoso, S.Pd.',
        authorRole: 'guru',
        text: 'Tips mudah: jika tandanya SAMA hasilnya POSITIF (+), jika tandanya BEDA hasilnya NEGATIF (-). Semoga membantu!',
        createdAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
      },
    ],
  },
];

export const SEED_ATTENDANCE_SESSIONS: ELAttendanceSession[] = [
  {
    id: 'elatt_1',
    courseId: 'elc_mtk7',
    title: 'Sesi Live: Pembahasan Bilangan Bulat',
    date: todayISO(),
    isOpen: true,
    entries: [
      { studentId: 's1', studentName: 'Aditya Pratama', status: 'Hadir', checkedAt: '07:45' },
    ],
  },
];

export const SEED_LIVE_SCHEDULES: ELLiveSchedule[] = [
  {
    id: 'elsch_1',
    courseId: 'elc_mtk7',
    subject: 'Matematika',
    topic: 'Latihan Soal PLSV & Diskusi',
    teacherName: 'Budi Santoso, S.Pd.',
    targetClass: '7A',
    date: todayISO(),
    time: '10:00',
    status: 'Berlangsung',
  },
  {
    id: 'elsch_2',
    courseId: 'elc_ipa7',
    subject: 'IPA Terpadu',
    topic: 'Pengukuran & Pembacaan Skala',
    teacherName: 'Dr. Siti Rahmawati, M.Pd.',
    targetClass: '7A',
    date: offsetDaysISO(1),
    time: '09:00',
    status: 'Akan Datang',
  },
  {
    id: 'elsch_3',
    courseId: 'elc_bind7',
    subject: 'Bahasa Indonesia',
    topic: 'Bedah Karya Teks Deskripsi',
    teacherName: 'Dewi Lestari, S.Pd.',
    targetClass: '7A',
    date: offsetDaysISO(2),
    time: '13:30',
    status: 'Akan Datang',
  },
];

export const SEED_EBOOKS: ELEbook[] = [
  {
    id: 'eleb_1',
    subject: 'Matematika',
    title: 'Modul Pintar Matematika Kelas 7 Semester 1',
    author: 'Tim MGMP Matematika SMPN 1',
    year: 2026,
    description: 'Kumpulan konsep inti, contoh soal berjenjang, dan pembahasan mandiri.',
    coverGradient: 'from-blue-600 to-indigo-700',
    contentPreview:
      'Bab 1 membahas bilangan bulat, pecahan, dan FPB/KPK. Bab 2 membahas himpunan dan diagram Venn. Bab 3 menyajikan bentuk aljabar sederhana dan soal pemecahan masalah kehidupan sehari-hari.',
  },
  {
    id: 'eleb_2',
    subject: 'IPA Terpadu',
    title: 'Panduan Eksperimen IPA Rumah & Lab',
    author: 'Dr. Siti Rahmawati, M.Pd.',
    year: 2026,
    description: 'Lembar kerja praktikum sederhana untuk pengamatan besaran dan kalor.',
    coverGradient: 'from-emerald-600 to-teal-700',
    contentPreview:
      'Eksperimen 1: Mengukur volume benda tak beraturan dengan gelas ukur. Eksperimen 2: Mengamati perubahan wujud es menjadi uap air serta mencatat suhu setiap 2 menit.',
  },
  {
    id: 'eleb_3',
    subject: 'Bahasa Indonesia',
    title: 'Antologi Teks Deskripsi & Cerita Fantasi',
    author: 'Dewi Lestari, S.Pd.',
    year: 2025,
    description: 'Kumpulan contoh teks terbaik karya siswa dan panduan menyunting tulisan.',
    coverGradient: 'from-amber-500 to-orange-600',
    contentPreview:
      'Membaca contoh karya siswa membantu memahami bagaimana kalimat rincian, majas, dan sudut pandang menghidupkan cerita.',
  },
];

export const SEED_EL_CERTIFICATES: ELCertificate[] = [
  {
    id: 'elcert_1',
    certNumber: 'LMS/2026/001/SMPN1',
    studentId: 's1',
    studentName: 'Aditya Pratama',
    subject: 'IPA Terpadu',
    moduleTitle: 'Modul 1: Pengukuran & Satuan SI',
    completedAt: offsetDaysISO(-1),
  },
];

export const SEED_EL_ACTIVITIES: ELActivity[] = [
  {
    id: 'elact_1',
    actorName: 'Aditya Pratama',
    category: 'sertifikat',
    description: 'Meraih sertifikat penyelesaian Modul 1: Pengukuran & Satuan SI',
    timestamp: new Date(Date.now() - 1800_000).toISOString(),
  },
  {
    id: 'elact_2',
    actorName: 'Dewi Lestari, S.Pd.',
    category: 'tugas',
    description: 'Menilai tugas Menulis Paragraf Deskripsi (Skor 92)',
    timestamp: new Date(Date.now() - 7200_000).toISOString(),
  },
  {
    id: 'elact_3',
    actorName: 'Budi Santoso, S.Pd.',
    category: 'forum',
    description: 'Membalas diskusi: Cara cepat mengingat aturan tanda perkalian negatif',
    timestamp: new Date(Date.now() - 10800_000).toISOString(),
  },
];
