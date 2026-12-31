import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  History,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import {
  Avatar,
  ConfirmModal,
  EmptyState,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';
import { formatDateID } from '../utils/helpers';

const GRADUATE_VALUE = '__ALUMNI__';

export const KenaikanKelas = () => {
  const {
    students,
    schoolClasses,
    promotionHistory,
    processClassPromotion,
    currentUser,
    language,
    navigate,
  } = useApp();
  const { showToast } = useToast();

  const isAdmin = currentUser?.role === 'admin';
  const classNames = useMemo(
    () => Array.from(new Set(schoolClasses.map(c => c.name))).sort(),
    [schoolClasses]
  );

  const [sourceClass, setSourceClass] = useState<string>(classNames[0] || '');
  const [targetClass, setTargetClass] = useState<string>(
    classNames[1] || GRADUATE_VALUE
  );
  const [retainedIds, setRetainedIds] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const classStudents = useMemo(
    () => students.filter(s => s.class === sourceClass),
    [students, sourceClass]
  );

  const graduateToAlumni = targetClass === GRADUATE_VALUE;

  const promoteList = classStudents.filter(s => !retainedIds.includes(s.id));
  const retainList = classStudents.filter(s => retainedIds.includes(s.id));

  const toggleRetain = (studentId: string) => {
    setRetainedIds(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectSource = (val: string) => {
    setSourceClass(val);
    setRetainedIds([]);
    if (val === targetClass) {
      const alt = classNames.find(c => c !== val) || GRADUATE_VALUE;
      setTargetClass(alt);
    }
  };

  const handleOpenConfirm = () => {
    if (!sourceClass) {
      showToast('Pilih kelas asal terlebih dahulu.', 'error');
      return;
    }
    if (!graduateToAlumni && (!targetClass || targetClass === sourceClass)) {
      showToast('Kelas tujuan harus berbeda dari kelas asal.', 'error');
      return;
    }
    if (classStudents.length === 0) {
      showToast('Tidak ada siswa di kelas asal yang dipilih.', 'error');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmPromotion = () => {
    processClassPromotion(
      sourceClass,
      graduateToAlumni ? 'LULUS (Alumni)' : targetClass,
      promoteList.map(s => s.id),
      retainList.map(s => s.id),
      graduateToAlumni
    );
    showToast(
      graduateToAlumni
        ? `${promoteList.length} siswa kelas ${sourceClass} diluluskan ke data Alumni.`
        : `${promoteList.length} siswa dipindahkan dari ${sourceClass} ke ${targetClass}.`,
      'success'
    );
    setRetainedIds([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Class Promotion' : 'Kenaikan Kelas Otomatis'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Promote students to the next class or graduate Grade 9 into the alumni directory.'
              : 'Proses kenaikan kelas atau kelulusan siswa kelas 9 ke data alumni dengan validasi lengkap.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('alumni')}
          className={btnSecondaryClass}
        >
          <GraduationCap size={16} />
          Lihat Data Alumni
        </button>
      </div>

      {/* Config Panel */}
      <div className={`${cardClass} p-5`}>
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-end">
          <div className="md:col-span-4">
            <label className={labelClass}>Kelas Asal</label>
            <select
              value={sourceClass}
              onChange={e => handleSelectSource(e.target.value)}
              className={inputClass}
            >
              <option value="">-- Pilih Kelas Asal --</option>
              {classNames.map(c => (
                <option key={c} value={c}>
                  Kelas {c} ({students.filter(s => s.class === c).length} siswa)
                </option>
              ))}
            </select>
          </div>

          <div className="hidden md:flex md:col-span-1 justify-center pb-2 text-slate-400">
            <ArrowRight size={20} />
          </div>

          <div className="md:col-span-4">
            <label className={labelClass}>Kelas Tujuan / Status</label>
            <select
              value={targetClass}
              onChange={e => setTargetClass(e.target.value)}
              className={inputClass}
            >
              {classNames
                .filter(c => c !== sourceClass)
                .map(c => (
                  <option key={c} value={c}>
                    Naik ke Kelas {c}
                  </option>
                ))}
              <option value={GRADUATE_VALUE}>Luluskan ke Data Alumni</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              disabled={!isAdmin || classStudents.length === 0}
              onClick={handleOpenConfirm}
              className={`${btnPrimaryClass} w-full`}
            >
              <TrendingUp size={16} />
              Proses
            </button>
          </div>
        </div>

        {/* Validation Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <Users size={18} />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Siswa Kelas {sourceClass || '-'}</p>
              <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">{classStudents.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <UserCheck size={18} />
            </div>
            <div>
              <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                {graduateToAlumni ? 'Akan Diluluskan' : 'Akan Naik Kelas'}
              </p>
              <p className="text-lg font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-200">{promoteList.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40">
            <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <UserX size={18} />
            </div>
            <div>
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">Tinggal Kelas</p>
              <p className="text-lg font-bold font-mono tabular-nums text-amber-800 dark:text-amber-200">{retainList.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Student Checklist */}
      <div className={`${cardClass} overflow-hidden`}>
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Validasi Daftar Siswa — Kelas {sourceClass || '-'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Centang siswa yang <strong className="text-amber-600 dark:text-amber-400">tinggal kelas</strong>. Secara default seluruh siswa akan diproses naik/lulus.
            </p>
          </div>
          {retainedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setRetainedIds([])}
              className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
            >
              Reset Pilihan ({retainedIds.length})
            </button>
          )}
        </div>

        {classStudents.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Tidak ada siswa di kelas ini"
              description="Pilih kelas asal lain yang masih memiliki daftar siswa aktif."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Siswa</th>
                  <th className="px-4 py-3 font-semibold">NIS</th>
                  <th className="px-4 py-3 font-semibold">Kelas Sekarang</th>
                  <th className="px-4 py-3 font-semibold">Status Proses</th>
                  <th className="px-5 py-3 font-semibold text-right">Opsi Tinggal Kelas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {classStudents.map(st => {
                  const isRetained = retainedIds.includes(st.id);
                  return (
                    <tr
                      key={st.id}
                      className={`transition-colors ${
                        isRetained
                          ? 'bg-amber-50/50 dark:bg-amber-950/20'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={st.name} size="sm" />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-100">{st.name}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {st.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {st.nis}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        Kelas {st.class}
                      </td>
                      <td className="px-4 py-3">
                        {isRetained ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                            Tinggal di {st.class}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">
                            <CheckCircle2 size={12} />
                            {graduateToAlumni ? 'Lulus (Alumni)' : `Naik ke ${targetClass}`}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isRetained}
                            disabled={!isAdmin}
                            onChange={() => toggleRetain(st.id)}
                            className="w-4 h-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                          />
                          Tinggal kelas
                        </label>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Promotion History */}
      <div className={`${cardClass} p-5`}>
        <div className="flex items-center gap-2 mb-4">
          <History size={18} className="text-primary-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Riwayat Kenaikan Kelas
          </h2>
        </div>

        {promotionHistory.length === 0 ? (
          <EmptyState
            title="Belum ada riwayat proses"
            description="Riwayat kenaikan kelas dan kelulusan siswa akan tercatat otomatis di sini."
          />
        ) : (
          <div className="space-y-3">
            {promotionHistory.map(h => (
              <div
                key={h.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Kelas {h.sourceClass} → {h.targetClass}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {formatDateID(h.date)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Diproses oleh <strong>{h.processedBy}</strong> •{' '}
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      {h.promotedNames.length} naik/lulus
                    </span>
                    {h.retainedNames.length > 0 && (
                      <>
                        {' '}
                        •{' '}
                        <span className="text-amber-700 dark:text-amber-400 font-semibold">
                          {h.retainedNames.length} tinggal ({h.retainedNames.join(', ')})
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-400 shrink-0">
                  ID: {h.id}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmPromotion}
        title={graduateToAlumni ? 'Konfirmasi Kelulusan Siswa' : 'Konfirmasi Kenaikan Kelas'}
        message={
          graduateToAlumni
            ? `Sebanyak ${promoteList.length} siswa kelas ${sourceClass} akan dipindahkan ke Data Alumni dan ${retainList.length} siswa tetap berada di kelas ${sourceClass}. Lanjutkan proses?`
            : `Sebanyak ${promoteList.length} siswa kelas ${sourceClass} akan dinaikkan ke kelas ${targetClass}, dan ${retainList.length} siswa tinggal kelas. Lanjutkan proses?`
        }
        confirmLabel={graduateToAlumni ? 'Ya, Luluskan Siswa' : 'Ya, Proses Kenaikan'}
      />
    </div>
  );
};
