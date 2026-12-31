import { useState, FormEvent } from 'react';
import { Eye, EyeOff, Lock, Moon, Sun, User, AlertCircle, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from './ToastProvider';

const DEMO_ACCOUNTS = [
  { role: 'Admin', username: 'admin', password: 'password123', desc: 'Akses seluruh modul' },
  { role: 'Guru', username: 'guru', password: 'password123', desc: 'Jadwal, absensi, nilai, berita' },
  { role: 'Siswa', username: 'siswa', password: 'password123', desc: 'Jadwal, nilai, perpus, kuis' },
  { role: 'Orang Tua', username: 'ortu', password: 'password123', desc: 'Pantau anak & pesan guru' },
];

export default function LoginScreen() {
  const { login, lockoutRemainingSec, theme, toggleTheme } = useApp();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isLocked = lockoutRemainingSec > 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!username.trim() || !password) {
      setErrorMsg('Username dan password wajib diisi.');
      return;
    }
    const res = login(username, password);
    if (!res.ok) {
      setErrorMsg(res.error || 'Login gagal.');
      showToast(res.error || 'Login gagal.', 'error');
    } else {
      showToast('Berhasil masuk ke Sistem Informasi SMPN 1.', 'success');
    }
  };

  const fillDemo = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 flex flex-col lg:flex-row">
      {/* Left Hero Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#1a73e8] to-[#0d47a1] text-white p-12 flex-col justify-between">
        <img
          src="/src/assets/images/school_campus_hero_1798692110334.jpg"
          alt="Gedung SMP Negeri 1"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a73e8]/90 via-[#1557b0]/85 to-[#0d47a1]/95" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-[#1a73e8] flex items-center justify-center font-bold text-lg shadow-sm">
            1
          </div>
          <div>
            <div className="font-bold text-lg leading-tight">SMPN 1</div>
            <div className="text-xs text-blue-100">Sistem Informasi Sekolah</div>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-balance">
            Satu Platform Terintegrasi untuk Ekosistem Sekolah
          </h1>
          <p className="mt-4 text-blue-100 text-sm leading-relaxed">
            Kelola data siswa, guru, jadwal pelajaran, absensi, nilai rapor, perpustakaan digital, kalender akademik, serta komunikasi orang tua dan wali kelas dalam satu ruang kerja modern.
          </p>
        </div>

        <div className="relative z-10 text-xs text-blue-100/90 flex items-center gap-4">
          <span>SMP Negeri 1 Cerdas Bangsa</span>
          <span aria-hidden="true">·</span>
          <span>Tahun Ajaran 2025/2026</span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 relative">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Ganti mode tema"
          className="absolute top-5 right-5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="w-full max-w-md">
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              1
            </div>
            <div>
              <div className="font-bold text-lg text-slate-900 dark:text-slate-100 leading-tight">SMPN 1</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Sistem Informasi Sekolah</div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Masuk ke Sistem</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Gunakan akun Admin, Guru, Siswa, atau Orang Tua Anda.
            </p>

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/70 text-red-700 dark:text-red-300 text-xs font-medium flex items-start gap-2.5"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {isLocked && (
              <div className="mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
                <ShieldAlert size={16} className="shrink-0" />
                <span className="tabular-nums">
                  Form login dikunci sementara. Coba lagi dalam {lockoutRemainingSec} detik.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    disabled={isLocked}
                    autoComplete="username"
                    placeholder="Masukkan username"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-colors disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    disabled={isLocked}
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-colors disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLocked}
                className="w-full py-2.5 px-4 text-sm font-semibold rounded-xl bg-primary-500 hover:bg-primary-600 text-white shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {isLocked ? `Terkunci (${lockoutRemainingSec}d)` : 'Masuk'}
              </button>
            </form>

            {/* Quick Demo Accounts */}
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
                Akun Demo Cepat (klik untuk mengisi)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => fillDemo(acc.username, acc.password)}
                    className="text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-primary-50/50 dark:hover:bg-primary-700/10 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">{acc.role}</div>
                    <div className="text-[11px] font-mono text-primary-600 dark:text-primary-400 mt-0.5">
                      {acc.username}
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-3 leading-relaxed">
                Password default demo: <span className="font-mono text-slate-600 dark:text-slate-300">password123</span>. Autentikasi ini berjalan lokal di browser (localStorage) sebagai simulasi demo, bukan untuk keamanan produksi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
