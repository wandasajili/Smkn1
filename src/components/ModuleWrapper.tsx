import { ReactNode, useState } from 'react';
import { motion } from 'motion/react';
import { HelpCircle, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NAV_ITEMS } from '../config/navigation';
import { Modal, btnPrimaryClass, btnSecondaryClass } from './UI';

export const ModuleWrapper = ({
  children,
  title,
  subtitle,
  action,
  hideHelp = false,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  hideHelp?: boolean;
}) => {
  const { activeModule, navigate, allowedModules } = useApp();
  const [helpOpen, setHelpOpen] = useState(false);

  const navConfig = NAV_ITEMS.find(item => item.id === activeModule);
  const canOpenBantuan = allowedModules.includes('bantuan') && activeModule !== 'bantuan';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-7xl mx-auto space-y-6 pb-8"
    >
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 no-print">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {title && (
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {title}
                </h2>
              )}
              {!hideHelp && navConfig && (
                <button
                  type="button"
                  onClick={() => setHelpOpen(true)}
                  title={`Bantuan modul ${navConfig.label}`}
                  aria-label={`Bantuan modul ${navConfig.label}`}
                  className="p-1 rounded-full text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-500/15 transition-colors cursor-pointer shrink-0"
                >
                  <HelpCircle size={17} />
                </button>
              )}
            </div>
            {subtitle && (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
            )}
          </div>
          {action && <div className="flex items-center gap-2 shrink-0 flex-wrap">{action}</div>}
        </div>
      )}
      {children}

      {navConfig && (
        <Modal
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
          title={`Panduan: ${navConfig.label}`}
          subtitle="Petunjuk singkat penggunaan modul ini"
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {navConfig.helpSummary}
            </p>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              Catatan: Aplikasi ini merupakan simulasi demo berbasis <strong className="text-slate-700 dark:text-slate-200">localStorage</strong> di peramban Anda. Perubahan tersimpan secara otomatis dan dapat dicadangkan kapan saja melalui menu Aktivitas &amp; Data.
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setHelpOpen(false)} className={btnSecondaryClass}>
                Tutup
              </button>
              {canOpenBantuan && (
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    navigate('bantuan');
                  }}
                  className={btnPrimaryClass}
                >
                  <BookOpen size={15} /> Pusat Bantuan Lengkap
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </motion.div>
  );
};
