import { useEffect, useMemo, useRef, useState } from 'react';
import {
  TrendingUp,
  Award,
  AlertTriangle,
  Users,
  CheckCircle2,
  Printer,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { btnSecondaryClass, cardClass, inputClass } from '../components/UI';
import { useApp } from '../context/AppContext';
import { calculateFinalGrade, getGradeLetter } from '../utils/helpers';

const ACCENT_HEX: Record<string, string> = {
  blue: '#1a73e8',
  indigo: '#4f46e5',
  emerald: '#059669',
  teal: '#0d9488',
  rose: '#e11d48',
  amber: '#d97706',
};

export default function AnalitikSiswa() {
  const { students, schoolClasses, grades, attendances, theme, appearance } = useApp();
  const [selectedClass, setSelectedClass] = useState<string>('ALL');

  const filteredStudents = useMemo(
    () => (selectedClass === 'ALL' ? students : students.filter(s => s.class === selectedClass)),
    [students, selectedClass]
  );

  // Per-student metrics across semesters
  const studentStats = useMemo(() => {
    return filteredStudents.map(student => {
      const gCurrent = grades.filter(
        g => g.studentId === student.id && (g.semester === 'Ganjil' || !g.semester)
      );
      const gPrev = grades.filter(g => g.studentId === student.id && g.semester === 'Genap');

      const avg = (list: typeof grades) => {
        if (list.length === 0) return 0;
        return Math.round(
          list.reduce((acc, g) => acc + calculateFinalGrade(g.uh, g.uts, g.uas), 0) / list.length
        );
      };

      const avgUh = gCurrent.length
        ? Math.round(gCurrent.reduce((a, g) => a + g.uh, 0) / gCurrent.length)
        : 0;
      const avgUts = gCurrent.length
        ? Math.round(gCurrent.reduce((a, g) => a + g.uts, 0) / gCurrent.length)
        : 0;
      const avgUas = gCurrent.length
        ? Math.round(gCurrent.reduce((a, g) => a + g.uas, 0) / gCurrent.length)
        : 0;

      const currentAvg = avg(gCurrent);
      const prevAvg = avg(gPrev);

      let hadir = 0;
      let totalDays = 0;
      attendances.forEach(day => {
        const st = day.records[student.id];
        if (st) {
          totalDays++;
          if (st === 'Hadir') hadir++;
        }
      });
      const attendancePct = totalDays > 0 ? Math.round((hadir / totalDays) * 100) : 100;

      return {
        student,
        currentAvg,
        prevAvg,
        delta: currentAvg - prevAvg,
        avgUh,
        avgUts,
        avgUas,
        attendancePct,
      };
    });
  }, [filteredStudents, grades, attendances]);

  const topStudents = useMemo(
    () => [...studentStats].sort((a, b) => b.currentAvg - a.currentAvg).slice(0, 6),
    [studentStats]
  );

  const needMentoring = useMemo(
    () =>
      studentStats
        .filter(s => s.currentAvg < 78 || s.attendancePct < 80)
        .sort((a, b) => a.currentAvg - b.currentAvg)
        .slice(0, 6),
    [studentStats]
  );

  const avgSummary = useMemo(() => {
    if (studentStats.length === 0) {
      return { current: 0, prev: 0, uh: 0, uts: 0, uas: 0, attendance: 0 };
    }
    const len = studentStats.length;
    return {
      current: (studentStats.reduce((a, b) => a + b.currentAvg, 0) / len).toFixed(1),
      prev: (studentStats.reduce((a, b) => a + b.prevAvg, 0) / len).toFixed(1),
      uh: Math.round(studentStats.reduce((a, b) => a + b.avgUh, 0) / len),
      uts: Math.round(studentStats.reduce((a, b) => a + b.avgUts, 0) / len),
      uas: Math.round(studentStats.reduce((a, b) => a + b.avgUas, 0) / len),
      attendance: Math.round(studentStats.reduce((a, b) => a + b.attendancePct, 0) / len),
    };
  }, [studentStats]);

  // Draw progression line chart (Prev Semester -> UH -> UTS -> UAS)
  const lineRef = useRef<HTMLCanvasElement>(null);
  const accentHex = ACCENT_HEX[appearance.accentColor] || '#1a73e8';

  useEffect(() => {
    const canvas = lineRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 560;
    const h = 230;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const isDark = theme === 'dark';
    const gridColor = isDark ? '#1e293b' : '#e2e8f0';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const valColor = isDark ? '#f1f5f9' : '#0f172a';

    const points = [
      { label: 'Sem. Genap\n2025/2026', value: Number(avgSummary.prev) || 0 },
      { label: 'Rerata UH\n2026/2027', value: avgSummary.uh },
      { label: 'Rerata UTS\n2026/2027', value: avgSummary.uts },
      { label: 'Rerata UAS\n2026/2027', value: avgSummary.uas },
    ];

    const padL = 40;
    const padR = 28;
    const padT = 26;
    const padB = 46;
    const cw = w - padL - padR;
    const ch = h - padT - padB;

    const minY = 50;
    const maxY = 100;

    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    [50, 65, 75, 85, 100].forEach(val => {
      const y = padT + ch - ((val - minY) / (maxY - minY)) * ch;
      ctx.strokeStyle = val === 75 ? '#d97706' : gridColor;
      ctx.setLineDash(val === 75 ? [4, 4] : []);
      ctx.lineWidth = val === 75 ? 1.2 : 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = val === 75 ? '#d97706' : textColor;
      ctx.fillText(String(val), padL - 8, y);
    });

    const coords = points.map((pt, i) => ({
      x: padL + (cw / (points.length - 1)) * i,
      y: padT + ch - ((Math.max(minY, Math.min(maxY, pt.value)) - minY) / (maxY - minY)) * ch,
      ...pt,
    }));

    // Subtle area fill
    ctx.beginPath();
    ctx.moveTo(coords[0].x, padT + ch);
    coords.forEach(c => ctx.lineTo(c.x, c.y));
    ctx.lineTo(coords[coords.length - 1].x, padT + ch);
    ctx.closePath();
    ctx.fillStyle = `${accentHex}1f`;
    ctx.fill();

    // Line stroke
    ctx.beginPath();
    coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dots & labels
    coords.forEach(c => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = accentHex;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.stroke();

      ctx.fillStyle = valColor;
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(c.value.toFixed(1), c.x, c.y - 10);

      ctx.fillStyle = textColor;
      ctx.font = '10px "Plus Jakarta Sans", sans-serif';
      ctx.textBaseline = 'top';
      c.label.split('\n').forEach((line, li) => {
        ctx.fillText(line, c.x, padT + ch + 10 + li * 13);
      });
    });
  }, [avgSummary, theme, accentHex]);

  const semesterDiff = Number(avgSummary.current) - Number(avgSummary.prev);

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Analitik Performa Siswa
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pantau perkembangan nilai antarsemester, identifikasi siswa berprestasi tertinggi, dan deteksi siswa yang memerlukan pendampingan belajar.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <select
            aria-label="Filter kelas"
            value={selectedClass}
            onChange={e => setSelectedClass(e.target.value)}
            className={`${inputClass} w-auto min-w-[130px]`}
          >
            <option value="ALL">Semua Kelas</option>
            {schoolClasses.map(c => (
              <option key={c.id} value={c.name}>
                Kelas {c.name}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => window.print()} className={btnSecondaryClass}>
            <Printer size={15} /> Cetak
          </button>
        </div>
      </div>

      <div className="print-area space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Rerata Nilai Ganjil</span>
              <TrendingUp size={16} className="text-primary-500" />
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {avgSummary.current}
            </div>
            <div className={`text-[11px] mt-1 font-medium ${semesterDiff >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              {semesterDiff >= 0 ? '+' : ''}{semesterDiff.toFixed(1)} dibanding semester lalu
            </div>
          </div>

          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Rerata Semester Lalu</span>
              <Users size={16} className="text-indigo-500" />
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {avgSummary.prev}
            </div>
            <div className="text-[11px] mt-1 text-slate-500 dark:text-slate-400">
              Semester Genap 2025/2026
            </div>
          </div>

          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Rerata Kehadiran</span>
              <CheckCircle2 size={16} className="text-emerald-500" />
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {avgSummary.attendance}%
            </div>
            <div className="text-[11px] mt-1 text-slate-500 dark:text-slate-400">
              Dari {filteredStudents.length} siswa dianalisis
            </div>
          </div>

          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Perlu Pendampingan</span>
              <AlertTriangle size={16} className="text-amber-500" />
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {needMentoring.length}
            </div>
            <div className="text-[11px] mt-1 text-slate-500 dark:text-slate-400">
              Nilai &lt; 78 atau hadir &lt; 80%
            </div>
          </div>
        </div>

        {/* Chart + Semester Comparison */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className={`${cardClass} lg:col-span-8 p-6`}>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Grafik Perkembangan Nilai dari Waktu ke Waktu
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
              Perbandingan rata-rata Semester Genap 2025/2026 hingga UH, UTS, dan UAS Semester Ganjil 2026/2027 (garis putus-putus = KKM 75).
            </p>
            <div className="w-full overflow-x-auto">
              <canvas ref={lineRef} className="w-full min-w-[420px] h-[230px] block" />
            </div>
          </div>

          <div className={`${cardClass} lg:col-span-4 p-6 flex flex-col justify-between`}>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Perbandingan Antarsemester
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
                Progres capaian akademik keseluruhan.
              </p>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Genap 2025/2026</span>
                    <span className="font-mono font-bold tabular-nums">{avgSummary.prev}</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-400 dark:bg-slate-500"
                      style={{ width: `${Math.min(100, Number(avgSummary.prev))}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Ganjil 2026/2027</span>
                    <span className="font-mono font-bold tabular-nums text-primary-600 dark:text-primary-400">
                      {avgSummary.current}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary-500"
                      style={{ width: `${Math.min(100, Number(avgSummary.current))}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {semesterDiff >= 0
                ? `Rata-rata akademik meningkat +${semesterDiff.toFixed(1)} poin dibanding semester sebelumnya.`
                : `Rata-rata akademik turun ${semesterDiff.toFixed(1)} poin. Pertimbangkan evaluasi remedial terfokus.`}
            </div>
          </div>
        </div>

        {/* Top Students vs Need Mentoring */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className={`${cardClass} p-6`}>
            <div className="flex items-center gap-2 mb-4">
              <Award size={18} className="text-amber-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Siswa dengan Nilai Tertinggi
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2 px-2">Siswa</th>
                    <th className="py-2 px-2 text-center">Kelas</th>
                    <th className="py-2 px-2 text-center">Hadir</th>
                    <th className="py-2 pl-2 text-right">Rerata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {topStudents.map((row, idx) => (
                    <tr key={row.student.id}>
                      <td className="py-2.5 pr-2 font-mono font-bold text-amber-600 dark:text-amber-400">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-slate-800 dark:text-slate-100">
                        {row.student.name}
                      </td>
                      <td className="py-2.5 px-2 text-center text-slate-500 dark:text-slate-400">
                        {row.student.class}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {row.attendancePct}%
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {row.currentAvg} ({getGradeLetter(row.currentAvg)})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`${cardClass} p-6`}>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={18} className="text-red-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Siswa yang Membutuhkan Pendampingan
              </h3>
            </div>
            {needMentoring.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                Seluruh siswa pada filter ini berada di atas ambang batas pendampingan.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2 pr-2">Siswa</th>
                      <th className="py-2 px-2 text-center">Kelas</th>
                      <th className="py-2 px-2 text-center">Hadir</th>
                      <th className="py-2 pl-2 text-right">Rerata</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {needMentoring.map(row => (
                      <tr key={row.student.id}>
                        <td className="py-2.5 pr-2 font-semibold text-slate-800 dark:text-slate-100">
                          {row.student.name}
                        </td>
                        <td className="py-2.5 px-2 text-center text-slate-500 dark:text-slate-400">
                          {row.student.class}
                        </td>
                        <td className={`py-2.5 px-2 text-center font-mono tabular-nums font-semibold ${row.attendancePct < 75 ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                          {row.attendancePct}%
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                          {row.currentAvg}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
