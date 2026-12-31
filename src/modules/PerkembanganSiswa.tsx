import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  FileText,
  Printer,
  Save,
  Trash2,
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
import { calculateFinalGrade, formatDateID } from '../utils/helpers';

export const PerkembanganSiswa = () => {
  const {
    students,
    grades,
    violations,
    achievements,
    progressNotes,
    upsertProgressNote,
    deleteProgressNote,
    activeAcademicYear,
    currentUser,
    language,
  } = useApp();
  const { showToast } = useToast();

  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const visibleStudents = useMemo(() => {
    if (currentUser?.role === 'siswa' || currentUser?.role === 'ortu') {
      const own = students.filter(s => s.id === currentUser.linkedStudentId);
      return own.length ? own : students.slice(0, 1);
    }
    return students;
  }, [students, currentUser]);

  const [selectedId, setSelectedId] = useState(visibleStudents[0]?.id || '');
  const semesterLabel = `${activeAcademicYear.year} ${activeAcademicYear.semester}`;

  const selectedStudent = visibleStudents.find(s => s.id === selectedId) || visibleStudents[0];

  const studentGrades = useMemo(
    () => (selectedStudent ? grades.filter(g => g.studentId === selectedStudent.id) : []),
    [grades, selectedStudent]
  );

  const studentAvg = useMemo(() => {
    if (!studentGrades.length) return 0;
    const sum = studentGrades.reduce((a, g) => a + calculateFinalGrade(g.uh, g.uts, g.uas), 0);
    return Math.round((sum / studentGrades.length) * 10) / 10;
  }, [studentGrades]);

  const studentViolations = useMemo(
    () => (selectedStudent ? violations.filter(v => v.studentId === selectedStudent.id) : []),
    [violations, selectedStudent]
  );

  const studentAchievements = useMemo(
    () => (selectedStudent ? achievements.filter(a => a.studentId === selectedStudent.id) : []),
    [achievements, selectedStudent]
  );

  const existingNote = useMemo(
    () =>
      selectedStudent
        ? progressNotes.find(n => n.studentId === selectedStudent.id)
        : undefined,
    [progressNotes, selectedStudent]
  );

  const [academicNote, setAcademicNote] = useState(existingNote?.academicNote || '');
  const [nonAcademicNote, setNonAcademicNote] = useState(existingNote?.nonAcademicNote || '');
  const [disciplineNote, setDisciplineNote] = useState(existingNote?.disciplineNote || '');
  const [homeroomNote, setHomeroomNote] = useState(existingNote?.homeroomNote || '');
  const [recommendation, setRecommendation] = useState(existingNote?.recommendation || '');
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);

  const handleSelectStudent = (id: string) => {
    setSelectedId(id);
    const note = progressNotes.find(n => n.studentId === id);
    setAcademicNote(note?.academicNote || '');
    setNonAcademicNote(note?.nonAcademicNote || '');
    setDisciplineNote(note?.disciplineNote || '');
    setHomeroomNote(note?.homeroomNote || '');
    setRecommendation(note?.recommendation || '');
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    upsertProgressNote({
      id: existingNote?.id,
      studentId: selectedStudent.id,
      semester: semesterLabel,
      academicNote: academicNote.trim(),
      nonAcademicNote: nonAcademicNote.trim(),
      disciplineNote: disciplineNote.trim(),
      homeroomNote: homeroomNote.trim(),
      recommendation: recommendation.trim(),
    });
    showToast(`Laporan perkembangan ${selectedStudent.name} berhasil disimpan.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Student Progress Reports' : 'Perkembangan Siswa'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Holistic academic, non-academic, discipline, and homeroom notes per semester.'
              : 'Rekap perkembangan akademik, nonakademik, kedisiplinan, serta catatan wali kelas per semester.'}
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className={btnSecondaryClass}>
          <Printer size={16} />
          Cetak Laporan
        </button>
      </div>

      {visibleStudents.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState title="Data siswa kosong" description="Belum ada data siswa yang dapat ditampilkan." />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Student Picker */}
          <div className={`${cardClass} p-4 lg:col-span-4 space-y-2 no-print max-h-[680px] overflow-y-auto`}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
              Pilih Siswa ({visibleStudents.length})
            </p>
            {visibleStudents.map(st => {
              const active = selectedStudent?.id === st.id;
              const hasNote = progressNotes.some(n => n.studentId === st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStudent(st.id)}
                  className={`w-full p-3 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-800'
                      : 'border border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Avatar name={st.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {st.name}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      Kelas {st.class} • {st.nis}
                    </p>
                  </div>
                  {hasNote && (
                    <FileText size={14} className="text-emerald-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Detail Report */}
          {selectedStudent && (
            <div className="lg:col-span-8 space-y-6 print-area">
              {/* Student Summary Header */}
              <div className={`${cardClass} p-5 flex flex-col sm:flex-row sm:items-center gap-4`}>
                <Avatar name={selectedStudent.name} size="lg" />
                <div className="flex-1">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedStudent.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    NIS {selectedStudent.nis} • Kelas {selectedStudent.class} • Periode {semesterLabel}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="px-3 py-2 rounded-xl bg-primary-50 dark:bg-primary-900/30">
                    <p className="text-[10px] font-semibold text-primary-600 dark:text-primary-400 flex items-center justify-center gap-1">
                      <BookOpen size={11} /> Rata-rata
                    </p>
                    <p className="text-base font-bold font-mono tabular-nums text-primary-800 dark:text-primary-200">
                      {studentAvg}
                    </p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30">
                    <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                      <Award size={11} /> Prestasi
                    </p>
                    <p className="text-base font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-200">
                      {studentAchievements.length}
                    </p>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/30">
                    <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 flex items-center justify-center gap-1">
                      <AlertTriangle size={11} /> Catatan
                    </p>
                    <p className="text-base font-bold font-mono tabular-nums text-amber-800 dark:text-amber-200">
                      {studentViolations.length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Editable Form / Read-only View */}
              <form onSubmit={handleSave} className={`${cardClass} p-6 space-y-4`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Catatan Perkembangan Semester
                  </h3>
                  {existingNote && (
                    <span className="text-[11px] font-mono text-slate-400">
                      Diperbarui {formatDateID(existingNote.updatedAt)}
                    </span>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Perkembangan Akademik</label>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={academicNote}
                    onChange={e => setAcademicNote(e.target.value)}
                    placeholder="Contoh: Sangat menonjol di Matematika dan IPA, perlu penguatan kosakata Bahasa Inggris..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Perkembangan Nonakademik & Bakat</label>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={nonAcademicNote}
                    onChange={e => setNonAcademicNote(e.target.value)}
                    placeholder="Keaktifan ekstrakurikuler, kepemimpinan, kerja sama tim..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Kedisiplinan & Sikap</label>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={disciplineNote}
                    onChange={e => setDisciplineNote(e.target.value)}
                    placeholder={`Tercatat ${studentViolations.length} poin pelanggaran pada periode ini...`}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Catatan Wali Kelas</label>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={homeroomNote}
                    onChange={e => setHomeroomNote(e.target.value)}
                    placeholder="Pesan dan apresiasi wali kelas..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Rekomendasi & Tindak Lanjut</label>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={recommendation}
                    onChange={e => setRecommendation(e.target.value)}
                    placeholder="Rencana bimbingan semester berikutnya..."
                    className={inputClass}
                  />
                </div>

                {canEdit && (
                  <div className="flex items-center justify-between pt-2 no-print">
                    {existingNote ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelId(existingNote.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 size={14} /> Hapus Catatan
                      </button>
                    ) : (
                      <span />
                    )}
                    <button type="submit" className={btnPrimaryClass}>
                      <Save size={15} />
                      Simpan Laporan
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmDelId)}
        onClose={() => setConfirmDelId(null)}
        onConfirm={() => {
          if (confirmDelId) {
            deleteProgressNote(confirmDelId);
            setAcademicNote('');
            setNonAcademicNote('');
            setDisciplineNote('');
            setHomeroomNote('');
            setRecommendation('');
            showToast('Catatan perkembangan siswa dihapus.', 'info');
          }
        }}
        title="Hapus Catatan Perkembangan?"
        message="Catatan perkembangan semester untuk siswa ini akan dihapus."
        confirmLabel="Ya, Hapus"
        danger
      />
    </div>
  );
};
