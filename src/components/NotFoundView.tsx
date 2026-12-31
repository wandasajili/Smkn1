import { Compass, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { btnPrimaryClass, cardClass } from './UI';

export function NotFoundView({
  routeLabel,
  onGoHome,
}: {
  routeLabel?: string | null;
  onGoHome: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-xl mx-auto my-12"
    >
      <div className={`${cardClass} p-8 sm:p-10 text-center`}>
        <div className="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center mx-auto mb-5">
          <Compass size={32} />
        </div>
        <div className="font-mono text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          404
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-2">
          Halaman Tidak Ditemukan
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed max-w-sm mx-auto">
          {routeLabel
            ? `Navigasi "${routeLabel}" tidak tersedia atau berada di luar hak akses akun Anda.`
            : 'Halaman yang Anda cari tidak tersedia atau telah dipindahkan.'}
        </p>
        <div className="mt-6">
          <button type="button" onClick={onGoHome} className={btnPrimaryClass}>
            <ArrowLeft size={16} /> Kembali ke Dashboard
          </button>
        </div>
      </div>
    </motion.div>
  );
}
