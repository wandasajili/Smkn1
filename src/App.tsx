import { ComponentType, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ToastProvider } from './components/ToastProvider';
import { AppProvider, useApp } from './context/AppContext';
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalLoadingScreen } from './components/GlobalLoadingScreen';
import { CommandPalette } from './components/CommandPalette';
import { NotFoundView } from './components/NotFoundView';
import { InteractiveOnboarding } from './components/InteractiveOnboarding';
import { ForcePasswordChangeModal } from './components/ForcePasswordChangeModal';
import { ModuleId } from './types';

// Existing Modules (Features 1–30)
import Dashboard from './modules/Dashboard';
import ProfilSekolah from './modules/Profil';
import DataSiswa from './modules/DataSiswa';
import DataGuru from './modules/DataGuru';
import JadwalPelajaran from './modules/Jadwal';
import Absensi from './modules/Absensi';
import NilaiRapor from './modules/Nilai';
import Pengumuman from './modules/Pengumuman';
import Perpustakaan from './modules/Perpustakaan';
import KuisInteraktif from './modules/Kuis';
import PortalOrtu from './modules/PortalOrtu';
import KalenderAkademik from './modules/Kalender';
import PesanWaliKelas from './modules/Pesan';
import Laporan from './modules/Laporan';
import ManajemenAkun from './modules/ManajemenAkun';
import AktivitasData from './modules/AktivitasData';

// Modules (Features 31–50)
import Favorit from './modules/Favorit';
import ManajemenKelas from './modules/ManajemenKelas';
import ManajemenMapel from './modules/ManajemenMapel';
import TahunAjaran from './modules/TahunAjaran';
import Ekstrakurikuler from './modules/Ekstrakurikuler';
import TugasSiswa from './modules/TugasSiswa';
import JadwalUjian from './modules/JadwalUjian';
import Prestasi from './modules/Prestasi';
import Kedisiplinan from './modules/Kedisiplinan';
import BimbinganKonseling from './modules/BimbinganKonseling';
import PPDB from './modules/PPDB';
import PengajuanSurat from './modules/PengajuanSurat';
import Fasilitas from './modules/Fasilitas';
import PembayaranSPP from './modules/PembayaranSPP';
import KotakSaran from './modules/KotakSaran';
import PusatDokumen from './modules/PusatDokumen';
import Bantuan from './modules/Bantuan';

// Premium Module (Feature 59)
import PengaturanTampilan from './modules/PengaturanTampilan';

// Advanced System & Smart Modules (Features 61–70)
import AsistenPencarian from './modules/AsistenPencarian';
import AnalitikSiswa from './modules/AnalitikSiswa';
import MonitorAbsensi from './modules/MonitorAbsensi';
import KartuSiswa from './modules/KartuSiswa';
import KartuGuru from './modules/KartuGuru';
import Sertifikat from './modules/Sertifikat';
import ManajemenKegiatan from './modules/ManajemenKegiatan';
import BukuTamu from './modules/BukuTamu';
import Inventaris from './modules/Inventaris';
import PapanPengumuman from './modules/PapanPengumuman';

// Advanced School Management, Smart Academic & Experience (Features 71–85)
import { KenaikanKelas } from './modules/KenaikanKelas';
import { Alumni } from './modules/Alumni';
import { MutasiSiswa } from './modules/MutasiSiswa';
import { ManajemenRuangan } from './modules/ManajemenRuangan';
import { PeminjamanFasilitas } from './modules/PeminjamanFasilitas';
import { Remedial } from './modules/Remedial';
import { BankSoal } from './modules/BankSoal';
import { SurveiKepuasan } from './modules/SurveiKepuasan';
import { PerkembanganSiswa } from './modules/PerkembanganSiswa';
import { KonsultasiGuru } from './modules/KonsultasiGuru';
import { ProfilSaya } from './modules/ProfilSaya';
import { KesehatanSistem } from './modules/KesehatanSistem';
import { PusatCetak } from './modules/PusatCetak';

// Intelligent Assistant, Executive & Command Center (Features 86–88)
import AISchoolAssistant from './modules/AISchoolAssistant';
import ExecutiveDashboard from './modules/ExecutiveDashboard';
import DigitalCommandCenter from './modules/DigitalCommandCenter';

// Dedicated E-Learning (LMS) Portal (Features 86–105)
import { ELearningProvider } from './elearning/ELearningContext';
import { ELearningShell } from './elearning/ELearningShell';

const ELearningFallback = () => null;

const MODULE_COMPONENTS: Record<ModuleId, ComponentType> = {
  dashboard: Dashboard,
  profil: ProfilSekolah,
  favorit: Favorit,
  kelas: ManajemenKelas,
  mapel: ManajemenMapel,
  tahun_ajaran: TahunAjaran,
  siswa: DataSiswa,
  guru: DataGuru,
  jadwal: JadwalPelajaran,
  absensi: Absensi,
  nilai: NilaiRapor,
  tugas: TugasSiswa,
  ujian: JadwalUjian,
  prestasi: Prestasi,
  kedisiplinan: Kedisiplinan,
  bk: BimbinganKonseling,
  ekskul: Ekstrakurikuler,
  kalender: KalenderAkademik,
  pengumuman: Pengumuman,
  perpus: Perpustakaan,
  kuis: KuisInteraktif,
  portal: PortalOrtu,
  pesan: PesanWaliKelas,
  ppdb: PPDB,
  surat: PengajuanSurat,
  fasilitas: Fasilitas,
  spp: PembayaranSPP,
  saran: KotakSaran,
  dokumen: PusatDokumen,
  laporan: Laporan,
  akun: ManajemenAkun,
  aktivitas: AktivitasData,
  tampilan: PengaturanTampilan,
  bantuan: Bantuan,
  asisten: AsistenPencarian,
  analitik_siswa: AnalitikSiswa,
  monitor_absensi: MonitorAbsensi,
  kartu_siswa: KartuSiswa,
  kartu_guru: KartuGuru,
  sertifikat: Sertifikat,
  kegiatan: ManajemenKegiatan,
  buku_tamu: BukuTamu,
  inventaris: Inventaris,
  papan_pengumuman: PapanPengumuman,
  kenaikan_kelas: KenaikanKelas,
  alumni: Alumni,
  mutasi_siswa: MutasiSiswa,
  ruang_kelas: ManajemenRuangan,
  pinjam_fasilitas: PeminjamanFasilitas,
  remedial: Remedial,
  bank_soal: BankSoal,
  survei: SurveiKepuasan,
  perkembangan_siswa: PerkembanganSiswa,
  konsultasi_guru: KonsultasiGuru,
  profil_saya: ProfilSaya,
  kesehatan_sistem: KesehatanSistem,
  pusat_cetak: PusatCetak,
  ai_assistant: AISchoolAssistant,
  executive_dashboard: ExecutiveDashboard,
  command_center: DigitalCommandCenter,
  elearning: ELearningFallback,
};

function AppShell() {
  const {
    currentUser,
    isLoggingOut,
    activeModule,
    allowedModules,
    appearance,
    notFoundRoute,
    clearNotFound,
    navigate,
  } = useApp();

  const [booting, setBooting] = useState(true);
  const [cmdOpen, setCmdOpen] = useState(false);

  // Global Loading Screen — shown only once on initial load (Feature 55)
  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 950);
    return () => clearTimeout(timer);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette (Feature 54)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (!currentUser) return;
        e.preventDefault();
        setCmdOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentUser]);

  const safeModule: ModuleId = allowedModules.includes(activeModule) ? activeModule : 'dashboard';
  const ActiveComponent = MODULE_COMPONENTS[safeModule] || Dashboard;

  return (
    <>
      <GlobalLoadingScreen visible={booting} />

      {!currentUser ? (
        <motion.div
          key="login-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <LoginScreen />
        </motion.div>
      ) : safeModule === 'elearning' && !notFoundRoute ? (
        <motion.div
          key="elearning-shell"
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoggingOut ? 0 : 1, scale: isLoggingOut ? 0.99 : 1 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <ELearningProvider>
            <ELearningShell />
          </ELearningProvider>
          <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
        </motion.div>
      ) : (
        <motion.div
          key="app-shell"
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoggingOut ? 0 : 1, scale: isLoggingOut ? 0.99 : 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="flex h-screen overflow-hidden bg-[#f8fafc] dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        >
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <Navbar onOpenCommandPalette={() => setCmdOpen(true)} />
            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8">
              {notFoundRoute ? (
                <NotFoundView
                  routeLabel={notFoundRoute}
                  onGoHome={() => {
                    clearNotFound();
                    navigate('dashboard');
                  }}
                />
              ) : appearance.animationsEnabled ? (
                <AnimatePresence mode="wait">
                  <ActiveComponent key={safeModule} />
                </AnimatePresence>
              ) : (
                <ActiveComponent key={safeModule} />
              )}
            </main>
          </div>
          <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
          <InteractiveOnboarding />
        </motion.div>
      )}
      {currentUser && <ForcePasswordChangeModal />}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppProvider>
          <AppShell />
        </AppProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
