import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Activity,
  Printer,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { btnSecondaryClass, cardClass, inputClass } from '../components/UI';
import { useApp } from '../context/AppContext';
import { formatDateID, todayISO } from '../utils/helpers';

export default function MonitorAbsensi() {
  const { students, schoolClasses, attendances, theme } = useApp();
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly'>('weekly');

  const filteredStudents = useMemo(
    () => (selectedClass === 'ALL' ? students : students.filter(s => s.class === selectedClass)),
    [students, selectedClass]
  );

  // Daily latest summary
  const dailySummary = useMemo(() => {
    const iso = todayISO();
    const record = attendances.find(a => a.date === iso) || attendances[attendances.length - 1];
    let hadir = 0;
    let izin = 0;
    let sakit = 0;
    let alpa = 0;
    if (record) {
      filteredStudents.forEach(s => {
        const st = record.records[s.id];
        if (st === 'Hadir') hadir++;
        else if (st === 'Izin') izin++;
        else if (st === 'Sakit') sakit++;
        else if (st === 'Alpa') alpa++;
      });
    }
    const total = hadir + izin + sakit + alpa;
    return {
      date: record?.date || iso,
      hadir,
      izin,
      sakit,
      alpa,
      total,
      pct: total > 0 ? Math.round((hadir / total) * 100) : 100,
    };
  }, [attendances, filteredStudents]);

  // Per-student attendance rate
  const studentRates = useMemo(() => {
    return filteredStudents.map(student => {
      let hadir = 0;
      let izin = 0;
      let sakit = 0;
      let alpa = 0;
      attendances.forEach(day => {
        const st = day.records[student.id];
        if (st === 'Hadir') hadir++;
        else if (st === 'Izin') izin++;
        else if (st === 'Sakit') sakit++;
        else if (st === 'Alpa') alpa++;
      });
      const total = hadir + izin + sakit + alpa;
      const pct = total > 0 ? Math.round((hadir / total) * 100) : 100;
      const absentCount = izin + sakit + alpa;
      return { student, hadir, izin, sakit, alpa, total, pct, absentCount };
    }).sort((a, b) => a.pct - b.pct);
  }, [filteredStudents, attendances]);

  const warningStudents = useMemo(
    () => studentRates.filter(r => r.pct < 75),
    [studentRates]
  );

  const frequentAbsent = useMemo(
    () => [...studentRates].filter(r => r.absentCount > 0).sort((a, b) => b.absentCount - a.absentCount).slice(0, 8),
    [studentRates]
  );

  // Build weekly (last 7 records) or monthly (aggregated by week) chart bars
  const chartData = useMemo(() => {
    const slice = chartMode === 'weekly' ? attendances.slice(-7) : attendances;
    return slice.map(day => {
      let hadir = 0;
      let total = 0;
      filteredStudents.forEach(s => {
        const st = day.records[s.id];
        if (st) {
          total++;
          if (st === 'Hadir') hadir++;
        }
      });
      return {
        label: day.date.slice(5),
        pct: total > 0 ? Math.round((hadir / total) * 100) : 0,
      };
    });
  }, [attendances, filteredStudents, chartMode]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || chartData.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 620;
    const h = 230;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const isDark = theme === 'dark';
    const gridColor = isDark ? '#1e293b' : '#e2e8f0';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    const padL = 38;
    const padR = 16;
    const padT = 22;
    const padB = 34;
    const cw = w - padL - padR;
    const ch = h - padT - padB;

    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    [0, 50, 75, 100].forEach(val => {
      const y = padT + ch - (val / 100) * ch;
      ctx.strokeStyle = val === 75 ? '#dc2626' : gridColor;
      ctx.setLineDash(val === 75 ? [4, 4] : []);
      ctx.lineWidth = val === 75 ? 1.2 : 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = val === 75 ? '#dc2626' : textColor;
      ctx.fillText(`${val}%`, padL - 6, y);
    });

    const slot = cw / chartData.length;
    const barW = Math.min(34, slot * 0.6);

    chartData.forEach((d, idx) => {
      const x = padL + idx * slot + (slot - barW) / 2;
      const barH = (d.pct / 100) * ch;
      const y = padT + ch - barH;
      ctx.fillStyle = d.pct < 75 ? '#dc2626' : d.pct < 90 ? '#d97706' : '#059669';
      ctx.beginPath();
      const r = 4;
      ctx.moveTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, padT + ch);
      ctx.lineTo(x, padT + ch);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = textColor;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${d.pct}%`, x + barW / 2, y - 4);
      ctx.textBaseline = 'top';
      ctx.fillText(d.label, x + barW / 2, padT + ch + 8);
    });
  }, [chartData, theme]);

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Monitoring Kehadiran Cerdas
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Ringkasan kehadiran harian, tren mingguan/bulanan, deteksi siswa sering tidak hadir, dan peringatan otomatis bila kehadiran di bawah 75%.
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

      {/* Automatic Warning Banner (< 75%) */}
      {warningStudents.length > 0 && (
        <div className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs text-red-800 dark:text-red-200 leading-relaxed">
            <strong className="block text-sm mb-0.5">
              Peringatan Otomatis: {warningStudents.length} Siswa dengan Kehadiran Di Bawah 75%
            </strong>
            Siswa terdeteksi: {warningStudents.map(w => `${w.student.name} (${w.student.class} · ${w.pct}%)`).join(', ')}. Disarankan tindak lanjut bersama wali kelas atau guru BK.
          </div>
        </div>
      )}

      <div className="print-area space-y-6">
        {/* Daily Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Hadir ({formatDateID(dailySummary.date)})</span>
              <CheckCircle2 size={16} className="text-emerald-500" />
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {dailySummary.hadir} <span className="text-sm font-normal text-slate-400">({dailySummary.pct}%)</span>
            </div>
          </div>
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Izin & Sakit</span>
              <Clock size={16} className="text-amber-500" />
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {dailySummary.izin + dailySummary.sakit}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Izin: {dailySummary.izin} · Sakit: {dailySummary.sakit}
            </div>
          </div>
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Alpa Harian</span>
              <AlertTriangle size={16} className="text-red-500" />
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-red-600 dark:text-red-400">
              {dailySummary.alpa}
            </div>
          </div>
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Siswa &lt; 75%</span>
              <Activity size={16} className="text-primary-500" />
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {warningStudents.length}
            </div>
          </div>
        </div>

        {/* Trend Chart */}
        <div className={`${cardClass} p-6`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Grafik Kehadiran {chartMode === 'weekly' ? 'Mingguan (7 Hari Terakhir)' : 'Bulanan / Periode Tercatat'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Garis merah putus-putus menandakan batas minimum peringatan 75%.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800 no-print">
              <button
                type="button"
                onClick={() => setChartMode('weekly')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  chartMode === 'weekly'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                Mingguan
              </button>
              <button
                type="button"
                onClick={() => setChartMode('monthly')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  chartMode === 'monthly'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                Bulanan
              </button>
            </div>
          </div>
          <div className="w-full overflow-x-auto">
            <canvas ref={canvasRef} className="w-full min-w-[460px] h-[230px] block" />
          </div>
        </div>

        {/* Low Attendance & Frequent Absence Table */}
        <div className={`${cardClass} p-6`}>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
            Deteksi Siswa Sering Tidak Hadir & Kehadiran Rendah
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[640px]">
              <thead>
                <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2.5 pr-3">Nama Siswa</th>
                  <th className="py-2.5 px-3 text-center">Kelas</th>
                  <th className="py-2.5 px-3 text-center">Hadir</th>
                  <th className="py-2.5 px-3 text-center">Izin</th>
                  <th className="py-2.5 px-3 text-center">Sakit</th>
                  <th className="py-2.5 px-3 text-center">Alpa</th>
                  <th className="py-2.5 px-3 text-center">Persentase</th>
                  <th className="py-2.5 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {frequentAbsent.map(row => (
                  <tr key={row.student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-100">
                      {row.student.name}
                    </td>
                    <td className="py-2.5 px-3 text-center text-slate-500 dark:text-slate-400">
                      {row.student.class}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {row.hadir}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums text-blue-600 dark:text-blue-400">
                      {row.izin}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums text-amber-600 dark:text-amber-400">
                      {row.sakit}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums text-red-600 dark:text-red-400">
                      {row.alpa}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold tabular-nums">
                      {row.pct}%
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      {row.pct < 75 ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 font-semibold">
                          Peringatan &lt; 75%
                        </span>
                      ) : row.pct < 88 ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-semibold">
                          Perlu Dipantau
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-semibold">
                          Baik
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
