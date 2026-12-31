import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Command,
  Globe,
  LayoutDashboard,
  PanelLeft,
  Printer,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { btnPrimaryClass, btnSecondaryClass } from './UI';

interface StepInfo {
  titleId: string;
  titleEn: string;
  descId: string;
  descEn: string;
  tipId: string;
  tipEn: string;
  icon: typeof LayoutDashboard;
  accent: string;
}

const STEPS: StepInfo[] = [
  {
    titleId: 'Selamat Datang di SI Sekolah SMPN 1',
    titleEn: 'Welcome to SMPN 1 School System',
    descId:
      'Semua data akademik, administrasi, presensi, nilai, hingga laporan cetak terhubung langsung di perangkat ini dengan tampilan bersih dan konsisten.',
    descEn:
      'All academic, administration, attendance, grading, and printable reports are connected seamlessly in one clean workspace.',
    tipId: 'Anda bisa memutar ulang panduan ini kapan saja melalui menu Pengaturan Tampilan.',
    tipEn: 'You can replay this tour anytime from Appearance Settings.',
    icon: Sparkles,
    accent: 'from-primary-500 to-indigo-600',
  },
  {
    titleId: 'Dashboard Utama & Widget Kustom',
    titleEn: 'Main Dashboard & Custom Widgets',
    descId:
      'Pantau ringkasan statistik siswa, guru, kehadiran, grafik nilai, dan papan pengumuman secara real-time. Atur urutan atau sembunyikan widget sesuai kebutuhan Anda.',
    descEn:
      'Monitor student counts, teacher stats, attendance, grade charts, and announcements in real time. Reorder or hide widgets as needed.',
    tipId: 'Gunakan tombol "Atur Layout" di bagian atas Dashboard.',
    tipEn: 'Use the "Customize Layout" button at the top of the Dashboard.',
    icon: LayoutDashboard,
    accent: 'from-sky-500 to-primary-600',
  },
  {
    titleId: 'Sidebar Adaptif & Navigasi Cepat',
    titleEn: 'Collapsible Sidebar & Quick Navigation',
    descId:
      'Sidebar di sisi kiri dapat diperkecil menjadi mode ikon agar ruang kerja lebih luas. Tekan shortcut Ctrl + K kapan saja untuk melompat cepat ke seluruh modul.',
    descEn:
      'Collapse the left sidebar into icon-only mode for extra workspace. Press Ctrl + K anytime to jump quickly across all modules.',
    tipId: 'Coba tekan Ctrl + K (atau Cmd + K di Mac) setelah panduan selesai.',
    tipEn: 'Try pressing Ctrl + K (or Cmd + K on Mac) after the tour.',
    icon: Command,
    accent: 'from-indigo-500 to-violet-600',
  },
  {
    titleId: 'Bilingual ID / EN & Tema Gelap',
    titleEn: 'Bilingual ID / EN & Dark Mode',
    descId:
      'Ganti bahasa antarmuka antara Bahasa Indonesia dan English langsung dari bilah atas, lengkap dengan pilihan mode terang/gelap serta 6 warna aksen.',
    descEn:
      'Switch interface language between Indonesian and English directly from the top bar, along with light/dark mode and 6 accent presets.',
    tipId: 'Preferensi bahasa, tema, dan warna tersimpan otomatis di browser Anda.',
    tipEn: 'Language, theme, and color preferences are saved automatically.',
    icon: Globe,
    accent: 'from-emerald-500 to-teal-600',
  },
  {
    titleId: 'Pusat Cetak Universal A4',
    titleEn: 'Universal A4 Print Center',
    descId:
      'Cetak Rapor, Rekap Absensi, Jadwal Pelajaran, Kartu Pelajar/Guru ber-QR, Sertifikat, dan Laporan SPP langsung dalam tata letak A4 siap cetak.',
    descEn:
      'Print Report Cards, Attendance Summaries, Schedules, QR ID Cards, Certificates, and SPP Reports in clean A4 print-ready layouts.',
    tipId: 'Buka menu "Pusat Cetak" pada grup Layanan untuk melihat semua dokumen.',
    tipEn: 'Open "Universal Print Center" under Services to access all documents.',
    icon: Printer,
    accent: 'from-amber-500 to-orange-600',
  },
];

export const InteractiveOnboarding = () => {
  const { onboardingDone, completeOnboarding, language } = useApp();
  const [step, setStep] = useState(0);

  if (onboardingDone) return null;

  const current = STEPS[step];
  const Icon = current.icon;
  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;
  const isEn = language === 'en';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 no-print"
      >
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Visual Header */}
          <div className={`relative p-6 bg-gradient-to-br ${current.accent} text-white`}>
            <button
              type="button"
              onClick={completeOnboarding}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
              aria-label={isEn ? 'Skip tour' : 'Lewati tur'}
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shadow-inner">
                <Icon size={24} />
              </div>
              <div className="text-xs font-mono uppercase tracking-wider text-white/80">
                {isEn ? `Step ${step + 1} of ${STEPS.length}` : `Langkah ${step + 1} dari ${STEPS.length}`}
              </div>
            </div>

            <h2 className="text-xl font-bold leading-snug">
              {isEn ? current.titleEn : current.titleId}
            </h2>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn ? current.descEn : current.descId}
            </p>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <PanelLeft size={15} className="text-primary-500 shrink-0 mt-0.5" />
              <span>{isEn ? current.tipEn : current.tipId}</span>
            </div>

            {/* Step Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {STEPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Langkah ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === step
                      ? 'w-6 bg-primary-500'
                      : 'w-1.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={completeOnboarding}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 px-2 py-1.5 cursor-pointer"
              >
                {isEn ? 'Skip' : 'Lewati'}
              </button>

              <div className="flex items-center gap-2">
                {!isFirst && (
                  <button
                    type="button"
                    onClick={() => setStep(s => Math.max(0, s - 1))}
                    className={btnSecondaryClass}
                  >
                    <ChevronLeft size={15} />
                    {isEn ? 'Back' : 'Sebelumnya'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (isLast) completeOnboarding();
                    else setStep(s => s + 1);
                  }}
                  className={btnPrimaryClass}
                >
                  {isLast ? (isEn ? 'Finish' : 'Selesai') : isEn ? 'Next' : 'Selanjutnya'}
                  {!isLast && <ChevronRight size={15} />}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
