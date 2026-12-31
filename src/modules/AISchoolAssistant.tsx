import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  Copy,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import {
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
} from '../components/UI';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { NAV_ITEMS } from '../config/navigation';
import { getNavLabel } from '../utils/i18n';
import {
  calculateFinalGrade,
  formatDateID,
  TIME_SLOTS,
} from '../utils/helpers';
import { ModuleId } from '../types';

interface MetricChip {
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}

interface ChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  headline?: string;
  metrics?: MetricChip[];
  bullets?: string[];
  recommendedModules?: ModuleId[];
  followUps?: string[];
  timestamp: string;
}

const CHAT_STORAGE_KEY = 'smpn1_ai_assistant_history';

function readChatHistory(): ChatEntry[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const QUICK_PROMPTS_ID = [
  'Buatkan ringkasan kondisi sekolah hari ini',
  'Bagaimana status pembayaran SPP?',
  'Ada berapa pengajuan yang menunggu persetujuan?',
  'Siapa siswa yang butuh pendampingan nilai atau remedial?',
  'Siapa siswa dengan tingkat kehadiran di bawah 75%?',
  'Berapa jumlah siswa kelas 7A?',
  'Tampilkan jadwal kelas 8A hari Senin',
  'Bagaimana hasil survei kepuasan sekolah?',
];

const QUICK_PROMPTS_EN = [
  'Give me a full summary of the school today',
  'What is the SPP tuition collection status?',
  'How many pending approvals are waiting?',
  'Which students need remedial or grade support?',
  'Which students have attendance below 75%?',
  'How many students are in class 7A?',
  'Show class 8A schedule for Monday',
  'What are the latest satisfaction survey results?',
];

export default function AISchoolAssistant() {
  const {
    students,
    teachers,
    schoolClasses,
    subjectItems,
    activeAcademicYear,
    schedules,
    attendances,
    grades,
    news,
    announcementBoard,
    books,
    loans,
    sppPayments,
    ppdbApplications,
    letterRequests,
    studentTransfers,
    consultations,
    facilityLoans,
    inventoryItems,
    remedialRecords,
    surveyResponses,
    achievements,
    violations,
    alumniRecords,
    bankQuestions,
    guestBookEntries,
    schoolEvents,
    suggestions,
    assignments,
    exams,
    allowedModules,
    navigate,
    currentUser,
    language,
  } = useApp();
  const { showToast } = useToast();
  const isEn = language === 'en';

  const [messages, setMessages] = useState<ChatEntry[]>(() => readChatHistory());
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore quota errors
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isThinking]);

  // Live precomputed analytics
  const analytics = useMemo(() => {
    const kkmMap = new Map<string, number>();
    subjectItems.forEach(s => kkmMap.set(s.name.toLowerCase(), s.kkm));

    const studentAvg = students.map(s => {
      const gs = grades.filter(g => g.studentId === s.id);
      const avg = gs.length
        ? Math.round((gs.reduce((acc, g) => acc + calculateFinalGrade(g.uh, g.uts, g.uas), 0) / gs.length) * 10) / 10
        : 0;
      return { student: s, avg, gradeCount: gs.length };
    });

    const gradedList = studentAvg.filter(x => x.gradeCount > 0);
    const overallGradeAvg = gradedList.length
      ? Math.round((gradedList.reduce((acc, x) => acc + x.avg, 0) / gradedList.length) * 10) / 10
      : 0;

    const belowKkm = grades
      .map(g => {
        const finalScore = calculateFinalGrade(g.uh, g.uts, g.uas);
        const kkm = kkmMap.get(g.subject.toLowerCase()) ?? 75;
        const st = students.find(s => s.id === g.studentId);
        return { student: st, subject: g.subject, finalScore, kkm };
      })
      .filter(item => item.student && item.finalScore < item.kkm);

    // Attendance per student
    const studentAtt = students.map(s => {
      let hadir = 0;
      let total = 0;
      attendances.forEach(a => {
        const st = a.records[s.id];
        if (!st) return;
        total++;
        if (st === 'Hadir') hadir++;
      });
      const pct = total ? Math.round((hadir / total) * 100) : 100;
      return { student: s, hadir, total, pct };
    });

    const lowAttendance = studentAtt.filter(a => a.total > 0 && a.pct < 75).sort((a, b) => a.pct - b.pct);
    const latestAtt = attendances[attendances.length - 1];
    let todayHadir = 0;
    let todayTotal = 0;
    let todayAlpa = 0;
    if (latestAtt) {
      Object.values(latestAtt.records).forEach(st => {
        todayTotal++;
        if (st === 'Hadir') todayHadir++;
        if (st === 'Alpa') todayAlpa++;
      });
    }
    const todayAttPct = todayTotal ? Math.round((todayHadir / todayTotal) * 100) : 100;

    // SPP
    const paidSPP = sppPayments.filter(p => p.status === 'Lunas');
    const unpaidSPP = sppPayments.filter(p => p.status === 'Belum Lunas');
    const paidTotal = paidSPP.reduce((a, p) => a + p.amount, 0);
    const unpaidTotal = unpaidSPP.reduce((a, p) => a + p.amount, 0);

    // Pending approvals
    const pendingPPDB = ppdbApplications.filter(p => p.status === 'Menunggu').length;
    const pendingLetters = letterRequests.filter(l => l.status === 'Menunggu').length;
    const pendingTransfers = studentTransfers.filter(t => t.status === 'Menunggu').length;
    const pendingConsults = consultations.filter(c => c.status === 'Menunggu').length;
    const pendingSuggestions = suggestions.filter(s => s.status === 'Menunggu').length;
    const overdueFacilityLoans = facilityLoans.filter(l => l.status === 'Terlambat').length;
    const activeRemedials = remedialRecords.filter(r => r.status === 'Belum Selesai').length;
    const totalPending =
      pendingPPDB + pendingLetters + pendingTransfers + pendingConsults + pendingSuggestions + overdueFacilityLoans;

    // Survey
    const surveyAvg = surveyResponses.length
      ? Math.round((surveyResponses.reduce((a, s) => a + s.rating, 0) / surveyResponses.length) * 10) / 10
      : 0;

    return {
      studentAvg,
      overallGradeAvg,
      belowKkm,
      lowAttendance,
      todayAttPct,
      todayHadir,
      todayTotal,
      todayAlpa,
      latestAttDate: latestAtt?.date,
      paidSPP,
      unpaidSPP,
      paidTotal,
      unpaidTotal,
      pendingPPDB,
      pendingLetters,
      pendingTransfers,
      pendingConsults,
      pendingSuggestions,
      overdueFacilityLoans,
      activeRemedials,
      totalPending,
      surveyAvg,
    };
  }, [
    students,
    subjectItems,
    grades,
    attendances,
    sppPayments,
    ppdbApplications,
    letterRequests,
    studentTransfers,
    consultations,
    suggestions,
    facilityLoans,
    remedialRecords,
    surveyResponses,
  ]);

  const buildLocalReply = (raw: string): ChatEntry => {
    const q = raw.trim();
    const ql = q.toLowerCase();
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const reply = (
      headline: string,
      text: string,
      metrics: MetricChip[],
      bullets: string[],
      recommendedModules: ModuleId[],
      followUps: string[]
    ): ChatEntry => ({
      id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      role: 'assistant',
      headline,
      text,
      metrics,
      bullets,
      recommendedModules: recommendedModules.filter(m => allowedModules.includes(m)),
      followUps,
      timestamp: time,
    });

    // 1. Executive / Full summary
    if (
      ql.includes('ringkasan') ||
      ql.includes('summary') ||
      ql.includes('kondisi sekolah') ||
      ql.includes('laporan hari ini') ||
      ql.includes('status sekolah') ||
      ql.includes('halo') ||
      ql.includes('hello')
    ) {
      return reply(
        isEn
          ? `Executive Snapshot — ${activeAcademicYear.year} (${activeAcademicYear.semester})`
          : `Ringkasan Sekolah — ${activeAcademicYear.year} (${activeAcademicYear.semester})`,
        isEn
          ? `Here is the live overview compiled from local school records for ${currentUser?.name || 'you'}.`
          : `Berikut kondisi terkini SMP Negeri 1 yang dirangkum langsung dari seluruh data lokal sekolah.`,
        [
          { label: isEn ? 'Students' : 'Siswa Aktif', value: `${students.length}` },
          { label: isEn ? 'Attendance' : 'Kehadiran', value: `${analytics.todayAttPct}%`, tone: analytics.todayAttPct >= 85 ? 'success' : 'warning' },
          { label: isEn ? 'Grade Avg' : 'Rerata Nilai', value: `${analytics.overallGradeAvg}`, tone: analytics.overallGradeAvg >= 78 ? 'success' : 'warning' },
          { label: isEn ? 'Pending' : 'Antrean', value: `${analytics.totalPending}`, tone: analytics.totalPending > 0 ? 'warning' : 'success' },
        ],
        [
          `Tenaga pendidik: ${teachers.length} guru aktif mengelola ${schoolClasses.length} rombongan belajar.`,
          `Akademik: ${analytics.belowKkm.length} nilai di bawah KKM, ${analytics.activeRemedials} remedial aktif, ${bankQuestions.length} soal di Bank Soal.`,
          `Keuangan SPP: ${analytics.paidSPP.length} lunas (Rp ${analytics.paidTotal.toLocaleString('id-ID')}) dan ${analytics.unpaidSPP.length} belum lunas.`,
          `Persetujuan tertunda: ${analytics.pendingPPDB} PPDB, ${analytics.pendingLetters} surat, ${analytics.pendingTransfers} mutasi, ${analytics.pendingConsults} konsultasi.`,
          `Kepuasan survei: ${analytics.surveyAvg}/5.0 dari ${surveyResponses.length} tanggapan.`,
        ],
        ['executive_dashboard', 'command_center', 'analitik_siswa', 'monitor_absensi'],
        [
          'Ada berapa pengajuan yang menunggu persetujuan?',
          'Bagaimana status pembayaran SPP?',
          'Siapa siswa yang butuh pendampingan nilai atau remedial?',
        ]
      );
    }

    // 2. Pending approvals / antrean / persetujuan
    if (
      ql.includes('tunggu') ||
      ql.includes('pending') ||
      ql.includes('persetujuan') ||
      ql.includes('pengajuan') ||
      ql.includes('antrean') ||
      ql.includes('approval')
    ) {
      return reply(
        isEn
          ? `${analytics.totalPending} Items Waiting for Action`
          : `${analytics.totalPending} Item Menunggu Tindak Lanjut`,
        isEn
          ? 'Compiled across PPDB, letters, transfers, consultations, suggestions, and overdue facility loans.'
          : 'Daftar antrean persetujuan dan pengingat operasional yang memerlukan perhatian Admin atau Guru.',
        [
          { label: 'PPDB', value: `${analytics.pendingPPDB}`, tone: analytics.pendingPPDB > 0 ? 'warning' : 'success' },
          { label: isEn ? 'Letters' : 'Surat', value: `${analytics.pendingLetters}`, tone: analytics.pendingLetters > 0 ? 'warning' : 'success' },
          { label: isEn ? 'Transfers' : 'Mutasi', value: `${analytics.pendingTransfers}`, tone: analytics.pendingTransfers > 0 ? 'warning' : 'success' },
          { label: isEn ? 'Consultations' : 'Konsultasi', value: `${analytics.pendingConsults}`, tone: analytics.pendingConsults > 0 ? 'warning' : 'success' },
        ],
        [
          `Pendaftaran PPDB menunggu verifikasi: ${analytics.pendingPPDB} pendaftar.`,
          `Pengajuan surat resmi menunggu persetujuan: ${analytics.pendingLetters} surat.`,
          `Permohonan mutasi siswa: ${analytics.pendingTransfers} pengajuan.`,
          `Jadwal konsultasi orang tua–guru: ${analytics.pendingConsults} permintaan.`,
          `Kotak saran belum dibalas: ${analytics.pendingSuggestions} masukan.`,
          `Peminjaman fasilitas terlambat kembali: ${analytics.overdueFacilityLoans} item.`,
        ],
        ['command_center', 'ppdb', 'surat', 'mutasi_siswa', 'konsultasi_guru', 'pinjam_fasilitas'],
        [
          'Buatkan ringkasan kondisi sekolah hari ini',
          'Bagaimana status pembayaran SPP?',
        ]
      );
    }

    // 3. SPP / Keuangan / Tuition
    if (ql.includes('spp') || ql.includes('bayar') || ql.includes('keuangan') || ql.includes('tuition') || ql.includes('lunas') || ql.includes('tagihan')) {
      const pct = sppPayments.length ? Math.round((analytics.paidSPP.length / sppPayments.length) * 100) : 0;
      const topUnpaid = analytics.unpaidSPP.slice(0, 5).map(p => {
        const st = students.find(s => s.id === p.studentId);
        return `${st?.name || 'Siswa'} (${st?.class || '-'}) — ${p.month} ${p.year}: Rp ${p.amount.toLocaleString('id-ID')}`;
      });
      return reply(
        isEn ? `SPP Collection Rate: ${pct}%` : `Rasio Pelunasan SPP: ${pct}%`,
        isEn
          ? `Rp ${analytics.paidTotal.toLocaleString('id-ID')} collected across ${analytics.paidSPP.length} settled invoices.`
          : `Total dana SPP terkumpul Rp ${analytics.paidTotal.toLocaleString('id-ID')} dari ${analytics.paidSPP.length} transaksi lunas.`,
        [
          { label: isEn ? 'Settled' : 'Lunas', value: `${analytics.paidSPP.length}`, tone: 'success' },
          { label: isEn ? 'Unpaid' : 'Belum Lunas', value: `${analytics.unpaidSPP.length}`, tone: analytics.unpaidSPP.length > 0 ? 'warning' : 'success' },
          { label: isEn ? 'Collected' : 'Terkumpul', value: `Rp ${(analytics.paidTotal / 1000000).toFixed(1)} jt` },
          { label: isEn ? 'Outstanding' : 'Tunggakan', value: `Rp ${(analytics.unpaidTotal / 1000000).toFixed(1)} jt`, tone: analytics.unpaidTotal > 0 ? 'danger' : 'success' },
        ],
        topUnpaid.length > 0
          ? topUnpaid
          : ['Seluruh tagihan SPP pada periode ini berstatus Lunas.'],
        ['spp', 'pusat_cetak', 'executive_dashboard'],
        [
          'Ada berapa pengajuan yang menunggu persetujuan?',
          'Bagaimana hasil survei kepuasan sekolah?',
        ]
      );
    }

    // 4. Remedial / below KKM / top grades
    if (
      ql.includes('remedial') ||
      ql.includes('kkm') ||
      ql.includes('pendampingan') ||
      ql.includes('nilai') ||
      ql.includes('grade') ||
      ql.includes('tertinggi') ||
      ql.includes('rendah') ||
      ql.includes('juara')
    ) {
      const wantTop = ql.includes('tertinggi') || ql.includes('juara') || ql.includes('terbaik') || ql.includes('top');
      if (wantTop) {
        const ranked = [...analytics.studentAvg].sort((a, b) => b.avg - a.avg).slice(0, 5);
        return reply(
          isEn ? 'Top 5 Performing Students' : '5 Siswa dengan Nilai Rata-Rata Tertinggi',
          isEn
            ? `School-wide average score stands at ${analytics.overallGradeAvg}.`
            : `Rata-rata nilai seluruh siswa saat ini adalah ${analytics.overallGradeAvg}.`,
          [
            { label: isEn ? 'School Avg' : 'Rerata Sekolah', value: `${analytics.overallGradeAvg}`, tone: 'success' },
            { label: isEn ? 'Top Score' : 'Tertinggi', value: `${ranked[0]?.avg || 0}`, tone: 'success' },
            { label: isEn ? 'Achievements' : 'Prestasi', value: `${achievements.length}` },
          ],
          ranked.map((r, i) => `#${i + 1} ${r.student.name} (Kelas ${r.student.class}) — Rata-rata ${r.avg}`),
          ['analitik_siswa', 'nilai', 'prestasi', 'sertifikat'],
          ['Siapa siswa yang butuh pendampingan nilai atau remedial?', 'Siapa siswa dengan tingkat kehadiran di bawah 75%?']
        );
      }

      return reply(
        isEn
          ? `${analytics.belowKkm.length} Scores Below KKM Detected`
          : `Terdeteksi ${analytics.belowKkm.length} Nilai di Bawah KKM`,
        isEn
          ? `There are currently ${analytics.activeRemedials} active remedial schedules awaiting completion.`
          : `Saat ini terdapat ${analytics.activeRemedials} jadwal remedial aktif yang belum diselesaikan.`,
        [
          { label: isEn ? 'Below KKM' : 'Di Bawah KKM', value: `${analytics.belowKkm.length}`, tone: analytics.belowKkm.length > 0 ? 'warning' : 'success' },
          { label: isEn ? 'Active Remedial' : 'Remedial Aktif', value: `${analytics.activeRemedials}` },
          { label: isEn ? 'School Avg' : 'Rerata Sekolah', value: `${analytics.overallGradeAvg}` },
        ],
        analytics.belowKkm.length > 0
          ? analytics.belowKkm
              .slice(0, 6)
              .map(b => `${b.student?.name} (${b.student?.class}) — ${b.subject}: ${b.finalScore} (KKM ${b.kkm})`)
          : ['Seluruh nilai siswa sudah memenuhi batas KKM masing-masing mata pelajaran.'],
        ['remedial', 'analitik_siswa', 'nilai', 'perkembangan_siswa'],
        ['Siapa siswa dengan nilai tertinggi?', 'Siapa siswa dengan tingkat kehadiran di bawah 75%?']
      );
    }

    // 5. Attendance & <75% detection
    if (
      ql.includes('absen') ||
      ql.includes('hadir') ||
      ql.includes('attendance') ||
      ql.includes('75%') ||
      ql.includes('alpa') ||
      ql.includes('bolos')
    ) {
      return reply(
        isEn
          ? `Attendance Rate: ${analytics.todayAttPct}% (${analytics.lowAttendance.length} Alerts)`
          : `Tingkat Kehadiran: ${analytics.todayAttPct}% (${analytics.lowAttendance.length} Peringatan)`,
        analytics.latestAttDate
          ? isEn
            ? `Latest recorded attendance date: ${formatDateID(analytics.latestAttDate)}.`
            : `Berdasarkan catatan presensi terbaru tanggal ${formatDateID(analytics.latestAttDate)}.`
          : 'Belum ada rekap absensi tersimpan.',
        [
          { label: isEn ? 'Present' : 'Hadir', value: `${analytics.todayHadir}/${analytics.todayTotal}`, tone: 'success' },
          { label: 'Alpa', value: `${analytics.todayAlpa}`, tone: analytics.todayAlpa > 0 ? 'warning' : 'success' },
          { label: '< 75%', value: `${analytics.lowAttendance.length}`, tone: analytics.lowAttendance.length > 0 ? 'danger' : 'success' },
        ],
        analytics.lowAttendance.length > 0
          ? analytics.lowAttendance
              .slice(0, 6)
              .map(a => `${a.student.name} (Kelas ${a.student.class}) — ${a.pct}% hadir (${a.hadir}/${a.total} hari)`)
          : ['Tidak ada siswa dengan tingkat kehadiran di bawah 75% saat ini.'],
        ['monitor_absensi', 'absensi', 'kedisiplinan'],
        ['Buatkan ringkasan kondisi sekolah hari ini', 'Siapa siswa yang butuh pendampingan nilai atau remedial?']
      );
    }

    // 6. Schedule for specific class
    const classMatch = ql.match(/\b([789][abc])\b/i);
    if (classMatch && (ql.includes('jadwal') || ql.includes('schedule') || ql.includes('pelajaran'))) {
      const cls = classMatch[1].toUpperCase();
      const dayAliases: Array<[string, string]> = [
        ['senin', 'Senin'], ['monday', 'Senin'],
        ['selasa', 'Selasa'], ['tuesday', 'Selasa'],
        ['rabu', 'Rabu'], ['wednesday', 'Rabu'],
        ['kamis', 'Kamis'], ['thursday', 'Kamis'],
        ['jumat', 'Jumat'], ['friday', 'Jumat'],
        ['sabtu', 'Sabtu'], ['saturday', 'Sabtu'],
      ];
      const matchedDay = dayAliases.find(([alias]) => ql.includes(alias))?.[1] || 'Senin';
      const slots = schedules
        .filter(s => s.className.toUpperCase() === cls && s.day === matchedDay)
        .sort((a, b) => a.hour - b.hour);

      return reply(
        isEn ? `Class ${cls} Schedule — ${matchedDay}` : `Jadwal Kelas ${cls} — Hari ${matchedDay}`,
        slots.length
          ? `Tersedia ${slots.length} jam pelajaran terjadwal.`
          : `Belum ada jadwal terdaftar untuk kelas ${cls} hari ${matchedDay}.`,
        [{ label: 'Kelas', value: cls }, { label: 'Hari', value: matchedDay }, { label: 'Sesi', value: `${slots.length}` }],
        slots.map(s => {
          const t = teachers.find(tc => tc.id === s.teacherId);
          return `Jam ke-${s.hour} (${TIME_SLOTS[s.hour - 1] || '-'}) · ${s.subject} — ${t?.name || '-'}`;
        }),
        ['jadwal', 'ruang_kelas', 'pusat_cetak'],
        [`Berapa jumlah siswa kelas ${cls}?`, 'Buatkan ringkasan kondisi sekolah hari ini']
      );
    }

    // 7. Class headcount
    if (classMatch) {
      const cls = classMatch[1].toUpperCase();
      const list = students.filter(s => s.class.toUpperCase() === cls);
      const male = list.filter(s => s.gender === 'L').length;
      const female = list.filter(s => s.gender === 'P').length;
      const info = schoolClasses.find(c => c.name.toUpperCase() === cls);
      const homeroom = teachers.find(t => t.id === info?.homeroomTeacherId);
      return reply(
        isEn ? `Class ${cls}: ${list.length} Students` : `Kelas ${cls}: ${list.length} Siswa`,
        homeroom
          ? `${isEn ? 'Homeroom Teacher' : 'Wali Kelas'}: ${homeroom.name} (${homeroom.subject}).`
          : `Informasi rombongan belajar kelas ${cls}.`,
        [
          { label: isEn ? 'Total' : 'Total', value: `${list.length}` },
          { label: isEn ? 'Male' : 'Laki-laki', value: `${male}` },
          { label: isEn ? 'Female' : 'Perempuan', value: `${female}` },
          { label: isEn ? 'Capacity' : 'Kapasitas', value: `${info?.capacity || 32}` },
        ],
        list.slice(0, 8).map(s => `${s.name} — NIS ${s.nis}`),
        ['kelas', 'siswa', 'jadwal', 'absensi'],
        [`Tampilkan jadwal kelas ${cls} hari Senin`, 'Siapa siswa dengan nilai tertinggi?']
      );
    }

    // 8. Survey satisfaction
    if (ql.includes('survei') || ql.includes('survey') || ql.includes('kepuasan') || ql.includes('rating')) {
      const cats: Array<'Pembelajaran' | 'Fasilitas' | 'Administrasi'> = ['Pembelajaran', 'Fasilitas', 'Administrasi'];
      const metrics: MetricChip[] = cats.map(c => {
        const subset = surveyResponses.filter(s => s.category === c);
        const avg = subset.length
          ? Math.round((subset.reduce((a, r) => a + r.rating, 0) / subset.length) * 10) / 10
          : 0;
        return { label: c, value: `${avg}/5`, tone: avg >= 4 ? 'success' : 'warning' };
      });
      return reply(
        isEn ? `Satisfaction Index: ${analytics.surveyAvg} / 5.0` : `Indeks Kepuasan Sekolah: ${analytics.surveyAvg} / 5.0`,
        `Berdasarkan ${surveyResponses.length} tanggapan siswa dan orang tua.`,
        metrics,
        surveyResponses.slice(0, 4).map(s => `[${s.category} · ${s.rating}★] "${s.comment}" — ${s.isAnonymous ? 'Anonim' : s.respondentName}`),
        ['survei', 'saran', 'executive_dashboard'],
        ['Ada berapa pengajuan yang menunggu persetujuan?', 'Buatkan ringkasan kondisi sekolah hari ini']
      );
    }

    // 9. Teachers / Alumni / Books / Inventory / Events / Violations / Assignments / Exams
    if (ql.includes('guru') || ql.includes('teacher') || ql.includes('pengajar')) {
      const matched = teachers.filter(
        t => ql.includes(t.subject.toLowerCase()) || t.name.toLowerCase().split(' ').some(w => w.length > 3 && ql.includes(w))
      );
      const list = matched.length ? matched : teachers;
      return reply(
        `Tenaga Pendidik: ${list.length} Guru`,
        matched.length ? 'Menampilkan guru yang relevan dengan pertanyaan Anda.' : 'Daftar guru aktif SMP Negeri 1.',
        [{ label: 'Total Guru', value: `${teachers.length}` }, { label: 'Wali Kelas', value: `${teachers.filter(t => t.homeroomClass).length}` }],
        list.slice(0, 8).map(t => `${t.name} — ${t.subject}${t.homeroomClass ? ` (Wali ${t.homeroomClass})` : ''}`),
        ['guru', 'kartu_guru', 'konsultasi_guru'],
        ['Buatkan ringkasan kondisi sekolah hari ini', 'Jadwal kelas 8A hari Senin']
      );
    }

    if (ql.includes('buku') || ql.includes('perpus') || ql.includes('library')) {
      const activeLoans = loans.filter(l => l.status === 'Dipinjam');
      return reply(
        `Perpustakaan: ${books.length} Judul · ${activeLoans.length} Dipinjam`,
        'Ringkasan koleksi buku dan peminjaman aktif siswa.',
        [
          { label: 'Judul Buku', value: `${books.length}` },
          { label: 'Dipinjam', value: `${activeLoans.length}`, tone: activeLoans.length > 0 ? 'warning' : 'success' },
        ],
        activeLoans.slice(0, 6).map(l => {
          const b = books.find(x => x.id === l.bookId);
          const s = students.find(x => x.id === l.studentId);
          return `"${b?.title || 'Buku'}" oleh ${s?.name || 'Siswa'} (tenggat ${formatDateID(l.dueDate)})`;
        }),
        ['perpus'],
        ['Buatkan ringkasan kondisi sekolah hari ini']
      );
    }

    if (ql.includes('inventaris') || ql.includes('fasilitas') || ql.includes('barang') || ql.includes('alat')) {
      const totalUnit = inventoryItems.reduce((a, i) => a + i.quantity, 0);
      const broken = inventoryItems.filter(i => i.status !== 'Baik');
      return reply(
        `Inventaris & Fasilitas: ${totalUnit} Unit (${broken.length} Perlu Perhatian)`,
        `Terdapat ${analytics.overdueFacilityLoans} peminjaman fasilitas yang melewati tanggal kembali.`,
        [
          { label: 'Jenis Aset', value: `${inventoryItems.length}` },
          { label: 'Rusak/Servis', value: `${broken.length}`, tone: broken.length > 0 ? 'warning' : 'success' },
          { label: 'Pinjam Telat', value: `${analytics.overdueFacilityLoans}`, tone: analytics.overdueFacilityLoans > 0 ? 'danger' : 'success' },
        ],
        broken.length
          ? broken.slice(0, 5).map(i => `${i.code} · ${i.name} (${i.status}) — ${i.location}`)
          : inventoryItems.slice(0, 5).map(i => `${i.code} · ${i.name} (${i.quantity} unit) — ${i.status}`),
        ['inventaris', 'pinjam_fasilitas', 'ruang_kelas'],
        ['Ada berapa pengajuan yang menunggu persetujuan?']
      );
    }

    if (ql.includes('alumni') || ql.includes('lulusan')) {
      return reply(
        `Direktori Alumni: ${alumniRecords.length} Lulusan`,
        'Menampilkan catatan lulusan terbaru dari SMP Negeri 1.',
        [{ label: 'Total Alumni', value: `${alumniRecords.length}` }],
        alumniRecords.slice(0, 6).map(a => `${a.name} (Angkatan ${a.graduationYear}, ${a.lastClass}) — ${a.status}`),
        ['alumni', 'kenaikan_kelas'],
        ['Buatkan ringkasan kondisi sekolah hari ini']
      );
    }

    if (ql.includes('ujian') || ql.includes('tugas') || ql.includes('kegiatan') || ql.includes('berita') || ql.includes('pengumuman')) {
      return reply(
        `Agenda, Tugas & Pengumuman Terkini`,
        `${announcementBoard.filter(a => a.isPriority).length} pengumuman prioritas, ${exams.length} jadwal ujian, dan ${assignments.length} tugas.`,
        [
          { label: 'Ujian', value: `${exams.length}` },
          { label: 'Tugas', value: `${assignments.length}` },
          { label: 'Kegiatan', value: `${schoolEvents.length}` },
          { label: 'Berita', value: `${news.length}` },
        ],
        [
          ...announcementBoard.filter(a => a.isPriority).slice(0, 2).map(a => `[PRIORITAS] ${a.title}`),
          ...exams.slice(0, 2).map(e => `Ujian ${e.type} ${e.subject} (${e.className}) — ${formatDateID(e.date)}`),
          ...schoolEvents.slice(0, 2).map(e => `Kegiatan: ${e.title} (${formatDateID(e.date)})`),
        ],
        ['papan_pengumuman', 'ujian', 'tugas', 'kegiatan', 'kalender'],
        ['Buatkan ringkasan kondisi sekolah hari ini']
      );
    }

    // 10. General search across students, teachers, news, guests, violations
    const hitStudents = students.filter(s => s.name.toLowerCase().includes(ql) || s.nis.includes(ql));
    const hitTeachers = teachers.filter(t => t.name.toLowerCase().includes(ql) || t.nip.includes(ql));
    const hitNews = news.filter(n => n.title.toLowerCase().includes(ql) || n.content.toLowerCase().includes(ql));
    const hitGuests = guestBookEntries.filter(g => g.visitorName.toLowerCase().includes(ql) || g.institution.toLowerCase().includes(ql));

    const foundBullets: string[] = [];
    const foundMods: ModuleId[] = [];
    hitStudents.slice(0, 4).forEach(s => {
      const avg = analytics.studentAvg.find(a => a.student.id === s.id)?.avg || 0;
      const vCount = violations.filter(v => v.studentId === s.id).length;
      foundBullets.push(`Siswa: ${s.name} (Kelas ${s.class}, NIS ${s.nis}) · Rerata nilai ${avg} · ${vCount} catatan disiplin`);
      if (!foundMods.includes('siswa')) foundMods.push('siswa', 'perkembangan_siswa');
    });
    hitTeachers.slice(0, 3).forEach(t => {
      foundBullets.push(`Guru: ${t.name} — ${t.subject} (NIP ${t.nip})`);
      if (!foundMods.includes('guru')) foundMods.push('guru', 'kartu_guru');
    });
    hitNews.slice(0, 2).forEach(n => {
      foundBullets.push(`Berita: ${n.title} (${formatDateID(n.date)})`);
      if (!foundMods.includes('pengumuman')) foundMods.push('pengumuman');
    });
    hitGuests.slice(0, 2).forEach(g => {
      foundBullets.push(`Tamu: ${g.visitorName} (${g.institution}) — ${formatDateID(g.arrivalDate)}`);
      if (!foundMods.includes('buku_tamu')) foundMods.push('buku_tamu');
    });

    if (foundBullets.length > 0) {
      return reply(
        isEn ? `Found ${foundBullets.length} Matching Records` : `Ditemukan ${foundBullets.length} Data Relevan`,
        `Hasil pencarian cerdas lintas modul untuk "${q}".`,
        [{ label: 'Cocok', value: `${foundBullets.length}`, tone: 'success' }],
        foundBullets,
        foundMods,
        ['Buatkan ringkasan kondisi sekolah hari ini', 'Ada berapa pengajuan yang menunggu persetujuan?']
      );
    }

    return reply(
      isEn ? 'School Data Assistant Ready' : 'Siap Membantu Analisis Data Lokal',
      isEn
        ? `No exact match found for "${q}". Try asking about students, attendance <75%, SPP tuition, pending approvals, remedial needs, schedules, or surveys.`
        : `Belum ditemukan kata kunci spesifik untuk "${q}". Anda bisa menanyakan kondisi sekolah, SPP, antrean persetujuan, nilai/remedial, kehadiran <75%, jadwal kelas, guru, atau survei.`,
      [
        { label: 'Siswa', value: `${students.length}` },
        { label: 'Guru', value: `${teachers.length}` },
        { label: 'Antrean', value: `${analytics.totalPending}`, tone: analytics.totalPending > 0 ? 'warning' : 'success' },
      ],
      [],
      ['executive_dashboard', 'command_center', 'asisten'],
      QUICK_PROMPTS_ID.slice(0, 3)
    );
  };

  const handleSend = (text: string) => {
    const clean = text.trim();
    if (!clean || isThinking) return;
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatEntry = {
      id: `usr_${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: nowTime,
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    setTimeout(() => {
      const reply = buildLocalReply(clean);
      setMessages(prev => [...prev, reply]);
      setIsThinking(false);
      setTimeout(() => inputRef.current?.focus(), 40);
    }, 280);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  const handleCopy = (entry: ChatEntry) => {
    const lines = [
      entry.headline || '',
      entry.text,
      ...(entry.bullets || []).map(b => `- ${b}`),
    ]
      .filter(Boolean)
      .join('\n');
    try {
      navigator.clipboard?.writeText(lines);
      setCopiedId(entry.id);
      showToast(isEn ? 'Answer copied to clipboard.' : 'Jawaban disalin ke clipboard.', 'info');
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      showToast('Gagal menyalin teks.', 'error');
    }
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem(CHAT_STORAGE_KEY);
    showToast(isEn ? 'Conversation cleared.' : 'Riwayat percakapan dibersihkan.', 'info');
  };

  const promptChips = isEn ? QUICK_PROMPTS_EN : QUICK_PROMPTS_ID;

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-600 dark:text-primary-400 mb-1">
            <ShieldCheck size={14} />
            <span>{isEn ? '100% Local School Data Engine' : 'Analisis Lokal — Privasi Terjaga'}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            AI School Assistant
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isEn
              ? 'Ask conversational questions about academics, attendance, SPP tuition, approvals, and surveys using live local data.'
              : 'Asisten percakapan pintar yang menganalisis seluruh data lokal sekolah secara instan tanpa mengirim data keluar.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {allowedModules.includes('executive_dashboard') && (
            <button
              type="button"
              onClick={() => navigate('executive_dashboard')}
              className={btnSecondaryClass}
            >
              <BarChart3 size={15} />
              {isEn ? 'Executive View' : 'Dashboard Eksekutif'}
            </button>
          )}
          {messages.length > 0 && (
            <button type="button" onClick={clearChat} className={btnSecondaryClass}>
              <Trash2 size={14} />
              {isEn ? 'Clear Chat' : 'Hapus Chat'}
            </button>
          )}
        </div>
      </div>

      {/* Main Conversational Panel */}
      <div className={`${cardClass} flex flex-col min-h-[560px] max-h-[72vh] overflow-hidden`}>
        {/* Live Context Bar */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isEn ? 'Connected to local database' : 'Terhubung ke data lokal'}:
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {students.length} siswa · {teachers.length} guru · {grades.length} nilai · {sppPayments.length} SPP
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {activeAcademicYear.year} ({activeAcademicYear.semester})
          </span>
        </div>

        {/* Conversation Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.length === 0 && (
            <div className="py-8 max-w-2xl mx-auto text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-accent-gradient text-white flex items-center justify-center mx-auto shadow-md">
                <Bot size={28} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {isEn
                    ? `Hello ${currentUser?.name || ''}, what would you like to analyze?`
                    : `Halo ${currentUser?.name || ''}, apa yang ingin Anda tanyakan hari ini?`}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {isEn
                    ? 'Pick a quick insight below or type any question about classes, students, grades, SPP, or approvals.'
                    : 'Pilih salah satu pertanyaan cepat di bawah atau ketik pertanyaan bebas mengenai data sekolah.'}
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-2 text-left">
                {promptChips.map(prompt => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-600 bg-white dark:bg-slate-900 hover:bg-primary-50/40 dark:hover:bg-primary-950/20 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span className="line-clamp-1">{prompt}</span>
                    <Sparkles size={13} className="text-primary-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map(msg =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end items-start gap-2.5">
                <div className="max-w-[82%] sm:max-w-[70%] bg-primary-500 text-white px-4 py-3 rounded-2xl rounded-tr-sm shadow-xs">
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  <p className="text-[10px] text-white/70 font-mono text-right mt-1">{msg.timestamp}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <User size={15} />
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-accent-gradient text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Bot size={16} />
                </div>
                <div className="max-w-[88%] sm:max-w-[80%] bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl rounded-tl-sm p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      {msg.headline && (
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {msg.headline}
                        </h3>
                      )}
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                        {msg.text}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(msg)}
                      title={isEn ? 'Copy answer' : 'Salin jawaban'}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer shrink-0"
                    >
                      {copiedId === msg.id ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                  </div>

                  {msg.metrics && msg.metrics.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {msg.metrics.map(m => {
                        const toneClass =
                          m.tone === 'success'
                            ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/70 dark:border-emerald-900/50'
                            : m.tone === 'warning'
                            ? 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-200/70 dark:border-amber-900/50'
                            : m.tone === 'danger'
                            ? 'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border-red-200/70 dark:border-red-900/50'
                            : 'text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700';
                        return (
                          <div key={m.label} className={`px-3 py-2 rounded-xl border ${toneClass}`}>
                            <p className="text-[10px] opacity-80 font-medium">{m.label}</p>
                            <p className="text-sm font-bold font-mono tabular-nums mt-0.5">{m.value}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {msg.bullets && msg.bullets.length > 0 && (
                    <ul className="space-y-1.5 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/70 rounded-xl p-3">
                      {msg.bullets.map((b, i) => (
                        <li key={i} className="text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {msg.recommendedModules && msg.recommendedModules.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {msg.recommendedModules.map(modId => {
                        const nav = NAV_ITEMS.find(n => n.id === modId);
                        if (!nav) return null;
                        const Icon = nav.icon;
                        return (
                          <button
                            key={modId}
                            type="button"
                            onClick={() => navigate(modId)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-500/25 transition-colors cursor-pointer"
                          >
                            <Icon size={12} />
                            {getNavLabel(nav.id, nav.label, language)}
                            <ArrowRight size={11} />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {msg.followUps && msg.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                      {msg.followUps.map(fu => (
                        <button
                          key={fu}
                          type="button"
                          onClick={() => handleSend(fu)}
                          className="text-[11px] px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors cursor-pointer"
                        >
                          {fu}
                        </button>
                      ))}
                    </div>
                  )}

                  <p className="text-[10px] font-mono text-slate-400">{msg.timestamp}</p>
                </div>
              </div>
            )
          )}

          {isThinking && (
            <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
              <div className="w-8 h-8 rounded-xl bg-accent-gradient text-white flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {isEn ? 'Analyzing local school records...' : 'Menganalisis data lokal sekolah...'}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2.5"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={
              isEn
                ? 'Ask about students, attendance, SPP, approvals, grades...'
                : 'Tanyakan tentang siswa, kehadiran, SPP, antrean persetujuan, atau nilai...'
            }
            className={`${inputClass} flex-1 py-2.5`}
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            className={`${btnPrimaryClass} py-2.5 px-5`}
          >
            <Send size={15} />
            <span className="hidden sm:inline">{isEn ? 'Send' : 'Kirim'}</span>
          </button>
        </form>
      </div>
    </ModuleWrapper>
  );
}
