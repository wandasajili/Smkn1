import { ChangeEvent, FormEvent, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Paperclip,
  Plus,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../components/ToastProvider';
import { useELearning } from '../ELearningContext';
import { ELAssignment, ELAttachment, ELSubmission } from '../types';
import {
  getVisibleCourses,
  isTeacherOrAdmin,
  readFileAsAttachment,
  resolveLinkedStudent,
} from '../utils';
import { todayISO } from '../../utils/helpers';
import {
  ConfirmModal,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
} from '../../components/UI';

// Features 91–93: Tugas Online, Pengumpulan Tugas, dan Penilaian Digital (sinkron ke Nilai & Rapor)
export function ELAssignmentsView() {
  const { currentUser, students } = useApp();
  const {
    courses,
    assignments,
    submissions,
    addELAssignment,
    deleteELAssignment,
    submitAssignment,
    gradeSubmission,
    globalSearch,
  } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));
  const studentId = linked?.id || currentUser?.id || 's1';
  const studentName = linked?.name || currentUser?.name || 'Siswa';
  const studentNis = linked?.nis || '-';

  const [createOpen, setCreateOpen] = useState(false);
  const [submitTask, setSubmitTask] = useState<ELAssignment | null>(null);
  const [gradingSub, setGradingSub] = useState<ELSubmission | null>(null);
  const [detailTask, setDetailTask] = useState<ELAssignment | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Create form
  const [courseId, setCourseId] = useState(visibleCourses[0]?.id || courses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(todayISO());

  // Submit form
  const [answerText, setAnswerText] = useState('');
  const [attachment, setAttachment] = useState<ELAttachment | undefined>(undefined);

  // Grade form
  const [score, setScore] = useState(85);
  const [feedback, setFeedback] = useState('');
  const [syncReport, setSyncReport] = useState(true);

  const scopedTasks = assignments.filter(a => {
    if (!visibleIds.has(a.courseId)) return false;
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      return a.title.toLowerCase().includes(q) || a.subject.toLowerCase().includes(q);
    }
    return true;
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const course = courses.find(c => c.id === courseId);
    if (!title.trim() || !course) return;
    addELAssignment({
      courseId: course.id,
      title: title.trim(),
      description: description.trim(),
      subject: course.subject,
      targetClass: course.className,
      dueDate,
      createdBy: currentUser?.name || 'Guru',
    });
    showToast('Tugas online berhasil dibuat', 'success');
    setTitle('');
    setDescription('');
    setCreateOpen(false);
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const att = await readFileAsAttachment(file);
    setAttachment(att);
  };

  const handleSubmitTask = (e: FormEvent) => {
    e.preventDefault();
    if (!submitTask || !answerText.trim()) return;
    submitAssignment({
      assignmentId: submitTask.id,
      studentId,
      studentName,
      studentNis,
      answerText: answerText.trim(),
      attachment,
    });
    showToast('Tugas berhasil dikumpulkan', 'success');
    setAnswerText('');
    setAttachment(undefined);
    setSubmitTask(null);
  };

  const handleGrade = (e: FormEvent) => {
    e.preventDefault();
    if (!gradingSub) return;
    gradeSubmission(gradingSub.id, Number(score), feedback.trim(), syncReport);
    showToast(
      syncReport ? 'Nilai disimpan & disinkronkan ke Nilai & Rapor' : 'Nilai tugas berhasil disimpan',
      'success'
    );
    setGradingSub(null);
  };

  const getStatusBadge = (status: 'Belum dikerjakan' | 'Sudah dikumpulkan' | 'Terlambat' | 'Dinilai') => {
    if (status === 'Dinilai') return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300';
    if (status === 'Sudah dikumpulkan') return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300';
    if (status === 'Terlambat') return 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300';
    return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Tugas Online</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {canManage
              ? 'Buat tugas digital, periksa pengumpulan, dan sinkronkan nilai langsung ke Rapor.'
              : 'Kerjakan dan kumpulkan tugas tepat waktu. Nilai dapat dilihat langsung setelah dinilai.'}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setCreateOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} />
            Buat Tugas Online
          </button>
        )}
      </div>

      {scopedTasks.length === 0 ? (
        <EmptyState
          title="Belum ada tugas online"
          description="Tugas baru dari guru akan muncul di daftar ini."
          icon={<ClipboardCheck size={22} />}
        />
      ) : (
        <div className="space-y-4">
          {scopedTasks.map(task => {
            const taskSubs = submissions.filter(s => s.assignmentId === task.id);
            const mySub = taskSubs.find(s => s.studentId === studentId);
            const status = mySub ? mySub.status : 'Belum dikerjakan';
            const ungraded = taskSubs.filter(s => s.status !== 'Dinilai').length;

            return (
              <div
                key={task.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                      {task.subject} · Kelas {task.targetClass}
                    </span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${getStatusBadge(status)}`}>
                      {canManage ? `${taskSubs.length} terkumpul${ungraded > 0 ? ` · ${ungraded} perlu nilai` : ''}` : status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{task.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{task.description}</p>
                  <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} />
                      Batas: <strong className="font-mono text-slate-600 dark:text-slate-300">{task.dueDate}</strong>
                    </span>
                    <span>Oleh {task.createdBy}</span>
                  </div>
                  {mySub && !canManage && (
                    <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          Dikumpulkan: {mySub.submittedAt}
                        </span>
                        {typeof mySub.score === 'number' && (
                          <span className="font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                            Nilai: {mySub.score}/100
                          </span>
                        )}
                      </div>
                      {mySub.feedback && (
                        <p className="text-slate-600 dark:text-slate-300 mt-1 italic">
                          Catatan Guru: &ldquo;{mySub.feedback}&rdquo;
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {canManage ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setDetailTask(task)}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Lihat & Nilai ({taskSubs.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(task.id)}
                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  ) : currentUser?.role === 'siswa' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitTask(task);
                        setAnswerText(mySub?.answerText || '');
                        setAttachment(mySub?.attachment);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Send size={14} />
                      {mySub ? 'Perbarui Jawaban' : 'Kumpulkan Tugas'}
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Assignment Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Buat Tugas Online Baru">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className={labelClass}>Kelas Digital</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)} className={inputClass}>
              {courses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.subject} ({c.className})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Judul Tugas</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Deskripsi & Petunjuk</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Batas Pengumpulan</label>
            <input type="date" required value={dueDate} onChange={e => setDueDate(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Publikasikan Tugas
            </button>
          </div>
        </form>
      </Modal>

      {/* Student Submit Modal */}
      <Modal
        open={Boolean(submitTask)}
        onClose={() => setSubmitTask(null)}
        title="Pengumpulan Tugas"
        subtitle={submitTask ? `${submitTask.title} · Batas ${submitTask.dueDate}` : ''}
      >
        <form onSubmit={handleSubmitTask} className="space-y-4">
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs">
            <div>
              <p className="text-slate-400">Nama Siswa</p>
              <p className="font-bold text-slate-800 dark:text-slate-200">{studentName}</p>
            </div>
            <div>
              <p className="text-slate-400">NIS / Tanggal</p>
              <p className="font-bold font-mono text-slate-800 dark:text-slate-200">
                {studentNis} · {todayISO()}
              </p>
            </div>
          </div>
          <div>
            <label className={labelClass}>Jawaban Tugas</label>
            <textarea
              required
              rows={5}
              value={answerText}
              onChange={e => setAnswerText(e.target.value)}
              placeholder="Tuliskan jawaban atau ringkasan hasil pengerjaan tugasmu..."
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Lampiran File (Opsional)</label>
            <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer text-xs text-slate-600 dark:text-slate-300">
              <Upload size={15} />
              <span>{attachment ? `${attachment.name} (${attachment.size})` : 'Unggah PDF / DOCX / Gambar'}</span>
              <input type="file" onChange={handleFile} className="hidden" />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSubmitTask(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Kirim Tugas
            </button>
          </div>
        </form>
      </Modal>

      {/* Teacher View Submissions Modal */}
      <Modal
        open={Boolean(detailTask)}
        onClose={() => setDetailTask(null)}
        title={`Pengumpulan: ${detailTask?.title || ''}`}
        subtitle={detailTask ? `${detailTask.subject} · Kelas ${detailTask.targetClass}` : ''}
        maxWidth="max-w-2xl"
      >
        {detailTask && (
          <div className="space-y-3">
            {submissions.filter(s => s.assignmentId === detailTask.id).length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">Belum ada siswa yang mengumpulkan tugas ini.</p>
            ) : (
              submissions
                .filter(s => s.assignmentId === detailTask.id)
                .map(sub => (
                  <div
                    key={sub.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {sub.studentName}{' '}
                          <span className="text-xs font-mono font-normal text-slate-400">({sub.studentNis})</span>
                        </p>
                        <p className="text-[11px] text-slate-400">Dikumpulkan: {sub.submittedAt}</p>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${getStatusBadge(sub.status)}`}>
                        {sub.status}
                        {typeof sub.score === 'number' ? ` · ${sub.score}` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                      {sub.answerText}
                    </p>
                    {sub.attachment && (
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600">
                        <Paperclip size={13} />
                        {sub.attachment.name} ({sub.attachment.size})
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      {sub.syncedToReport ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                          <CheckCircle2 size={13} />
                          Tersinkron ke Nilai & Rapor
                        </span>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setGradingSub(sub);
                          setScore(sub.score ?? 85);
                          setFeedback(sub.feedback || '');
                          setSyncReport(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        {sub.status === 'Dinilai' ? 'Ubah Nilai' : 'Beri Nilai'}
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}
      </Modal>

      {/* Grade Submission Modal */}
      <Modal
        open={Boolean(gradingSub)}
        onClose={() => setGradingSub(null)}
        title="Penilaian Tugas Digital"
        subtitle={gradingSub ? `Siswa: ${gradingSub.studentName}` : ''}
      >
        <form onSubmit={handleGrade} className="space-y-4">
          <div>
            <label className={labelClass}>Nilai (0–100)</label>
            <input
              type="number"
              min={0}
              max={100}
              required
              value={score}
              onChange={e => setScore(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Feedback / Catatan Guru</label>
            <textarea
              rows={3}
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
              placeholder="Berikan apresiasi atau saran perbaikan untuk siswa..."
              className={inputClass}
            />
          </div>
          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={syncReport}
              onChange={e => setSyncReport(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Sinkronkan nilai ke modul <strong>Nilai & Rapor</strong> utama sekolah
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setGradingSub(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Nilai
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteELAssignment(deleteId);
            showToast('Tugas online dihapus', 'info');
          }
        }}
        title="Hapus Tugas Online?"
        message="Tugas yang dihapus beserta status pengumpulannya akan hilang."
        danger
      />
    </div>
  );
}
