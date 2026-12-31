import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export function GlobalLoadingScreen({ visible }: { visible: boolean }) {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    if (!visible) return;
    setProgress(15);
    const t1 = setTimeout(() => setProgress(48), 180);
    const t2 = setTimeout(() => setProgress(82), 450);
    const t3 = setTimeout(() => setProgress(100), 750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.01 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#f8fafc] dark:bg-slate-950 px-6 select-none"
          role="status"
          aria-live="polite"
        >
          {/* Subtle geometric background accents */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40 dark:opacity-20">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary-100 dark:bg-primary-700/30 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-primary-100 dark:bg-primary-700/30 blur-3xl" />
          </div>

          <div className="relative flex flex-col items-center text-center max-w-xs w-full">
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-16 h-16 rounded-2xl bg-accent-gradient text-white flex items-center justify-center text-2xl font-bold shadow-lg mb-5"
            >
              1
            </motion.div>

            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              SMP Negeri 1
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-6">
              Menyiapkan Sistem Informasi Sekolah
            </p>

            {/* Animated Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-primary-500"
                initial={{ width: '10%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
