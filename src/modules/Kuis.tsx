import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Timer, RotateCcw, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { QUIZ_DB } from '../data/quizData';
import { QuizQuestion, Difficulty } from '../types';
import { useApp } from '../context/AppContext';
import { formatDateID } from '../utils/helpers';
import { btnPrimaryClass, btnSecondaryClass, cardClass } from '../components/UI';

type QuizState = 'setup' | 'playing' | 'result';

export default function KuisInteraktif() {
  const { quizHistory, addQuizHistory, bankQuestions } = useApp();

  const [state, setState] = useState<QuizState>('setup');
  const [subject, setSubject] = useState<string>('Matematika');
  const [difficulty, setDifficulty] = useState<Difficulty>('Mudah');

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const combinedQuestions: QuizQuestion[] = [
    ...QUIZ_DB,
    ...bankQuestions.map((bq, i) => ({
      id: 10000 + i,
      subject: bq.subject,
      difficulty: bq.difficulty,
      question: bq.question,
      options: bq.options,
      correctAnswer: bq.correctAnswer,
      explanation: bq.explanation,
    })),
  ];

  const subjects = Array.from(new Set(combinedQuestions.map(q => q.subject)));
  const currentQ = questions[currentIndex];

  const startQuiz = () => {
    const exact = combinedQuestions.filter(q => q.subject === subject && q.difficulty === difficulty);
    const fallback = combinedQuestions.filter(q => q.subject === subject);
    const qList = exact.length > 0 ? exact : fallback;
    if (qList.length === 0) return;
    setQuestions(qList);
    setCurrentIndex(0);
    setScore(0);
    setState('playing');
    setHasAnswered(false);
    setSelectedOption(null);
    setTimeLeft(30);
  };

  useEffect(() => {
    if (state !== 'playing' || hasAnswered) return;
    if (timeLeft <= 0) {
      setHasAnswered(true);
      setSelectedOption(-1);
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, state, hasAnswered]);

  const handleAnswer = (optionIdx: number) => {
    if (hasAnswered || !currentQ) return;
    setHasAnswered(true);
    setSelectedOption(optionIdx);
    if (optionIdx === currentQ.correctAnswer) {
      setScore(s => s + Math.round(100 / questions.length));
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
      setHasAnswered(false);
      setSelectedOption(null);
      setTimeLeft(30);
    } else {
      const totalQ = questions.length || 5;
      const correct = Math.round((score / 100) * totalQ);
      addQuizHistory({
        subject,
        difficulty,
        score,
        correctCount: correct,
        totalQuestions: totalQ,
      });
      setState('result');
    }
  };

  return (
    <ModuleWrapper
      title="Kuis Interaktif"
      subtitle="Latih pemahaman materi dengan soal berwaktu dan riwayat skor tersimpan otomatis"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {state === 'setup' && (
          <>
            <div className={`${cardClass} p-6 sm:p-8`}>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 text-center">
                Uji Pengetahuanmu
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center mt-1 mb-8">
                Pilih mata pelajaran dan tingkat kesulitan untuk memulai sesi kuis (terintegrasi dengan {bankQuestions.length} soal Bank Soal).
              </p>

              <div className="grid sm:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    Mata Pelajaran
                  </label>
                  <div className="space-y-2">
                    {subjects.map(sub => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSubject(sub)}
                        className={`w-full text-left p-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                          subject === sub
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    Tingkat Kesulitan
                  </label>
                  <div className="space-y-2">
                    {(['Mudah', 'Sedang', 'Sulit'] as Difficulty[]).map(d => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`w-full text-left p-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                          difficulty === d
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button type="button" onClick={startQuiz} className={`${btnPrimaryClass} px-10 py-3`}>
                  Mulai Kuis
                </button>
              </div>
            </div>

            {quizHistory.length > 0 && (
              <div className={`${cardClass} p-6`}>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                  <Trophy size={16} className="text-amber-500" /> Riwayat Skor Terbaru
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="py-2 pr-3 font-semibold">Tanggal</th>
                        <th className="py-2 px-3 font-semibold">Peserta</th>
                        <th className="py-2 px-3 font-semibold">Mapel</th>
                        <th className="py-2 px-3 font-semibold">Tingkat</th>
                        <th className="py-2 pl-3 text-right font-semibold">Skor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {quizHistory.slice(0, 6).map(h => (
                        <tr key={h.id}>
                          <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {formatDateID(h.date)}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">{h.userName}</td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{h.subject}</td>
                          <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">{h.difficulty}</td>
                          <td className={`py-2.5 pl-3 text-right font-mono tabular-nums font-bold ${h.score >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                            {h.score}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {state === 'playing' && currentQ && (
          <div className={`${cardClass} p-6 sm:p-8`}>
            <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  Soal {currentIndex + 1} / {questions.length}
                </span>{' '}
                · {subject} · {difficulty}
              </div>
              <div
                className={`flex items-center gap-1.5 font-mono tabular-nums font-bold text-sm ${
                  timeLeft <= 5 && !hasAnswered ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <Timer size={16} /> 00:{String(timeLeft).padStart(2, '0')}
              </div>
            </div>

            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-6">
              <div
                className={`h-full transition-all duration-700 ${timeLeft <= 5 ? 'bg-red-500' : 'bg-primary-500'}`}
                style={{ width: `${(timeLeft / 30) * 100}%` }}
              />
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mb-6 leading-relaxed">
              {currentQ.question}
            </h3>

            <div className="space-y-2.5 mb-6">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctAnswer;
                let style = 'border-slate-200 dark:border-slate-700 hover:border-primary-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200';
                if (hasAnswered) {
                  if (isCorrect) {
                    style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                  } else if (isSelected) {
                    style = 'border-red-500 bg-red-50 dark:bg-red-500/15 text-red-800 dark:text-red-200';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleAnswer(idx)}
                    className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span>
                      {String.fromCharCode(65 + idx)}. {opt}
                    </span>
                    {hasAnswered && isCorrect && <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
                    {hasAnswered && isSelected && !isCorrect && <XCircle size={18} className="text-red-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {hasAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white"
                >
                  <div className="text-xs font-bold text-blue-300 mb-1">Pembahasan</div>
                  <p className="text-xs text-slate-200 leading-relaxed">{currentQ.explanation}</p>
                  <div className="flex justify-end mt-4">
                    <button
                      type="button"
                      onClick={nextQuestion}
                      className="px-5 py-2 text-xs font-bold rounded-lg bg-white text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      {currentIndex < questions.length - 1 ? 'Soal Berikutnya' : 'Lihat Hasil'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {state === 'result' && (
          <div className={`${cardClass} p-8 sm:p-10 text-center`}>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Kuis Selesai</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-6">
              {subject} · {difficulty}
            </p>
            <div className="text-6xl font-bold font-mono tabular-nums text-primary-600 dark:text-primary-400 mb-2">
              {score}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-8">
              Skor berhasil disimpan ke riwayat lokal.
            </p>
            <div className="flex justify-center gap-3">
              <button type="button" onClick={() => setState('setup')} className={btnSecondaryClass}>
                Kembali ke Menu
              </button>
              <button type="button" onClick={startQuiz} className={btnPrimaryClass}>
                <RotateCcw size={15} /> Ulangi Kuis
              </button>
            </div>
          </div>
        )}
      </div>
    </ModuleWrapper>
  );
}
