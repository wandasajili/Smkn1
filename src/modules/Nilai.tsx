import { useState, useRef, useEffect, useMemo, FormEvent } from 'react';
import { BarChart3, Save, Printer } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { ClassName, Subject } from '../types';
import { calculateFinalGrade, getGradeLetter } from '../utils/helpers';
import { btnPrimaryClass, btnSecondaryClass, cardClass, inputClass, labelClass } from '../components/UI';

export default function NilaiRapor() {
  const {
    currentUser,
    students,
    schoolClasses,
    subjectItems,
    academicYears,
    activeAcademicYear,
    grades,
    saveGrade,
    theme,
  } = useApp();
  const { showToast } = useToast();

  const isRestrictedView = currentUser?.role === 'siswa' || currentUser?.role === 'ortu';
  const linkedStudent = isRestrictedView
    ? students.find(s => s.id === currentUser?.linkedStudentId) || students[0]
    : undefined;

  const [selectedClass, setSelectedClass] = useState<ClassName>(
    linkedStudent?.class || schoolClasses[0]?.name || '7A'
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string>(linkedStudent?.id || students[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'input' | 'rapor'>(isRestrictedView ? 'rapor' : 'input');

  // Academic year & semester filter (Feature 34)
  const [filterYear, setFilterYear] = useState<string>(activeAcademicYear.year);
  const [filterSemester, setFilterSemester] = useState<'Ganjil' | 'Genap'>(activeAcademicYear.semester);

  const uniqueYears = useMemo(
    () => Array.from(new Set(academicYears.map(y => y.year))),
    [academicYears]
  );

  const classStudents = useMemo(
    () => students.filter(s => s.class === selectedClass).sort((a, b) => a.name.localeCompare(b.name)),
    [students, selectedClass]
  );

  useEffect(() => {
    if (isRestrictedView && linkedStudent) {
      setSelectedClass(linkedStudent.class);
      setSelectedStudentId(linkedStudent.id);
      setActiveTab('rapor');
      return;
    }
    if (classStudents.length > 0 && !classStudents.find(s => s.id === selectedStudentId)) {
      setSelectedStudentId(classStudents[0].id);
    }
  }, [classStudents, selectedStudentId, isRestrictedView, linkedStudent]);

  const studentInfo = students.find(s => s.id === selectedStudentId);

  const [inputSubject, setInputSubject] = useState<Subject>(subjectItems[0]?.name || 'Matematika');
  const [uh, setUh] = useState(0);
  const [uts, setUts] = useState(0);
  const [uas, setUas] = useState(0);

  const matchesPeriod = (ay?: string, sem?: 'Ganjil' | 'Genap') => {
    const recAy = ay || activeAcademicYear.year;
    const recSem = sem || activeAcademicYear.semester;
    return recAy === filterYear && recSem === filterSemester;
  };

  useEffect(() => {
    const existing = grades.find(
      g =>
        g.studentId === selectedStudentId &&
        g.subject === inputSubject &&
        matchesPeriod(g.academicYear, g.semester)
    );
    if (existing) {
      setUh(existing.uh);
      setUts(existing.uts);
      setUas(existing.uas);
    } else {
      setUh(0);
      setUts(0);
      setUas(0);
    }
  }, [selectedStudentId, inputSubject, grades, filterYear, filterSemester]);

  const handleSaveGrade = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    saveGrade({
      studentId: selectedStudentId,
      subject: inputSubject,
      uh,
      uts,
      uas,
      academicYear: filterYear,
      semester: filterSemester,
    });
    showToast(`Nilai ${inputSubject} (${filterYear} ${filterSemester}) berhasil disimpan.`);
  };

  const raporData = useMemo(
    () =>
      subjectItems.map(item => {
        const g = grades.find(
          r =>
            r.studentId === selectedStudentId &&
            r.subject === item.name &&
            matchesPeriod(r.academicYear, r.semester)
        );
        if (!g) return { subject: item.name, kkm: item.kkm, uh: 0, uts: 0, uas: 0, final: 0 };
        return {
          subject: item.name,
          kkm: item.kkm,
          uh: g.uh,
          uts: g.uts,
          uas: g.uas,
          final: calculateFinalGrade(g.uh, g.uts, g.uas),
        };
      }),
    [selectedStudentId, grades, subjectItems, filterYear, filterSemester]
  );

  const avgRapor = useMemo(() => {
    const filled = raporData.filter(r => r.final > 0);
    if (filled.length === 0) return 0;
    return (filled.reduce((a, b) => a + b.final, 0) / filled.length).toFixed(1);
  }, [raporData]);

  // Responsive Canvas Chart
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (activeTab !== 'rapor' || !canvasRef.current || raporData.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 440;
    const height = 270;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const isDark = theme === 'dark';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const valColor = isDark ? '#f1f5f9' : '#0f172a';
    const gridColor = isDark ? '#1e293b' : '#e2e8f0';

    const padL = 32, padR = 12, padT = 22, padB = 46;
    const cw = width - padL - padR;
    const ch = height - padT - padB;

    [0, 50, 75, 100].forEach(val => {
      const y = padT + ch - (val / 100) * ch;
      ctx.strokeStyle = val === 75 ? '#d97706' : gridColor;
      ctx.setLineDash(val === 75 ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(width - padR, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = val === 75 ? '#d97706' : textColor;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(val), padL - 6, y);
    });

    const slot = cw / raporData.length;
    const bw = Math.min(28, slot * 0.58);
    raporData.forEach((d, i) => {
      const x = padL + i * slot + (slot - bw) / 2;
      const bh = (d.final / 100) * ch;
      const y = padT + ch - bh;
      ctx.fillStyle = d.final >= d.kkm ? '#16a34a' : '#dc2626';
      ctx.fillRect(x, y, bw, bh);

      ctx.fillStyle = valColor;
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(String(d.final), x + bw / 2, y - 4);

      ctx.fillStyle = textColor;
      ctx.font = '10px "Plus Jakarta Sans", sans-serif';
      ctx.textBaseline = 'top';
      const label = d.subject
        .replace('Bahasa Indonesia', 'B.Ind')
        .replace('Bahasa Inggris', 'B.Ing')
        .replace('Matematika', 'MTK')
        .replace('Seni Budaya', 'Seni');
      ctx.fillText(label, x + bw / 2, padT + ch + 8);
    });
  }, [activeTab, raporData, theme]);

  const currentKKM = subjectItems.find(s => s.name === inputSubject)?.kkm ?? 75;

  return (
    <ModuleWrapper
      title="Nilai & Rapor Akademik"
      subtitle={
        isRestrictedView
          ? `Laporan capaian akademik atas nama ${studentInfo?.name || '-'}`
          : 'Kelola nilai UH, UTS, UAS dan filter rapor berdasarkan tahun ajaran & semester'
      }
      action={
        !isRestrictedView && (
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('input')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'input'
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Input Nilai
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rapor')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'rapor'
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Lihat Rapor
            </button>
          </div>
        )
      }
    >
      <div className={`${cardClass} p-6`}>
        <div className="flex flex-wrap gap-4 pb-5 mb-6 border-b border-slate-100 dark:border-slate-800 no-print">
          {!isRestrictedView && (
            <>
              <div className="w-32">
                <label className={labelClass}>Kelas</label>
                <select
                  value={selectedClass}
                  onChange={e => setSelectedClass(e.target.value as ClassName)}
                  className={inputClass}
                >
                  {schoolClasses.map(c => (
                    <option key={c.id} value={c.name}>Kelas {c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1 min-w-[200px] max-w-sm">
                <label className={labelClass}>Siswa</label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className={inputClass}
                >
                  {classStudents.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.nis} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div className="w-36">
            <label className={labelClass}>Tahun Ajaran</label>
            <select
              value={filterYear}
              onChange={e => setFilterYear(e.target.value)}
              className={inputClass}
            >
              {uniqueYears.map(yr => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>
          <div className="w-32">
            <label className={labelClass}>Semester</label>
            <select
              value={filterSemester}
              onChange={e => setFilterSemester(e.target.value as 'Ganjil' | 'Genap')}
              className={inputClass}
            >
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
        </div>

        {activeTab === 'input' && !isRestrictedView && (
          <div className="max-w-xl mx-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 text-center mb-1">
              Input Nilai: {studentInfo?.name || '-'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center mb-6">
              Periode {filterYear} ({filterSemester}) · Bobot: UH 40% · UTS 30% · UAS 30%
            </p>
            <form
              onSubmit={handleSaveGrade}
              className="space-y-5 p-6 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
            >
              <div>
                <label className={labelClass}>Mata Pelajaran (KKM: {currentKKM})</label>
                <select
                  value={inputSubject}
                  onChange={e => setInputSubject(e.target.value as Subject)}
                  className={inputClass}
                >
                  {subjectItems.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name} (KKM {s.kkm})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>UH (40%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={uh}
                    onChange={e => setUh(Math.min(100, Math.max(0, Number(e.target.value))))}
                    className={`${inputClass} text-center font-mono tabular-nums font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelClass}>UTS (30%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={uts}
                    onChange={e => setUts(Math.min(100, Math.max(0, Number(e.target.value))))}
                    className={`${inputClass} text-center font-mono tabular-nums font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelClass}>UAS (30%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={uas}
                    onChange={e => setUas(Math.min(100, Math.max(0, Number(e.target.value))))}
                    className={`${inputClass} text-center font-mono tabular-nums font-semibold`}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Nilai Akhir</span>
                  <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 font-mono tabular-nums">
                    {calculateFinalGrade(uh, uts, uas)}{' '}
                    <span className="text-sm font-semibold text-slate-500">
                      ({getGradeLetter(calculateFinalGrade(uh, uts, uas))})
                    </span>
                  </div>
                </div>
                <button type="submit" className={btnPrimaryClass}>
                  <Save size={16} /> Simpan Nilai
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'rapor' && (
          <div className="print-area">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Rapor Akademik Siswa
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Nama: <strong className="text-slate-800 dark:text-slate-100">{studentInfo?.name}</strong> · NIS:{' '}
                  <span className="font-mono tabular-nums">{studentInfo?.nis}</span> · Kelas {studentInfo?.class} ·{' '}
                  {filterYear} ({filterSemester}) · Rerata:{' '}
                  <strong className="font-mono tabular-nums text-primary-600 dark:text-primary-400">{avgRapor}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className={`${btnSecondaryClass} no-print`}
              >
                <Printer size={16} /> Cetak Rapor
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs text-left min-w-[500px]">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Mata Pelajaran</th>
                      <th className="px-2 py-3 text-center font-semibold">KKM</th>
                      <th className="px-2 py-3 text-center font-semibold">UH</th>
                      <th className="px-2 py-3 text-center font-semibold">UTS</th>
                      <th className="px-2 py-3 text-center font-semibold">UAS</th>
                      <th className="px-2 py-3 text-center font-semibold">Akhir</th>
                      <th className="px-3 py-3 text-center font-semibold">Predikat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {raporData.map(d => {
                      const passed = d.final >= d.kkm;
                      return (
                        <tr key={d.subject} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">{d.subject}</td>
                          <td className="px-2 py-3 text-center font-mono tabular-nums text-slate-400">{d.kkm}</td>
                          <td className="px-2 py-3 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">{d.uh}</td>
                          <td className="px-2 py-3 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">{d.uts}</td>
                          <td className="px-2 py-3 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">{d.uas}</td>
                          <td className={`px-2 py-3 text-center font-mono tabular-nums font-bold ${passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                            {d.final}
                          </td>
                          <td className="px-3 py-3 text-center font-bold text-slate-700 dark:text-slate-200">
                            {getGradeLetter(d.final)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5 p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
                  <BarChart3 size={16} className="text-primary-500" /> Grafik Capaian Mata Pelajaran
                </h4>
                <canvas ref={canvasRef} className="w-full h-[270px] block" />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                  Hijau: tuntas (≥ KKM mapel) · Merah: perlu remedial (&lt; KKM mapel).
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </ModuleWrapper>
  );
}
