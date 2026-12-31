import { FormEvent, useState } from 'react';
import { KeyRound, Eye, EyeOff, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from './ToastProvider';
import { btnPrimaryClass, btnSecondaryClass, inputClass, labelClass } from './UI';

export function ForcePasswordChangeModal() {
  const { currentUser, updateMyProfile, logout } = useApp();
  const { showToast } = useToast();

  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');

  if (!currentUser || !currentUser.mustChangePassword) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    if (newPass.length < 6) {
      setErr('Password baru minimal 6 karakter.');
      return;
    }
    if (newPass !== confirmPass) {
      setErr('Konfirmasi password tidak cocok.');
      return;
    }
    if (newPass === currentUser.password) {
      setErr('Password baru harus berbeda dari password sementara.');
      return;
    }
    const res = updateMyProfile({ password: newPass });
    if (!res.ok) {
      setErr(res.error || 'Gagal memperbarui password.');
      return;
    }
    showToast('Password berhasil diperbarui. Selamat menggunakan sistem!', 'success');
    setNewPass('');
    setConfirmPass('');
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-amber-50 to-orange-50/50 dark:from-amber-950/40 dark:to-slate-900">
          <div className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center mb-3 shadow-xs">
            <KeyRound size={20} />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">Ganti Password Sementara</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            Administrator telah mereset password untuk akun <strong className="font-mono">{currentUser.username}</strong>. Demi keamanan, silakan buat password baru sebelum melanjutkan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {err && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-700 dark:text-rose-300">
              {err}
            </div>
          )}

          <div>
            <label className={labelClass}>Password Baru *</label>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                required
                value={newPass}
                onChange={e => setNewPass(e.target.value)}
                placeholder="Minimal 6 karakter"
                className={`${inputClass} pr-10 font-mono`}
              />
              <button
                type="button"
                onClick={() => setShow(v => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className={labelClass}>Konfirmasi Password Baru *</label>
            <input
              type={show ? 'text' : 'password'}
              required
              value={confirmPass}
              onChange={e => setConfirmPass(e.target.value)}
              placeholder="Ulangi password baru"
              className={`${inputClass} font-mono`}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <button type="button" onClick={logout} className={btnSecondaryClass}>
              <LogOut size={15} />
              Keluar
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Password Baru
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
