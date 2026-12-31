import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Bell,
  Camera,
  KeyRound,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { NotificationPreferences } from '../types';
import {
  Avatar,
  btnPrimaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';
import { ROLE_LABELS } from '../utils/helpers';

const DEFAULT_PREFS: NotificationPreferences = {
  announcements: true,
  grades: true,
  attendance: true,
  messages: true,
};

export const ProfilSaya = () => {
  const { currentUser, updateMyProfile, language } = useApp();
  const { showToast } = useToast();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [photoUrl, setPhotoUrl] = useState(currentUser?.photoUrl || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(
    currentUser?.notifPrefs || DEFAULT_PREFS
  );

  if (!currentUser) return null;

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('File harus berupa gambar (PNG/JPG/WebP).', 'error');
      return;
    }
    if (file.size > 1024 * 1024) {
      showToast('Ukuran foto maksimal 1 MB agar penyimpanan tetap ringan.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Nama lengkap wajib diisi.', 'error');
      return;
    }
    if (newPassword) {
      if (newPassword.length < 4) {
        showToast('Password baru minimal 4 karakter.', 'error');
        return;
      }
      if (newPassword !== confirmPassword) {
        showToast('Konfirmasi password tidak cocok.', 'error');
        return;
      }
    }
    const res = updateMyProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      photoUrl: photoUrl || '',
      password: newPassword || undefined,
      notifPrefs,
    });
    if (res.ok) {
      setNewPassword('');
      setConfirmPassword('');
      showToast('Profil & preferensi notifikasi berhasil diperbarui.', 'success');
    } else {
      showToast(res.error || 'Gagal menyimpan profil.', 'error');
    }
  };

  const togglePref = (key: keyof NotificationPreferences) => {
    setNotifPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {language === 'en' ? 'My Profile' : 'Manajemen Profil Saya'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {language === 'en'
            ? 'Update personal info, profile photo, demo password, and notification preferences.'
            : 'Perbarui foto profil, kontak pribadi, kata sandi demo, dan preferensi notifikasi Anda.'}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Identity & Photo */}
        <div className={`${cardClass} p-6 space-y-5`}>
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="relative shrink-0">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={currentUser.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                />
              ) : (
                <Avatar name={name || currentUser.name} size="xl" className="w-20 h-20 rounded-2xl text-2xl" />
              )}
              <label
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center shadow-md cursor-pointer"
                title="Unggah foto (maks 1 MB)"
              >
                <Camera size={14} />
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{currentUser.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                @{currentUser.username} •{' '}
                <span className="font-semibold text-primary-600 dark:text-primary-400">
                  {ROLE_LABELS[currentUser.role]}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <label className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer">
                  Ubah Foto (maks 1 MB)
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    <Trash2 size={12} /> Hapus Foto
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <User size={16} className="text-primary-500" />
            <span>Informasi Pribadi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nama Lengkap *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Nomor Telepon / WhatsApp</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="0812xxxx"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Alamat Domisili</label>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Jl. Merdeka No. 10"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Password Change */}
        <div className={`${cardClass} p-6 space-y-4`}>
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <KeyRound size={16} className="text-primary-500" />
            <span>Ganti Password (Simulasi Demo Lokal)</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kosongkan jika tidak ingin mengubah password akun saat ini.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Password Baru</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Minimal 4 karakter"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Konfirmasi Password Baru</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className={`${cardClass} p-6 space-y-4`}>
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Bell size={16} className="text-primary-500" />
            <span>Preferensi Notifikasi</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                ['announcements', 'Pengumuman & Berita Sekolah', 'Dapatkan pemberitahuan saat ada edaran baru.'],
                ['grades', 'Nilai & Hasil Akademik', 'Info pembaruan nilai ulangan dan rapor.'],
                ['attendance', 'Absensi & Kedisiplinan', 'Peringatan kehadiran dan catatan ketidakhadiran.'],
                ['messages', 'Pesan & Konsultasi', 'Notifikasi balasan wali kelas atau orang tua.'],
              ] as const
            ).map(([key, title, desc]) => (
              <label
                key={key}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
              >
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifPrefs[key]}
                  onChange={() => togglePref(key)}
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className={btnPrimaryClass}>
            <Save size={16} />
            Simpan Perubahan Profil
          </button>
        </div>
      </form>
    </div>
  );
};
