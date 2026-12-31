import { FormEvent, useMemo, useState } from 'react';
import {
  MessageSquareHeart,
  Send,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { SurveyResponse } from '../types';
import {
  EmptyState,
  btnPrimaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';
import { formatDateID } from '../utils/helpers';

const CATEGORIES: SurveyResponse['category'][] = ['Pembelajaran', 'Fasilitas', 'Administrasi'];

export const SurveiKepuasan = () => {
  const { surveyResponses, addSurveyResponse, currentUser, language } = useApp();
  const { showToast } = useToast();

  const [category, setCategory] = useState<SurveyResponse['category']>('Pembelajaran');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const avgOverall = useMemo(() => {
    if (surveyResponses.length === 0) return 0;
    const sum = surveyResponses.reduce((acc, s) => acc + s.rating, 0);
    return Math.round((sum / surveyResponses.length) * 10) / 10;
  }, [surveyResponses]);

  const byCategory = useMemo(
    () =>
      CATEGORIES.map(cat => {
        const list = surveyResponses.filter(s => s.category === cat);
        const avg = list.length
          ? Math.round((list.reduce((acc, s) => acc + s.rating, 0) / list.length) * 10) / 10
          : 0;
        return { category: cat, count: list.length, avg };
      }),
    [surveyResponses]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('Tulis komentar atau masukan singkat terlebih dahulu.', 'error');
      return;
    }
    addSurveyResponse({
      category,
      rating,
      comment: comment.trim(),
      respondentName: isAnonymous ? 'Anonim' : currentUser?.name || 'Pengguna',
      isAnonymous,
      role: currentUser?.role || 'siswa',
    });
    showToast('Terima kasih! Masukan survei Anda telah tersimpan.', 'success');
    setComment('');
    setRating(5);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {language === 'en' ? 'Satisfaction Survey' : 'Survei Kepuasan Sekolah'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {language === 'en'
            ? 'Share feedback on learning quality, facilities, and school administration.'
            : 'Berikan penilaian kualitas pembelajaran, fasilitas, dan administrasi sekolah secara terbuka atau anonim.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className={`${cardClass} p-6 lg:col-span-5 space-y-5`}>
          <div className="flex items-center gap-2">
            <MessageSquareHeart size={18} className="text-primary-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Kirim Penilaian Anda
            </h2>
          </div>

          <div>
            <label className={labelClass}>Kategori Penilaian</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    category === cat
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Rating Kepuasan ({rating} / 5)</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map(val => {
                const active = val <= (hoverRating || rating);
                return (
                  <button
                    key={val}
                    type="button"
                    onMouseEnter={() => setHoverRating(val)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(val)}
                    className="p-1 cursor-pointer transition-transform hover:scale-110"
                    aria-label={`Beri ${val} bintang`}
                  >
                    <Star
                      size={28}
                      className={
                        active
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={labelClass}>Komentar / Saran *</label>
            <textarea
              rows={4}
              required
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Tuliskan pengalaman, apresiasi, atau saran perbaikan Anda..."
              className={inputClass}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={e => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
            />
            Kirim sebagai anonim (sembunyikan nama saya)
          </label>

          <button type="submit" className={`${btnPrimaryClass} w-full`}>
            <Send size={15} />
            Kirim Survei
          </button>
        </form>

        {/* Results Chart & Summary */}
        <div className="lg:col-span-7 space-y-6">
          <div className={`${cardClass} p-6`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Ringkasan Skor Kepuasan
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Berdasarkan {surveyResponses.length} tanggapan tersimpan secara lokal.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 px-4 py-2 rounded-xl">
                <Star size={20} className="fill-amber-400 text-amber-400" />
                <span className="text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-300">
                  {avgOverall.toFixed(1)}
                </span>
                <span className="text-xs text-amber-600/80 dark:text-amber-400">/ 5.0</span>
              </div>
            </div>

            <div className="space-y-4 mt-5">
              {byCategory.map(item => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {item.category}{' '}
                      <span className="text-slate-400 font-normal">({item.count} respon)</span>
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-100">
                      {item.avg.toFixed(1)} / 5
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary-500 transition-all duration-500"
                      style={{ width: `${(item.avg / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${cardClass} p-6`}>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4">
              Tanggapan Terbaru
            </h2>
            {surveyResponses.length === 0 ? (
              <EmptyState
                title="Belum ada tanggapan"
                description="Jadilah yang pertama mengisi survei kepuasan sekolah."
              />
            ) : (
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {surveyResponses.map(res => (
                  <div
                    key={res.id}
                    className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {res.isAnonymous ? 'Responden Anonim' : res.respondentName}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                          {res.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star
                            key={s}
                            size={12}
                            className={
                              s <= res.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {res.comment}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400">
                      {formatDateID(res.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
