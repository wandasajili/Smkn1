import { FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Printer,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { RemedialRecord } from '../types';
import {
  ConfirmModal,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';
import { calculateFinalGrade, formatDateID, todayISO } from '../utils/helpers';

export const Remedial = () => {
  const {
    students,
    grades,
    subjectItems,
    remedialRecords,
    addRemedialRecord,
    updateRemedialRecord,
    deleteRemedialRecord,
    currentUser,
    language,
  } = useApp();
  const { showToast } = useToast();
  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const [scheduleTarget, setScheduleTarget] = useState<{
    studentId: string;
    studentName: string;
    subject: string;
    originalScore: number;
    kkm: number;
  } | null>(null);
  const [scheduleDate, setScheduleDate] = useState(todayISO());
  const [scheduleNotes, setScheduleNotes] = useState('');

  const [scoreTarget, setScoreTarget] = useState<RemedialRecord | null>(null);
  const [remedialScore, setRemedialScore] = useState(78);
  const [scoreNotes, setScoreNotes] = useState('');

  const [deleting, setDeleting] = useState<RemedialRecord | null>(null);

  const belowKkmList = useMemo(() => {
    const kkmMap = new Map<string, number>();
    subjectItems.forEach(s => kkmMap.set(s.name.toLowerCase(), s.kkm));

    return grades
      .map(g => {
        const finalScore = calculateFinalGrade(g.uh, g.uts, g.uas);
        const kkm = kkmMap.get(g.subject.toLowerCase()) ?? 75;
        const student = students.find(st => st.id === g.studentId);
        return {
          key: `${g.studentId}_${g.subject}`,
          studentId: g.studentId,
          studentName: student?.name || 'Siswa',
          className: student?.class || '-',
          subject: g.subject,
          finalScore,
          kkm,
        };
      })
      .filter(item => item.finalScore < item.kkm)
      .sort((a, b) => a.finalScore - b.finalScore);
  }, [grades, subjectItems, students]);

  const handleScheduleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!scheduleTarget) return;
    addRemedialRecord({
      studentId: scheduleTarget.studentId,
      subject: scheduleTarget.subject,
      originalScore: scheduleTarget.originalScore,
      kkm: scheduleTarget.kkm,
      scheduleDate,
      status: 'Belum Selesai',
      notes: scheduleNotes.trim() || undefined,
    });
    showToast(`Jadwal remedial ${scheduleTarget.studentName} berhasil dibuat.`, 'success');
    setScheduleTarget(null);
    setScheduleNotes('');
  };

  const handleScoreSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!scoreTarget) return;
    const clamped = Math.max(0, Math.min(100, Number(remedialScore) || 0));
    updateRemedialRecord(scoreTarget.id, {
      remedialScore: clamped,
      status: 'Selesai',
      notes: scoreNotes.trim() || scoreTarget.notes,
    });
    showToast('Nilai remedial berhasil disimpan & ditandai Selesai.', 'success');
    setScoreTarget(null);
  };

  const completedCount = remedialRecords.filter(r => r.status === 'Selesai').length;
  const avgImprovement = useMemo(() => {
    const done = remedialRecords.filter(r => r.status === 'Selesai' && typeof r.remedialScore === 'number');
    if (done.length === 0) return 0;
    const sum = done.reduce((acc, r) => acc + ((r.remedialScore || 0) - r.originalScore), 0);
    return Math.round((sum / done.length) * 10) / 10;
  }, [remedialRecords]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Remedial & Enrichment' : 'Sistem Remedial & Pengayaan'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Identify students below KKM automatically, schedule remedial sessions, and track score gains.'
              : 'Deteksi otomatis siswa di bawah KKM, jadwalkan remedial, dan catat peningkatan nilai sebelum vs sesudah.'}
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className={`${btnSecondaryClass} no-print`}>
          <Printer size={16} />
          Cetak Laporan
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertCircle size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Nilai Di Bawah KKM</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {belowKkmList.length}
            </p>
          </div>
        </div>
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Remedial Selesai</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {completedCount} <span className="text-xs font-normal text-slate-400">/ {remedialRecords.length}</span>
            </p>
          </div>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Rata-rata Kenaikan Nilai</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {avgImprovement > 0 ? `+${avgImprovement}` : avgImprovement} poin
          </p>
        </div>
      </div>

      {/* Auto-detected Below KKM */}
      <div className={`${cardClass} overflow-hidden`}>
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Deteksi Otomatis — Siswa Di Bawah KKM
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Diambil langsung dari data Nilai & KKM masing-masing mata pelajaran.
          </p>
        </div>

        {belowKkmList.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Seluruh siswa tuntas KKM"
              description="Saat ini tidak ada nilai akhir siswa yang berada di bawah batas KKM."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Siswa</th>
                  <th className="px-4 py-3 font-semibold">Mata Pelajaran</th>
                  <th className="px-4 py-3 font-semibold text-center">Nilai Akhir</th>
                  <th className="px-4 py-3 font-semibold text-center">KKM</th>
                  <th className="px-4 py-3 font-semibold text-center">Selisih</th>
                  {canEdit && <th className="px-5 py-3 font-semibold text-right no-print">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {belowKkmList.map(item => {
                  const alreadyScheduled = remedialRecords.some(
                    r =>
                      r.studentId === item.studentId &&
                      r.subject === item.subject &&
                      r.status === 'Belum Selesai'
                  );
                  return (
                    <tr key={item.key} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{item.studentName}</p>
                        <p className="text-[11px] text-slate-500">Kelas {item.className}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{item.subject}</td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums font-bold text-red-600 dark:text-red-400">
                        {item.finalScore}
                      </td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {item.kkm}
                      </td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold">
                        -{item.kkm - item.finalScore}
                      </td>
                      {canEdit && (
                        <td className="px-5 py-3 text-right no-print">
                          <button
                            type="button"
                            onClick={() => {
                              setScheduleTarget({
                                studentId: item.studentId,
                                studentName: item.studentName,
                                subject: item.subject,
                                originalScore: item.finalScore,
                                kkm: item.kkm,
                              });
                              setScheduleDate(todayISO());
                            }}
                            disabled={alreadyScheduled}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <CalendarPlus size={14} />
                            {alreadyScheduled ? 'Terjadwal' : 'Jadwalkan'}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Remedial Records History */}
      <div className={`${cardClass} overflow-hidden print-area`}>
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Jadwal & Laporan Hasil Remedial
          </h2>
        </div>

        {remedialRecords.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Belum ada jadwal remedial"
              description="Klik tombol Jadwalkan pada siswa di bawah KKM untuk membuat sesi remedial."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[700px]">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Siswa</th>
                  <th className="px-4 py-3 font-semibold">Mapel</th>
                  <th className="px-4 py-3 font-semibold">Tanggal</th>
                  <th className="px-4 py-3 font-semibold text-center">Sebelum</th>
                  <th className="px-4 py-3 font-semibold text-center">Sesudah</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  {canEdit && <th className="px-5 py-3 font-semibold text-right no-print">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {remedialRecords.map(r => {
                  const st = students.find(s => s.id === r.studentId);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{st?.name || 'Siswa'}</p>
                        {r.notes && <p className="text-[11px] text-slate-500 line-clamp-1">{r.notes}</p>}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{r.subject}</td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {formatDateID(r.scheduleDate)}
                      </td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums text-red-600 dark:text-red-400 font-semibold">
                        {r.originalScore}
                      </td>
                      <td className="px-4 py-3 text-center font-mono tabular-nums font-bold">
                        {typeof r.remedialScore === 'number' ? (
                          <span className={r.remedialScore >= r.kkm ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}>
                            {r.remedialScore}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            r.status === 'Selesai'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      {canEdit && (
                        <td className="px-5 py-3 text-right no-print">
                          <div className="inline-flex items-center gap-1">
                            {r.status !== 'Selesai' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setScoreTarget(r);
                                  setRemedialScore(Math.max(r.kkm, r.originalScore + 10));
                                  setScoreNotes(r.notes || '');
                                }}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 cursor-pointer"
                              >
                                Input Nilai
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeleting(r)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                              aria-label="Hapus remedial"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Schedule Modal */}
      <Modal
        open={Boolean(scheduleTarget)}
        onClose={() => setScheduleTarget(null)}
        title="Jadwalkan Remedial"
        subtitle={scheduleTarget ? `${scheduleTarget.studentName} • ${scheduleTarget.subject} (Nilai ${scheduleTarget.originalScore}, KKM ${scheduleTarget.kkm})` : ''}
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Tanggal Pelaksanaan *</label>
            <input
              type="date"
              required
              value={scheduleDate}
              onChange={e => setScheduleDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Catatan / Materi Fokus</label>
            <textarea
              rows={2}
              value={scheduleNotes}
              onChange={e => setScheduleNotes(e.target.value)}
              placeholder="Contoh: Ulangi materi persamaan linear dan latihan soal."
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setScheduleTarget(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Jadwal
            </button>
          </div>
        </form>
      </Modal>

      {/* Input Score Modal */}
      <Modal
        open={Boolean(scoreTarget)}
        onClose={() => setScoreTarget(null)}
        title="Input Nilai Remedial"
        subtitle={scoreTarget ? `Nilai awal: ${scoreTarget.originalScore} • KKM: ${scoreTarget.kkm}` : ''}
      >
        <form onSubmit={handleScoreSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Nilai Setelah Remedial (0–100) *</label>
            <input
              type="number"
              required
              min={0}
              max={100}
              value={remedialScore}
              onChange={e => setRemedialScore(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Evaluasi Guru</label>
            <textarea
              rows={2}
              value={scoreNotes}
              onChange={e => setScoreNotes(e.target.value)}
              placeholder="Siswa sudah memahami konsep dasar..."
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setScoreTarget(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan & Selesaikan
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteRemedialRecord(deleting.id);
            showToast('Catatan remedial dihapus.', 'info');
          }
        }}
        title="Hapus Data Remedial?"
        message="Catatan jadwal dan hasil remedial ini akan dihapus."
        confirmLabel="Ya, Hapus"
        danger
      />
    </div>
  );
};
