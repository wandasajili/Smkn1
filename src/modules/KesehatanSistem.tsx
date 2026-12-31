import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  HardDrive,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { btnPrimaryClass, btnSecondaryClass, cardClass } from '../components/UI';
import { formatDateTimeID } from '../utils/helpers';

const QUOTA_BYTES = 5 * 1024 * 1024; // ~5 MB estimasi kuota browser localStorage

interface CheckResult {
  label: string;
  ok: boolean;
  detail: string;
}

export const KesehatanSistem = () => {
  const {
    students,
    teachers,
    schoolClasses,
    grades,
    schedules,
    users,
    lastBackupAt,
    navigate,
    language,
  } = useApp();
  const { showToast } = useToast();
  const [checkedAt, setCheckedAt] = useState<string>(new Date().toISOString());
  const [scanning, setScanning] = useState(false);

  const storageStats = useMemo(() => {
    const items: Array<{ key: string; bytes: number }> = [];
    let totalBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        const val = localStorage.getItem(key) || '';
        const bytes = (key.length + val.length) * 2; // UTF-16 byte estimate
        totalBytes += bytes;
        if (key.startsWith('smpn1_')) {
          items.push({ key, bytes });
        }
      }
    } catch {
      // Ignore storage access errors
    }
    items.sort((a, b) => b.bytes - a.bytes);
    return {
      totalBytes,
      totalKB: Math.round((totalBytes / 1024) * 10) / 10,
      percent: Math.min(100, Math.round((totalBytes / QUOTA_BYTES) * 1000) / 10),
      keyCount: items.length,
      topKeys: items.slice(0, 10),
    };
  }, [checkedAt]);

  const integrityChecks: CheckResult[] = useMemo(() => {
    const studentIds = new Set(students.map(s => s.id));
    const orphanGrades = grades.filter(g => !studentIds.has(g.studentId)).length;
    const teacherIds = new Set(teachers.map(t => t.id));
    const orphanSchedules = schedules.filter(sc => !teacherIds.has(sc.teacherId)).length;
    const activeAdmins = users.filter(u => u.role === 'admin' && u.isActive).length;

    return [
      {
        label: 'Koleksi Inti Tersedia',
        ok: Array.isArray(students) && Array.isArray(teachers) && Array.isArray(schoolClasses),
        detail: `${students.length} siswa, ${teachers.length} guru, ${schoolClasses.length} kelas aktif.`,
      },
      {
        label: 'Relasi Nilai ↔ Siswa',
        ok: orphanGrades === 0,
        detail:
          orphanGrades === 0
            ? `Seluruh ${grades.length} catatan nilai terhubung ke siswa valid.`
            : `${orphanGrades} catatan nilai merujuk ID siswa yang sudah tidak ada.`,
      },
      {
        label: 'Relasi Jadwal ↔ Guru',
        ok: orphanSchedules === 0,
        detail:
          orphanSchedules === 0
            ? `Seluruh ${schedules.length} slot jadwal terhubung ke guru aktif.`
            : `${orphanSchedules} slot jadwal merujuk ID guru yang tidak ditemukan.`,
      },
      {
        label: 'Keamanan Akun Administrator',
        ok: activeAdmins >= 1,
        detail: `${activeAdmins} akun administrator aktif tersedia.`,
      },
      {
        label: 'Kapasitas Penyimpanan Lokal',
        ok: storageStats.percent < 75,
        detail:
          storageStats.percent < 75
            ? `Penggunaan masih aman (${storageStats.percent}% dari estimasi 5 MB).`
            : `Penyimpanan hampir penuh (${storageStats.percent}%). Segera backup & bersihkan log.`,
      },
    ];
  }, [students, teachers, schoolClasses, grades, schedules, users, storageStats.percent]);

  const passedCount = integrityChecks.filter(c => c.ok).length;

  const handleRunCheck = () => {
    setScanning(true);
    setTimeout(() => {
      setCheckedAt(new Date().toISOString());
      setScanning(false);
      showToast('Pemeriksaan kesehatan & integritas data selesai.', 'success');
    }, 350);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'System Health Monitor' : 'Monitor Kesehatan Sistem'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Inspect browser storage usage, run integrity checks, and verify last backup status.'
              : 'Pantau penggunaan penyimpanan lokal, validasi integritas relasi data, dan status cadangan terakhir.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => navigate('aktivitas')} className={btnSecondaryClass}>
            <Database size={16} />
            Backup / Restore
          </button>
          <button type="button" onClick={handleRunCheck} disabled={scanning} className={btnPrimaryClass}>
            <RefreshCw size={16} className={scanning ? 'animate-spin' : ''} />
            Periksa Sistem Sekarang
          </button>
        </div>
      </div>

      {/* Warning banner if >75% */}
      {storageStats.percent >= 75 && (
        <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 flex items-center gap-3 text-sm text-amber-800 dark:text-amber-200">
          <AlertTriangle size={20} className="shrink-0" />
          <span>
            Penggunaan <strong>localStorage</strong> telah mencapai{' '}
            <strong>{storageStats.percent}%</strong>. Disarankan membuat backup JSON dan menghapus foto/data yang tidak diperlukan.
          </span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-5`}>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <HardDrive size={15} className="text-primary-500" />
            <span>Kapasitas Terpakai</span>
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
            {storageStats.totalKB} KB
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
            {storageStats.percent}% dari ~5.120 KB • {storageStats.keyCount} kunci data
          </p>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                storageStats.percent >= 75
                  ? 'bg-red-500'
                  : storageStats.percent >= 50
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.max(2, storageStats.percent)}%` }}
            />
          </div>
        </div>

        <div className={`${cardClass} p-5`}>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck size={15} className="text-emerald-500" />
            <span>Skor Integritas Data</span>
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {passedCount} / {integrityChecks.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Pemeriksaan terakhir: {formatDateTimeID(checkedAt)}
          </p>
        </div>

        <div className={`${cardClass} p-5`}>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Activity size={15} className="text-indigo-500" />
            <span>Backup JSON Terakhir</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-2">
            {lastBackupAt ? formatDateTimeID(lastBackupAt) : 'Belum pernah dibackup'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {lastBackupAt
              ? 'Disarankan backup rutin minimal seminggu sekali.'
              : 'Klik Backup / Restore di atas untuk menyimpan cadangan data.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Integrity Checklist */}
        <div className={`${cardClass} p-5 lg:col-span-7 space-y-3`}>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
            Hasil Validasi Integritas Sistem
          </h2>
          {integrityChecks.map(check => (
            <div
              key={check.label}
              className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-start gap-3"
            >
              {check.ok ? (
                <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{check.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{check.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Top localStorage Keys */}
        <div className={`${cardClass} p-5 lg:col-span-5`}>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
            10 Kunci Penyimpanan Terbesar
          </h2>
          <div className="space-y-2.5">
            {storageStats.topKeys.map(item => {
              const kb = Math.round((item.bytes / 1024) * 10) / 10;
              const pct = storageStats.totalBytes
                ? Math.round((item.bytes / storageStats.totalBytes) * 100)
                : 0;
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-700 dark:text-slate-300 truncate pr-2">
                      {item.key}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 shrink-0">
                      {kb} KB ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary-500"
                      style={{ width: `${Math.max(3, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
