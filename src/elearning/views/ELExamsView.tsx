import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Database,
  GraduationCap,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../components/ToastProvider';
import { useELearning } from '../ELearningContext';
import { ELBankQuestion, ELExam, ELExamQuestion } from '../types';
import { getVisibleCourses, isTeacherOrAdmin, resolveLinkedStudent } from '../utils';
import { todayISO, uid } from '../../utils/helpers';
import {
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
} from '../../components/UI';

// Feature 94: Ujian Online (Pilihan Ganda & Benar/Salah + Timer + Koreksi Otomatis)
export function ELExamsView() {
  const { currentUser, students } = useApp();
  const {
    courses,
    exams,
    examAttempts,
    elBankQuestions,
    addELExam,
    deleteELExam,
    submitExamAttempt,
  } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));
  const studentId = linked?.id || currentUser?.id || 's1';
  const studentName = linked?.name || currentUser?.name || 'Siswa';

  const [createOpen, setCreateOpen] = useState(false);
  const [activeExam, setActiveExam] = useState<ELExam | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resultSummary, setResultSummary] = useState<{
    exam: ELExam;
    score: number;
    correct: number;
    answers: Record<string, number>;
  } | null>(null);

  // Create form
  const [courseId, setCourseId] = useState(visibleCourses[0]?.id || courses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO());
  const [startTime, setStartTime] = useState('09:00');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [selectedBankIds, setSelectedBankIds] = useState<string[]>([]);
  const [tfStatement, setTfStatement] = useState('');
  const [tfAnswer, setTfAnswer] = useState<0 | 1>(0);

  useEffect(() => {
    if (!activeExam) return;
    const t = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [activeExam]);

  const startExam = (exam: ELExam) => {
    setActiveExam(exam);
    setAnswers({});
    setSecondsLeft(exam.durationMinutes * 60);
    setResultSummary(null);
  };

  const finishExam = () => {
    if (!activeExam) return;
    let correct = 0;
    activeExam.questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) correct += 1;
    });
    const score = activeExam.questions.length > 0
      ? Math.round((correct / activeExam.questions.length) * 100)
      : 0;
    submitExamAttempt({
      examId: activeExam.id,
      studentId,
      studentName,
      answers,
      score,
      correctCount: correct,
      totalQuestions: activeExam.questions.length,
    });
    setResultSummary({ exam: activeExam, score, correct, answers });
    setActiveExam(null);
    showToast(`Ujian selesai! Skor kamu: ${score}`, 'success');
  };

  const handleCreateExam = (e: FormEvent) => {
    e.preventDefault();
    const course = courses.find(c => c.id === courseId);
    if (!title.trim() || !course) return;
    const picked: ELExamQuestion[] = elBankQuestions
      .filter(q => selectedBankIds.includes(q.id))
      .map(q => ({
        id: uid('eq'),
        type: 'pg',
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      }));
    if (tfStatement.trim()) {
      picked.push({
        id: uid('eq'),
        type: 'tf',
        question: tfStatement.trim(),
        options: ['Benar', 'Salah'],
        correctAnswer: tfAnswer,
        explanation: `Pernyataan bernilai ${tfAnswer === 0 ? 'Benar' : 'Salah'}.`,
      });
    }
    if (picked.length === 0) {
      showToast('Pilih minimal 1 soal dari Bank Soal atau isi soal Benar/Salah', 'warning');
      return;
    }
    addELExam({
      courseId: course.id,
      title: title.trim(),
      subject: course.subject,
      targetClass: course.className,
      date,
      startTime,
      durationMinutes: Number(durationMinutes) || 20,
      questions: picked,
      createdBy: currentUser?.name || 'Guru',
    });
    showToast('Ujian online berhasil dijadwalkan', 'success');
    setTitle('');
    setSelectedBankIds([]);
    setTfStatement('');
    setCreateOpen(false);
  };

  const scopedExams = exams.filter(e => visibleIds.has(e.courseId));

  if (activeExam) {
    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const ss = String(secondsLeft % 60).padStart(2, '0');
    return (
      <div className="space-y-5 max-w-3xl mx-auto">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div>
            <p className="text-xs text-blue-100">{activeExam.subject} · Kelas {activeExam.targetClass}</p>
            <h1 className="text-xl font-extrabold mt-0.5">{activeExam.title}</h1>
          </div>
          <div className="text-right bg-white/15 px-4 py-2 rounded-xl backdrop-blur-xs">
            <p className="text-[10px] uppercase tracking-wider text-blue-100">Sisa Waktu</p>
            <p className="text-xl font-extrabold font-mono">{mm}:{ss}</p>
          </div>
        </div>

        <div className="space-y-4">
          {activeExam.questions.map((q, idx) => (
            <div key={q.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                  Soal {idx + 1} · {q.type === 'pg' ? 'Pilihan Ganda' : 'Benar / Salah'}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{q.question}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                      className={`text-left px-4 py-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                        chosen
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <span className="font-mono font-bold mr-2">
                        {q.type === 'pg' ? String.fromCharCode(65 + optIdx) + '.' : ''}
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button type="button" onClick={() => setActiveExam(null)} className={btnSecondaryClass}>
            Batalkan
          </button>
          <button type="button" onClick={finishExam} className={btnPrimaryClass}>
            Selesai & Koreksi Otomatis
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Ujian Online</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Ujian pilihan ganda dan benar/salah dengan penghitung waktu serta koreksi otomatis.
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setCreateOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} />
            Buat Ujian Online
          </button>
        )}
      </div>

      {resultSummary && (
        <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Hasil Ujian: {resultSummary.exam.title}</p>
              <p className="text-2xl font-extrabold font-mono text-emerald-800 dark:text-emerald-200 mt-0.5">
                Skor {resultSummary.score}/100 ({resultSummary.correct}/{resultSummary.exam.questions.length} benar)
              </p>
            </div>
            <button type="button" onClick={() => setResultSummary(null)} className={btnSecondaryClass}>
              Tutup
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {resultSummary.exam.questions.map((q, i) => {
              const ok = resultSummary.answers[q.id] === q.correctAnswer;
              return (
                <div key={q.id} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs">
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    {i + 1}. {ok ? '✓ Benar' : '✗ Kurang Tepat'}
                  </p>
                  <p className="text-slate-500 mt-1">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {scopedExams.length === 0 ? (
        <EmptyState
          title="Belum ada ujian online"
          description="Jadwal ujian online akan muncul di sini."
          icon={<GraduationCap size={22} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scopedExams.map(ex => {
            const myAttempt = examAttempts.find(a => a.examId === ex.id && a.studentId === studentId);
            const allAttempts = examAttempts.filter(a => a.examId === ex.id);
            return (
              <div
                key={ex.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300">
                      {ex.subject} · Kelas {ex.targetClass}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-2">{ex.title}</h3>
                  </div>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteELExam(ex.id);
                        showToast('Ujian dihapus', 'info');
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="font-mono">{ex.date} · {ex.startTime}</span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Clock size={13} />
                    {ex.durationMinutes} mnt
                  </span>
                  <span className="font-mono">{ex.questions.length} soal</span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  {canManage ? (
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {allAttempts.length} peserta sudah mengerjakan
                    </span>
                  ) : myAttempt ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 size={14} />
                      Skor Terakhir: {myAttempt.score}
                    </span>
                  ) : (
                    <span className="text-xs text-amber-600 font-semibold">Belum dikerjakan</span>
                  )}
                  <button
                    type="button"
                    onClick={() => startExam(ex)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Play size={13} className="fill-white" />
                    {myAttempt ? 'Ulangi Ujian' : 'Mulai Ujian'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Exam Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Buat Ujian Online" maxWidth="max-w-xl">
        <form onSubmit={handleCreateExam} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <label className={labelClass}>Durasi (menit)</label>
              <input
                type="number"
                min={5}
                value={durationMinutes}
                onChange={e => setDurationMinutes(Number(e.target.value))}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Judul Ujian</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Tanggal</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Jam Mulai</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Pilih Soal dari Bank Soal E-Learning</label>
            <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
              {elBankQuestions.map(q => (
                <label key={q.id} className="flex items-start gap-2 text-xs p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedBankIds.includes(q.id)}
                    onChange={e =>
                      setSelectedBankIds(prev =>
                        e.target.checked ? [...prev, q.id] : prev.filter(id => id !== q.id)
                      )
                    }
                    className="mt-0.5"
                  />
                  <span>
                    <strong className="text-blue-600">[{q.subject}]</strong> {q.question}
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2">
            <label className={labelClass}>Tambah Soal Benar / Salah (Opsional)</label>
            <input
              value={tfStatement}
              onChange={e => setTfStatement(e.target.value)}
              placeholder="Contoh: Air mendidih pada suhu 100°C di tekanan 1 atm."
              className={inputClass}
            />
            <div className="flex gap-3 text-xs font-semibold">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" checked={tfAnswer === 0} onChange={() => setTfAnswer(0)} />
                Benar
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" checked={tfAnswer === 1} onChange={() => setTfAnswer(1)} />
                Salah
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Ujian
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// Feature 95: Bank Soal E-Learning
export function ELBankSoalView() {
  const { currentUser } = useApp();
  const { elBankQuestions, addELBankQuestion, deleteELBankQuestion, globalSearch } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const [modalOpen, setModalOpen] = useState(false);
  const [subject, setSubject] = useState('Matematika');
  const [difficulty, setDifficulty] = useState<ELBankQuestion['difficulty']>('Mudah');
  const [question, setQuestion] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [explanation, setExplanation] = useState('');

  const filtered = elBankQuestions.filter(q => {
    if (!globalSearch.trim()) return true;
    const s = globalSearch.toLowerCase();
    return q.question.toLowerCase().includes(s) || q.subject.toLowerCase().includes(s);
  });

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !optA.trim() || !optB.trim()) return;
    addELBankQuestion({
      subject: subject.trim(),
      difficulty,
      question: question.trim(),
      options: [optA.trim(), optB.trim(), optC.trim() || '-', optD.trim() || '-'],
      correctAnswer,
      explanation: explanation.trim() || 'Jawaban sesuai konsep utama pembelajaran.',
      createdBy: currentUser?.name || 'Guru',
    });
    showToast('Soal ditambahkan ke Bank Soal E-Learning', 'success');
    setQuestion('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setExplanation('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Bank Soal E-Learning</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Koleksi soal pilihan ganda siap pakai untuk dirakit menjadi Ujian Online.
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} />
            Tambah Soal
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Bank soal masih kosong"
          description="Tambahkan soal latihan agar dapat dipakai ulang pada ujian online."
          icon={<Database size={22} />}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((q, idx) => (
            <div key={q.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                    {q.subject}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      q.difficulty === 'Sulit'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : q.difficulty === 'Sedang'
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {q.difficulty}
                  </span>
                </div>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteELBankQuestion(q.id);
                      showToast('Soal dihapus', 'info');
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {idx + 1}. {q.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, i) => (
                  <div
                    key={i}
                    className={`px-3 py-2 rounded-xl text-xs border ${
                      i === q.correctAnswer
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 font-semibold text-emerald-800 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <strong className="font-mono mr-1.5">{String.fromCharCode(65 + i)}.</strong>
                    {opt}
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                <strong>Pembahasan:</strong> {q.explanation}
              </p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Soal ke Bank Soal" maxWidth="max-w-xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Mata Pelajaran</label>
              <input required value={subject} onChange={e => setSubject(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Tingkat Kesulitan</label>
              <select
                value={difficulty}
                onChange={e => setDifficulty(e.target.value as ELBankQuestion['difficulty'])}
                className={inputClass}
              >
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="Sulit">Sulit</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Pertanyaan</label>
            <textarea required rows={3} value={question} onChange={e => setQuestion(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Opsi A" value={optA} onChange={e => setOptA(e.target.value)} className={inputClass} />
            <input required placeholder="Opsi B" value={optB} onChange={e => setOptB(e.target.value)} className={inputClass} />
            <input placeholder="Opsi C" value={optC} onChange={e => setOptC(e.target.value)} className={inputClass} />
            <input placeholder="Opsi D" value={optD} onChange={e => setOptD(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Kunci Jawaban</label>
            <select value={correctAnswer} onChange={e => setCorrectAnswer(Number(e.target.value))} className={inputClass}>
              <option value={0}>A</option>
              <option value={1}>B</option>
              <option value={2}>C</option>
              <option value={3}>D</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Pembahasan</label>
            <textarea rows={2} value={explanation} onChange={e => setExplanation(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Soal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
