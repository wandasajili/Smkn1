import {
  Check,
  Compass,
  Globe,
  Moon,
  Palette,
  PanelLeft,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Sun,
  Type,
  LayoutList,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { btnSecondaryClass, cardClass } from '../components/UI';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { AccentColor, DensityOption, FontSizeOption } from '../types';

const ACCENT_PRESETS: Array<{ id: AccentColor; label: string; swatch: string; desc: string }> = [
  { id: 'blue', label: 'Biru Klasik', swatch: '#1a73e8', desc: 'Geometric Balance' },
  { id: 'indigo', label: 'Indigo', swatch: '#4f46e5', desc: 'Modern & tenang' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669', desc: 'Segar & alami' },
  { id: 'teal', label: 'Teal', swatch: '#0d9488', desc: 'Profesional' },
  { id: 'rose', label: 'Rose', swatch: '#e11d48', desc: 'Energik & tegas' },
  { id: 'amber', label: 'Amber', swatch: '#d97706', desc: 'Hangat & jelas' },
];

const FONT_OPTIONS: Array<{ id: FontSizeOption; label: string; sample: string }> = [
  { id: 'small', label: 'Kecil', sample: '14.5px · Ringkas' },
  { id: 'normal', label: 'Normal', sample: '16px · Standar' },
  { id: 'large', label: 'Besar', sample: '17.5px · Nyaman dibaca' },
];

const DENSITY_OPTIONS: Array<{ id: DensityOption; label: string; desc: string }> = [
  { id: 'comfortable', label: 'Nyaman', desc: 'Ruang lega antar elemen & tabel' },
  { id: 'compact', label: 'Ringkas', desc: 'Muat lebih banyak data dalam satu layar' },
];

export default function PengaturanTampilan() {
  const {
    theme,
    toggleTheme,
    language,
    setLanguage,
    resetOnboarding,
    appearance,
    updateAppearance,
    resetAppearance,
    triggerNotFound,
  } = useApp();
  const { showToast } = useToast();

  const handleReset = () => {
    resetAppearance();
    showToast('Pengaturan tampilan dikembalikan ke default.', 'info');
  };

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Pengaturan Tampilan
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Personalisasi warna aksen, tema, ukuran font, kepadatan layar, sidebar, dan animasi. Semua pilihan tersimpan otomatis di peramban.
          </p>
        </div>
        <button type="button" onClick={handleReset} className={`${btnSecondaryClass} self-start sm:self-auto`}>
          <RotateCcw size={15} /> Kembalikan Default
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Accent Color Preset */}
        <div className={`${cardClass} lg:col-span-7 p-6`}>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <Palette size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Warna Tema Aksen</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ubah aksen tombol, navigasi aktif, banner dashboard, dan grafik.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ACCENT_PRESETS.map(preset => {
              const active = appearance.accentColor === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => updateAppearance({ accentColor: preset.id })}
                  className={`relative flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-500/10 ring-1 ring-primary-500/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span
                    className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-white shadow-xs"
                    style={{ backgroundColor: preset.swatch }}
                  >
                    {active && <Check size={16} />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {preset.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Light / Dark Mode */}
        <div className={`${cardClass} lg:col-span-5 p-6 flex flex-col`}>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Mode Terang / Gelap</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sesuaikan pencahayaan antarmuka dengan lingkungan kerja.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-auto">
            <button
              type="button"
              onClick={() => theme === 'dark' && toggleTheme()}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                theme === 'light'
                  ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-500/10'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Sun size={20} className="text-amber-500 mb-2" />
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Mode Terang</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Bersih & kontras tinggi
              </div>
            </button>
            <button
              type="button"
              onClick={() => theme === 'light' && toggleTheme()}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-500/10'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Moon size={20} className="text-indigo-400 mb-2" />
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Mode Gelap</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Nyaman di ruang redup
              </div>
            </button>
          </div>
        </div>

        {/* Font Size */}
        <div className={`${cardClass} lg:col-span-6 p-6`}>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <Type size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Ukuran Font</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ubah skala teks di seluruh halaman secara instan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {FONT_OPTIONS.map(opt => {
              const active = appearance.fontSize === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateAppearance({ fontSize: opt.id })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-500/10 text-primary-700 dark:text-primary-300'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {opt.sample}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Density */}
        <div className={`${cardClass} lg:col-span-6 p-6`}>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <LayoutList size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Kepadatan Tampilan</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pilih ruang lega atau ringkas untuk tabel dan kartu data.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {DENSITY_OPTIONS.map(opt => {
              const active = appearance.density === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateAppearance({ density: opt.id })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-500/10 text-primary-700 dark:text-primary-300'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar & Animations Toggles */}
        <div className={`${cardClass} lg:col-span-12 p-6 grid sm:grid-cols-2 gap-4`}>
          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              <PanelLeft size={18} className="text-primary-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Mode Sidebar Ringkas
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {appearance.sidebarCollapsed ? 'Compact (hanya ikon)' : 'Diperluas (ikon & label)'}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={appearance.sidebarCollapsed}
              onClick={() => updateAppearance({ sidebarCollapsed: !appearance.sidebarCollapsed })}
              className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                appearance.sidebarCollapsed ? 'bg-primary-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                  appearance.sidebarCollapsed ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              <Sparkles size={18} className="text-primary-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Animasi Antarmodul
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {appearance.animationsEnabled
                    ? 'Transisi halus aktif'
                    : 'Animasi diminimalkan'}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={appearance.animationsEnabled}
              onClick={() => updateAppearance({ animationsEnabled: !appearance.animationsEnabled })}
              className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                appearance.animationsEnabled ? 'bg-primary-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                  appearance.animationsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Language & Onboarding Controls */}
        <div className={`${cardClass} lg:col-span-12 p-6 grid sm:grid-cols-2 gap-4`}>
          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              <Globe size={18} className="text-primary-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Bahasa Antarmuka (ID / EN)
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {language === 'id' ? 'Bahasa Indonesia aktif' : 'English interface active'}
                </div>
              </div>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
              {(['id', 'en'] as const).map(lang => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    setLanguage(lang);
                    showToast(
                      lang === 'id' ? 'Bahasa diubah ke Bahasa Indonesia.' : 'Language switched to English.',
                      'info'
                    );
                  }}
                  className={`px-3 py-1.5 text-xs font-mono font-bold transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-primary-500 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              <PlayCircle size={18} className="text-primary-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Panduan Interaktif Awal
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tampilkan kembali tur pengenalan fitur aplikasi.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                resetOnboarding();
                showToast('Tur panduan awal siap ditampilkan.', 'info');
              }}
              className={btnSecondaryClass}
            >
              Putar Ulang
            </button>
          </div>
        </div>

        {/* Live Preview & Utility */}
        <div className={`${cardClass} lg:col-span-12 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Pratinjau Banner & Uji Halaman 404
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Perubahan langsung diterapkan di seluruh aplikasi tanpa perlu memuat ulang.
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-accent-gradient">
              Pratinjau Aksen
            </span>
            <button
              type="button"
              onClick={() => triggerNotFound('/halaman-contoh')}
              className={btnSecondaryClass}
            >
              <Compass size={14} /> Uji Halaman 404
            </button>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
