import { useState, useMemo, FormEvent } from 'react';
import { Plus, Search, Pencil, Trash2, Power, Eye, EyeOff } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { UserAccount, UserRole } from '../types';
import { ROLE_LABELS, formatDateID } from '../utils/helpers';
import {
  Avatar,
  ConfirmModal,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

export default function ManajemenAkun() {
  const { users, students, teachers, currentUser, addUserAccount, updateUserAccount, deleteUserAccount } = useApp();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'Semua' | UserRole>('Semua');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserAccount | null>(null);

  const [form, setForm] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    role: 'guru' as UserRole,
    isActive: true,
    linkedStudentId: '',
    linkedTeacherId: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter(u => (roleFilter === 'Semua' ? true : u.role === roleFilter))
      .filter(
        u =>
          !q ||
          u.username.toLowerCase().includes(q) ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
  }, [users, query, roleFilter]);

  const openAdd = () => {
    setEditing(null);
    setShowPass(false);
    setForm({
      username: '',
      password: 'password123',
      name: '',
      email: '',
      role: 'guru',
      isActive: true,
      linkedStudentId: students[0]?.id || '',
      linkedTeacherId: teachers[0]?.id || '',
    });
    setFormOpen(true);
  };

  const openEdit = (u: UserAccount) => {
    setEditing(u);
    setShowPass(false);
    setForm({
      username: u.username,
      password: u.password,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      linkedStudentId: u.linkedStudentId || students[0]?.id || '',
      linkedTeacherId: u.linkedTeacherId || teachers[0]?.id || '',
    });
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password || !form.name.trim()) {
      showToast('Username, password, dan nama wajib diisi.', 'error');
      return;
    }

    const payload = {
      username: form.username.trim(),
      password: form.password,
      name: form.name.trim(),
      email: form.email.trim() || `${form.username.trim()}@smpn1.sch.id`,
      role: form.role,
      isActive: form.isActive,
      linkedStudentId: form.role === 'siswa' || form.role === 'ortu' ? form.linkedStudentId : undefined,
      linkedTeacherId: form.role === 'guru' ? form.linkedTeacherId : undefined,
    };

    const res = editing ? updateUserAccount(editing.id, payload) : addUserAccount(payload);
    if (!res.ok) {
      showToast(res.error || 'Gagal menyimpan akun.', 'error');
      return;
    }
    showToast(editing ? 'Akun berhasil diperbarui.' : 'Akun baru berhasil dibuat.');
    setFormOpen(false);
  };

  const toggleActive = (u: UserAccount) => {
    if (u.id === currentUser?.id) {
      showToast('Tidak dapat menonaktifkan akun yang sedang login.', 'error');
      return;
    }
    updateUserAccount(u.id, { isActive: !u.isActive });
    showToast(`Akun "${u.username}" ${u.isActive ? 'dinonaktifkan' : 'diaktifkan'}.`, 'info');
  };

  return (
    <ModuleWrapper
      title="Manajemen Akun Pengguna"
      subtitle="Tambah, edit, hapus, atur username/password, dan aktif/nonaktifkan akun (khusus simulasi demo localStorage)"
      action={
        <button type="button" onClick={openAdd} className={btnPrimaryClass}>
          <Plus size={16} /> Tambah Akun
        </button>
      }
    >
      <div className={`${cardClass} p-4 flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center`}>
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Cari username, nama, atau email..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {(['Semua', 'admin', 'guru', 'siswa', 'ortu'] as const).map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                roleFilter === r
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {r === 'Semua' ? 'Semua' : ROLE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      <div className={`${cardClass} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[740px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Pengguna</th>
                <th className="px-4 py-3 font-semibold">Username</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Keterkaitan Data</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Dibuat</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map(u => {
                const linkedSt = u.linkedStudentId ? students.find(s => s.id === u.linkedStudentId) : null;
                const linkedTc = u.linkedTeacherId ? teachers.find(t => t.id === u.linkedTeacherId) : null;
                return (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} size="sm" />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100">{u.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">{u.username}</td>
                    <td className="px-4 py-3 font-semibold text-primary-600 dark:text-primary-400">
                      {ROLE_LABELS[u.role]}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {linkedSt ? `Siswa: ${linkedSt.name} (${linkedSt.class})` : linkedTc ? `Guru: ${linkedTc.name}` : 'Akses Global'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-semibold ${
                          u.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {u.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-500">
                      {formatDateID(u.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => toggleActive(u)}
                          title={u.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            u.isActive
                              ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/15'
                              : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Power size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          title="Edit Akun"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          disabled={u.id === currentUser?.id}
                          onClick={() => setDeleteTarget(u)}
                          title="Hapus Akun"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Account Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Akun Pengguna' : 'Tambah Akun Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Username *</label>
              <input
                type="text"
                required
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                className={`${inputClass} font-mono`}
                placeholder="username"
              />
            </div>
            <div>
              <label className={labelClass}>Password *</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className={`${inputClass} font-mono pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nama Lengkap *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className={inputClass}
                placeholder="user@smpn1.sch.id"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Peran (Role)</label>
              <select
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value as UserRole })}
                className={inputClass}
              >
                <option value="admin">Admin</option>
                <option value="guru">Guru</option>
                <option value="siswa">Siswa</option>
                <option value="ortu">Orang Tua</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={e => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 rounded accent-primary-500"
                />
                Akun Aktif
              </label>
            </div>
          </div>

          {form.role === 'guru' && (
            <div>
              <label className={labelClass}>Hubungkan dengan Profil Guru</label>
              <select
                value={form.linkedTeacherId}
                onChange={e => setForm({ ...form, linkedTeacherId: e.target.value })}
                className={inputClass}
              >
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>
                ))}
              </select>
            </div>
          )}

          {(form.role === 'siswa' || form.role === 'ortu') && (
            <div>
              <label className={labelClass}>Hubungkan dengan Data Siswa</label>
              <select
                value={form.linkedStudentId}
                onChange={e => setForm({ ...form, linkedStudentId: e.target.value })}
                className={inputClass}
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nis} — {s.name} ({s.class})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Buat Akun'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            const res = deleteUserAccount(deleteTarget.id);
            if (!res.ok) showToast(res.error || 'Gagal menghapus akun.', 'error');
            else showToast(`Akun "${deleteTarget.username}" telah dihapus.`, 'info');
          }
        }}
        title="Hapus Akun Pengguna"
        message={`Hapus akun "${deleteTarget?.username}" (${deleteTarget?.name})? Pengguna tidak akan bisa login lagi.`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
