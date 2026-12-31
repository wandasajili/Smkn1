import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Send,
  ArrowRight,
  Trash2,
  BookOpen,
  Users,
  Calendar,
  TrendingUp,
  Megaphone,
  Search,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { btnPrimaryClass, btnSecondaryClass, cardClass, inputClass } from '../components/UI';
import { useApp } from '../context/AppContext';
import { NAV_ITEMS } from '../config/navigation';
import { calculateFinalGrade, formatDateID, TIME_SLOTS } from '../utils/helpers';
import { ModuleId } from '../types';

interface AssistantReply {
  id: string;
  query: string;
  headline: string;
  summary: string;
  bullets: string[];
  recommendedModules: ModuleId[];
  timestamp: string;
}

const SAMPLE_QUESTIONS = [
  'Berapa jumlah siswa kelas 7A?',
  'Siapa saja guru Matematika?',
  'Jadwal kelas 7A hari Senin',
  'Siapa siswa dengan nilai tertinggi?',
  'Berita dan pengumuman terbaru',
  'Buku apa yang sedang dipinjam?',
  'Berapa jumlah inventaris sekolah?',
  'Siapa tamu terbaru hari ini?',
];

export default function AsistenPencarian() {
  const {
    students,
    teachers,
    schoolClasses,
    schedules,
    grades,
    news,
    announcementBoard,
    books,
    loans,
    attendances,
    inventoryItems,
    guestBookEntries,
    schoolEvents,
    allowedModules,
    navigate,
  } = useApp();

  const [input, setInput] = useState('');
  const [history, setHistory] = useState<AssistantReply[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const studentAvgMap = useMemo(() => {
    const map: Record<string, number> = {};
    students.forEach(s => {
      const gs = grades.filter(g => g.studentId === s.id);
      if (gs.length === 0) {
        map[s.id] = 0;
      } else {
        const sum = gs.reduce((acc, g) => acc + calculateFinalGrade(g.uh, g.uts, g.uas), 0);
        map[s.id] = Math.round(sum / gs.length);
      }
    });
    return map;
  }, [students, grades]);

  const answerQuery = (raw: string): AssistantReply => {
    const q = raw.trim();
    const ql = q.toLowerCase();
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const makeReply = (
      headline: string,
      summary: string,
      bullets: string[],
      recommendedModules: ModuleId[]
    ): AssistantReply => ({
      id: `ans_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      query: q,
      headline,
      summary,
      bullets,
      recommendedModules: recommendedModules.filter(m => allowedModules.includes(m)),
      timestamp: nowTime,
    });

    // 1. Check class count / student list query e.g. "siswa kelas 7A"
    const classMatch = ql.match(/\b([789][ab])\b/i);
    if (classMatch && ql.includes('jadwal')) {
      const cls = classMatch[1].toUpperCase();
      const dayList = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
      const dayFound = dayList.find(d => ql.includes(d));
      const dayLabel = dayFound ? dayFound.charAt(0).toUpperCase() + dayFound.slice(1) : 'Senin';
      const slots = schedules
        .filter(s => s.className.toUpperCase() === cls && s.day.toLowerCase() === dayLabel.toLowerCase())
        .sort((a, b) => a.hour - b.hour);
      if (slots.length > 0) {
        return makeReply(
          `Jadwal Kelas ${cls} — Hari ${dayLabel}`,
          `Ditemukan ${slots.length} jam pelajaran pada hari ${dayLabel} untuk kelas ${cls}.`,
          slots.map(s => {
            const teacher = teachers.find(t => t.id === s.teacherId);
            return `Jam ${s.hour} (${TIME_SLOTS[s.hour - 1] || '-'}) · ${s.subject} — ${teacher?.name || '-'}`;
          }),
          ['jadwal', 'kelas']
        );
      }
    }

    if (classMatch && (ql.includes('siswa') || ql.includes('jumlah') || ql.includes('berapa') || ql.includes('murid') || ql.includes('daftar'))) {
      const cls = classMatch[1].toUpperCase();
      const inClass = students.filter(s => s.class.toUpperCase() === cls);
      const male = inClass.filter(s => s.gender === 'L').length;
      const female = inClass.filter(s => s.gender === 'P').length;
      const clsInfo = schoolClasses.find(c => c.name.toUpperCase() === cls);
      const homeroom = teachers.find(t => t.id === clsInfo?.homeroomTeacherId);
      return makeReply(
        `Jumlah Siswa Kelas ${cls}: ${inClass.length} Siswa`,
        `Terdiri dari ${male} laki-laki dan ${female} perempuan${homeroom ? ` · Wali Kelas: ${homeroom.name}` : ''}.`,
        inClass.slice(0, 8).map(s => `${s.name} (NIS ${s.nis})`),
        ['siswa', 'kelas', 'absensi', 'monitor_absensi']
      );
    }

    // 2. Teacher queries
    if (ql.includes('guru') || ql.includes('pengajar') || ql.includes('wali kelas')) {
      const matchedTeachers = teachers.filter(
        t =>
          ql.includes(t.subject.toLowerCase()) ||
          t.name.toLowerCase().split(' ').some(w => w.length > 3 && ql.includes(w))
      );
      const list = matchedTeachers.length > 0 ? matchedTeachers : teachers;
      return makeReply(
        matchedTeachers.length > 0
          ? `Ditemukan ${matchedTeachers.length} Guru Sesuai Pencarian`
          : `Total Tenaga Pengajar: ${teachers.length} Guru`,
        matchedTeachers.length > 0
          ? 'Berikut data guru yang cocok dari penyimpanan lokal sekolah.'
          : 'Daftar guru aktif SMP Negeri 1 beserta mata pelajaran yang diampu.',
        list.slice(0, 8).map(t => `${t.name} — ${t.subject}${t.homeroomClass ? ` (Wali Kelas ${t.homeroomClass})` : ''}`),
        ['guru', 'kartu_guru', 'jadwal']
      );
    }

    // 3. Grades / top student / remedial
    if (ql.includes('nilai') || ql.includes('rapor') || ql.includes('tertinggi') || ql.includes('peringkat') || ql.includes('juara') || ql.includes('remedial')) {
      const ranked = [...students]
        .map(s => ({ student: s, avg: studentAvgMap[s.id] || 0 }))
        .sort((a, b) => (ql.includes('remedial') || ql.includes('rendah') ? a.avg - b.avg : b.avg - a.avg))
        .slice(0, 5);
      const isLow = ql.includes('remedial') || ql.includes('rendah');
      return makeReply(
        isLow ? 'Siswa yang Membutuhkan Pendampingan Nilai' : '5 Siswa dengan Rerata Nilai Tertinggi',
        'Dihitung langsung dari seluruh nilai UH, UTS, dan UAS yang tersimpan di peramban.',
        ranked.map((r, i) => `#${i + 1} ${r.student.name} (${r.student.class}) — Rerata ${r.avg}`),
        ['analitik_siswa', 'nilai', 'sertifikat']
      );
    }

    // 4. Attendance queries
    if (ql.includes('absen') || ql.includes('hadir') || ql.includes('alpa') || ql.includes('sakit') || ql.includes('izin')) {
      const latest = attendances[attendances.length - 1];
      let hadir = 0;
      let izin = 0;
      let sakit = 0;
      let alpa = 0;
      if (latest) {
        Object.values(latest.records).forEach(st => {
          if (st === 'Hadir') hadir++;
          else if (st === 'Izin') izin++;
          else if (st === 'Sakit') sakit++;
          else if (st === 'Alpa') alpa++;
        });
      }
      const total = hadir + izin + sakit + alpa;
      const pct = total > 0 ? Math.round((hadir / total) * 100) : 100;
      return makeReply(
        `Ringkasan Kehadiran Terbaru: ${pct}% Hadir`,
        latest ? `Berdasarkan rekap tanggal ${formatDateID(latest.date)}.` : 'Belum ada data absensi.',
        [
          `Hadir: ${hadir} siswa`,
          `Izin: ${izin} siswa`,
          `Sakit: ${sakit} siswa`,
          `Alpa: ${alpa} siswa`,
        ],
        ['monitor_absensi', 'absensi', 'analitik_siswa']
      );
    }

    // 5. News / announcements
    if (ql.includes('berita') || ql.includes('pengumuman') || ql.includes('info') || ql.includes('papan')) {
      const priority = announcementBoard.filter(a => a.isPriority);
      const combined = [
        ...priority.map(a => `[PRIORITAS] ${a.title} (${formatDateID(a.publishedAt)})`),
        ...news.slice(0, 4).map(n => `${n.title} — ${n.category} (${formatDateID(n.date)})`),
      ];
      return makeReply(
        `${priority.length} Pengumuman Prioritas & ${news.length} Berita`,
        'Menampilkan informasi penting terbaru dari papan pengumuman dan berita sekolah.',
        combined.slice(0, 6),
        ['papan_pengumuman', 'pengumuman']
      );
    }

    // 6. Books / library
    if (ql.includes('buku') || ql.includes('perpus') || ql.includes('pinjam')) {
      const activeLoans = loans.filter(l => l.status === 'Dipinjam');
      return makeReply(
        `Perpustakaan: ${books.length} Judul Buku · ${activeLoans.length} Sedang Dipinjam`,
        'Ringkasan koleksi buku dan peminjaman aktif saat ini.',
        activeLoans.slice(0, 6).map(l => {
          const bk = books.find(b => b.id === l.bookId);
          const st = students.find(s => s.id === l.studentId);
          return `"${bk?.title || 'Buku'}" dipinjam oleh ${st?.name || 'Siswa'} (tenggat ${formatDateID(l.dueDate)})`;
        }),
        ['perpus']
      );
    }

    // 7. Inventory
    if (ql.includes('inventaris') || ql.includes('barang') || ql.includes('proyektor') || ql.includes('komputer') || ql.includes('meja') || ql.includes('kursi')) {
      const totalUnit = inventoryItems.reduce((acc, i) => acc + i.quantity, 0);
      const needFix = inventoryItems.filter(i => i.status !== 'Baik');
      return makeReply(
        `Inventaris Sekolah: ${inventoryItems.length} Jenis (${totalUnit} Unit)`,
        `${needFix.length} item berstatus Rusak atau Dalam Perbaikan.`,
        inventoryItems.slice(0, 6).map(i => `${i.code} · ${i.name} (${i.quantity} unit) — ${i.status}`),
        ['inventaris', 'fasilitas']
      );
    }

    // 8. Guest book
    if (ql.includes('tamu') || ql.includes('pengunjung') || ql.includes('kunjungan')) {
      return makeReply(
        `Buku Tamu Digital: ${guestBookEntries.length} Kunjungan Tercatat`,
        'Menampilkan riwayat pengunjung terbaru sekolah.',
        guestBookEntries.slice(0, 5).map(g => `${g.visitorName} (${g.institution}) menemui ${g.hostName} · ${formatDateID(g.arrivalDate)} ${g.arrivalTime}`),
        ['buku_tamu']
      );
    }

    // 9. Events
    if (ql.includes('kegiatan') || ql.includes('acara') || ql.includes('agenda') || ql.includes('kalender')) {
      return makeReply(
        `Agenda Kegiatan Sekolah: ${schoolEvents.length} Kegiatan`,
        'Kegiatan terbaru yang terhubung dengan Kalender Akademik.',
        schoolEvents.slice(0, 5).map(e => `${e.title} · ${formatDateID(e.date)} (${e.status})`),
        ['kegiatan', 'kalender']
      );
    }

    // 10. General keyword search across students, teachers, news, books
    const kw = ql;
    const hitStudents = students.filter(s => s.name.toLowerCase().includes(kw) || s.nis.includes(kw));
    const hitTeachers = teachers.filter(t => t.name.toLowerCase().includes(kw) || t.nip.includes(kw) || t.subject.toLowerCase().includes(kw));
    const hitNews = news.filter(n => n.title.toLowerCase().includes(kw) || n.content.toLowerCase().includes(kw));
    const hitBooks = books.filter(b => b.title.toLowerCase().includes(kw) || b.author.toLowerCase().includes(kw));

    const bullets: string[] = [];
    const recs: ModuleId[] = [];
    if (hitStudents.length) {
      hitStudents.slice(0, 4).forEach(s => bullets.push(`Siswa: ${s.name} — Kelas ${s.class} (NIS ${s.nis})`));
      recs.push('siswa', 'kartu_siswa');
    }
    if (hitTeachers.length) {
      hitTeachers.slice(0, 4).forEach(t => bullets.push(`Guru: ${t.name} — ${t.subject}`));
      recs.push('guru', 'kartu_guru');
    }
    if (hitNews.length) {
      hitNews.slice(0, 3).forEach(n => bullets.push(`Berita: ${n.title}`));
      recs.push('pengumuman');
    }
    if (hitBooks.length) {
      hitBooks.slice(0, 3).forEach(b => bullets.push(`Buku: ${b.title} (${b.author})`));
      recs.push('perpus');
    }

    if (bullets.length > 0) {
      return makeReply(
        `Ditemukan ${bullets.length} Hasil Relevan untuk "${q}"`,
        'Pencarian menyeluruh pada data siswa, guru, berita, dan buku di penyimpanan lokal.',
        bullets,
        Array.from(new Set(recs))
      );
    }

    // Fallback overview
    return makeReply(
      'Ringkasan Data Sekolah Saat Ini',
      `Belum ditemukan kecocokan spesifik untuk "${q}". Berikut ringkasan cepat atau coba contoh pertanyaan di bawah.`,
      [
        `Total Siswa Aktif: ${students.length} siswa dalam ${schoolClasses.length} kelas`,
        `Total Guru & Tendik: ${teachers.length} guru`,
        `Koleksi Perpustakaan: ${books.length} judul buku`,
        `Berita & Pengumuman: ${news.length} berita, ${announcementBoard.length} pengumuman papan`,
      ],
      ['dashboard', 'siswa', 'guru', 'jadwal', 'analitik_siswa']
    );
  };

  const submitQuery = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = answerQuery(clean);
    setHistory(prev => [reply, ...prev]);
    setInput('');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleForm = (e: FormEvent) => {
    e.preventDefault();
    submitQuery(input);
  };

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Asisten Pencarian Pintar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Ajukan pertanyaan seputar siswa, guru, jadwal, nilai, berita, inventaris, atau buku tamu. Seluruh jawaban dicari langsung dari data lokal tanpa API AI eksternal.
          </p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setHistory([])}
            className={`${btnSecondaryClass} self-start sm:self-auto`}
          >
            <Trash2 size={14} /> Bersihkan Riwayat
          </button>
        )}
      </div>

      {/* Search Prompt Card */}
      <div className={`${cardClass} p-6`}>
        <form onSubmit={handleForm} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Sparkles size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-500 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder='Contoh: "Berapa jumlah siswa kelas 7A?" atau "Jadwal kelas 8A hari Selasa"'
              className={`${inputClass} pl-10 py-3 text-sm`}
            />
          </div>
          <button type="submit" disabled={!input.trim()} className={`${btnPrimaryClass} px-6 py-3`}>
            <Send size={15} /> Cari Jawaban
          </button>
        </form>

        <div className="mt-4">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
            Pertanyaan populer (klik untuk langsung mencoba):
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_QUESTIONS.map(sq => (
              <button
                key={sq}
                type="button"
                onClick={() => submitQuery(sq)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-500/15 hover:text-primary-600 dark:hover:text-primary-400 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                {sq}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Category Browse */}
      {history.length === 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: 'Data Siswa', icon: Users, prompt: 'Berapa jumlah siswa kelas 7A?' },
            { label: 'Data Guru', icon: Search, prompt: 'Siapa saja guru Matematika?' },
            { label: 'Jadwal', icon: Calendar, prompt: 'Jadwal kelas 7A hari Senin' },
            { label: 'Nilai Tertinggi', icon: TrendingUp, prompt: 'Siapa siswa dengan nilai tertinggi?' },
            { label: 'Pengumuman', icon: Megaphone, prompt: 'Berita dan pengumuman terbaru' },
          ].map(card => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => submitQuery(card.prompt)}
                className={`${cardClass} interactive-card p-4 text-left cursor-pointer hover:border-primary-200 dark:hover:border-primary-700`}
              >
                <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center mb-2.5">
                  <Icon size={16} />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{card.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                  {card.prompt}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Results Feed */}
      <div className="space-y-4">
        {history.map(item => (
          <div key={item.id} className={`${cardClass} p-6`}>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <BookOpen size={14} className="text-primary-500" />
                <span>Pertanyaan: &ldquo;{item.query}&rdquo;</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                {item.timestamp}
              </span>
            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {item.headline}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {item.summary}
            </p>

            {item.bullets.length > 0 && (
              <ul className="mt-3 space-y-1.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl p-4">
                {item.bullets.map((b, i) => (
                  <li key={i} className="text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {item.recommendedModules.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                  Menu terkait:
                </span>
                {item.recommendedModules.map(modId => {
                  const nav = NAV_ITEMS.find(n => n.id === modId);
                  if (!nav) return null;
                  const Icon = nav.icon;
                  return (
                    <button
                      key={modId}
                      type="button"
                      onClick={() => navigate(modId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-500/25 transition-colors cursor-pointer"
                    >
                      <Icon size={13} />
                      {nav.label}
                      <ArrowRight size={12} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </ModuleWrapper>
  );
}
