import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { BankQuestion, Difficulty } from '../types';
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

const DIFF_STYLE: Record<Difficulty, string> = {
  Mudah: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Sedang: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  Sulit: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
};

export const BankSoal = () => {
  const {
    bankQuestions,
    subjectItems,
    addBankQuestion,
    deleteBankQuestion,
    currentUser,
    allowedModules,
    navigate,
    language,
  } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [diffFilter, setDiffFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<BankQuestion | null>(null);

  const subjects = useMemo(() => {
    const s = new Set<string>(subjectItems.map(i => i.name));
    bankQuestions.forEach(q => s.add(q.subject));
    return Array.from(s).sort();
  }, [subjectItems, bankQuestions]);

  const [form, setForm] = useState({
    subject: subjects[0] || 'Matematika',
    difficulty: 'Mudah' as Difficulty,
    question: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctAnswer: 0,
    explanation: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bankQuestions.filter(item => {
      const matchSub = subjectFilter === 'ALL' || item.subject === subjectFilter;
      const matchDiff = diffFilter === 'ALL' || item.difficulty === diffFilter;
      const matchQ =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q);
      return matchSub && matchDiff && matchQ;
    });
  }, [bankQuestions, query, subjectFilter, diffFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const options = [form.optA.trim(), form.optB.trim(), form.optC.trim(), form.optD.trim()];
    if (!form.question.trim() || options.some(o => !o)) {
      showToast('Isi pertanyaan dan keempat pilihan jawaban.', 'error');
      return;
    }
    addBankQuestion({
      subject: form.subject,
      difficulty: form.difficulty,
      question: form.question.trim(),
      options,
      correctAnswer: form.correctAnswer,
      explanation: form.explanation.trim() || 'Pembahasan belum ditambahkan.',
      createdBy: currentUser?.name || 'Guru',
    });
    showToast('Soal berhasil disimpan dan otomatis tersedia di Kuis Interaktif.', 'success');
    setModalOpen(false);
    setForm(f => ({
      ...f,
      question: '',
      optA: '',
      optB: '',
      optC: '',
      optD: '',
      correctAnswer: 0,
      explanation: '',
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Digital Question Bank' : 'Bank Soal Digital'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Manage reusable multiple-choice questions synced directly into the Interactive Quiz.'
              : 'Kelola soal pilihan ganda lengkap dengan kunci dan pembahasan yang langsung terhubung ke Kuis Interaktif.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {allowedModules.includes('kuis') && (
            <button type="button" onClick={() => navigate('kuis')} className={btnSecondaryClass}>
              <Play size={15} />
              Uji di Kuis
            </button>
          )}
          {canManage && (
            <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
              <Plus size={16} />
              Tambah Soal
            </button>
          )}
        </div>
      </div>

      {/* Sync Info Strip */}
      <div className={`${cardClass} p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-primary-50/50 dark:bg-primary-950/20 border-primary-100 dark:border-primary-900/40`}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
            <Database size={18} />
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300">
            Tersedia <strong className="font-mono tabular-nums">{bankQuestions.length}</strong> soal kustom di Bank Soal yang otomatis digabungkan ke modul <strong>Kuis Interaktif</strong>.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className={`${cardClass} p-4 flex flex-col md:flex-row gap-3`}>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Cari isi soal atau pembahasan..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <select
          value={subjectFilter}
          onChange={e => setSubjectFilter(e.target.value)}
          className={`${inputClass} md:w-48`}
        >
          <option value="ALL">Semua Mapel</option>
          {subjects.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={diffFilter}
          onChange={e => setDiffFilter(e.target.value)}
          className={`${inputClass} md:w-40`}
        >
          <option value="ALL">Semua Tingkat</option>
          <option value="Mudah">Mudah</option>
          <option value="Sedang">Sedang</option>
          <option value="Sulit">Sulit</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState
            title="Soal tidak ditemukan"
            description="Ubah filter pencarian atau tambahkan soal pilihan ganda baru."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((q, idx) => (
            <div key={q.id} className={`${cardClass} p-5 flex flex-col gap-3`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono font-bold text-slate-500">#{idx + 1}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                    {q.subject}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${DIFF_STYLE[q.difficulty]}`}>
                    {q.difficulty}
                  </span>
                </div>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => setDeleting(q)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                    aria-label="Hapus soal"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                {q.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = optIdx === q.correctAnswer;
                  return (
                    <div
                      key={optIdx}
                      className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 ${
                        isCorrect
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span className="font-mono font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                      <span className="flex-1">{opt}</span>
                      {isCorrect && <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">Pembahasan:</strong> {q.explanation}
              </div>
              <p className="text-[11px] text-slate-400">Dibuat oleh {q.createdBy}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Soal Baru" maxWidth="max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Mata Pelajaran</label>
              <select
                value={form.subject}
                onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                className={inputClass}
              >
                {subjects.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Tingkat Kesulitan</label>
              <select
                value={form.difficulty}
                onChange={e => setForm(f => ({ ...f, difficulty: e.target.value as Difficulty }))}
                className={inputClass}
              >
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="Sulit">Sulit</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Pertanyaan *</label>
            <textarea
              rows={3}
              required
              value={form.question}
              onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
              placeholder="Tulis pertanyaan pilihan ganda..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Pilihan A *</label>
              <input type="text" required value={form.optA} onChange={e => setForm(f => ({ ...f, optA: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Pilihan B *</label>
              <input type="text" required value={form.optB} onChange={e => setForm(f => ({ ...f, optB: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Pilihan C *</label>
              <input type="text" required value={form.optC} onChange={e => setForm(f => ({ ...f, optC: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Pilihan D *</label>
              <input type="text" required value={form.optD} onChange={e => setForm(f => ({ ...f, optD: e.target.value }))} className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Kunci Jawaban</label>
            <select
              value={form.correctAnswer}
              onChange={e => setForm(f => ({ ...f, correctAnswer: Number(e.target.value) }))}
              className={inputClass}
            >
              <option value={0}>A</option>
              <option value={1}>B</option>
              <option value={2}>C</option>
              <option value={3}>D</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Pembahasan</label>
            <textarea
              rows={2}
              value={form.explanation}
              onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))}
              placeholder="Jelaskan alasan jawaban yang benar..."
              className={inputClass}
            />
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

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteBankQuestion(deleting.id);
            showToast('Soal dihapus dari bank soal.', 'info');
          }
        }}
        title="Hapus Soal?"
        message="Soal ini akan dihapus dari Bank Soal dan tidak lagi muncul pada Kuis Interaktif."
        confirmLabel="Ya, Hapus"
        danger
      />
    </div>
  );
};
