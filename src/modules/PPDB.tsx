import { useState, ChangeEvent, FormEvent } from 'react';
import { UserPlus, Upload, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { PPDBApplication } from '../types';
import { formatDateID } from '../utils/helpers';
import {
  ConfirmModal,
  EmptyState,
  btnPrimaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

export default function PPDB() {
  const { currentUser, ppdbApplications, addPPDBApplication, updatePPDBStatus, deletePPDBApplication } = useApp();
  const { showToast } = useToast();

  const isAdmin = currentUser?.role === 'admin';
  const [activeTab, setActiveTab] = useState<'form' | 'daftar'>(isAdmin ? 'daftar' : 'form');
  const [deleteTarget, setDeleteTarget] = useState<PPDBApplication | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    birthPlace: '',
    birthDate: '2014-05-10',
    address: '',
    parentName: '',
    originSchool: '',
    phone: '',
    documentName: '',
    documentSize: '',
  });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    setForm(prev => ({
      ...prev,
      documentName: file.name,
      documentSize: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.originSchool.trim() || !form.phone.trim()) {
      showToast('Nama lengkap, asal sekolah, dan nomor telepon wajib diisi.', 'error');
      return;
    }
    addPPDBApplication({
      ...form,
      fullName: form.fullName.trim(),
      originSchool: form.originSchool.trim(),
      phone: form.phone.trim(),
    });
    showToast('Pendaftaran PPDB berhasil dikirim! Status awal: Menunggu verifikasi.');
    setForm({
      fullName: '',
      birthPlace: '',
      birthDate: '2014-05-10',
      address: '',
      parentName: '',
      originSchool: '',
      phone: '',
      documentName: '',
      documentSize: '',
    });
    setActiveTab('daftar');
  };

  return (
    <ModuleWrapper
      title="Pendaftaran Siswa Baru (PPDB)"
      subtitle="Formulir daring calon peserta didik baru dengan simulasi unggah berkas dan verifikasi admin"
      action={
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('form')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'form'
                ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Formulir Pendaftaran
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('daftar')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'daftar'
                ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Daftar Pendaftar ({ppdbApplications.length})
          </button>
        </div>
      }
    >
      {activeTab === 'form' ? (
        <div className={`${cardClass} p-6 max-w-2xl mx-auto`}>
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <UserPlus size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Formulir Calon Siswa Baru</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Unggah dokumen disimulasikan secara lokal di peramban (metadata berkas).</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass}>Nama Lengkap Calon Siswa *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Tempat Lahir *</label>
                <input
                  type="text"
                  required
                  value={form.birthPlace}
                  onChange={e => setForm({ ...form, birthPlace: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Tanggal Lahir *</label>
                <input
                  type="date"
                  required
                  value={form.birthDate}
                  onChange={e => setForm({ ...form, birthDate: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Alamat Lengkap *</label>
              <textarea
                rows={2}
                required
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                className={`${inputClass} resize-none`}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Nama Orang Tua / Wali *</label>
                <input
                  type="text"
                  required
                  value={form.parentName}
                  onChange={e => setForm({ ...form, parentName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Nomor Telepon *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="0812xxxxxxxx"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Asal Sekolah (SD/MI) *</label>
              <input
                type="text"
                required
                value={form.originSchool}
                onChange={e => setForm({ ...form, originSchool: e.target.value })}
                placeholder="Contoh: SDN 01 Harapan"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Upload Dokumen (Simulasi: KK / Akta / SKL)</label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 hover:border-primary-400 cursor-pointer">
                <Upload size={15} />
                {form.documentName
                  ? `${form.documentName} (${form.documentSize})`
                  : 'Pilih berkas PDF / JPG (disimpan sebagai metadata demo)'}
                <input type="file" onChange={handleFileChange} className="hidden" />
              </label>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button type="submit" className={btnPrimaryClass}>
                Kirim Pendaftaran PPDB
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className={`${cardClass} overflow-hidden`}>
          {ppdbApplications.length === 0 ? (
            <div className="p-6">
              <EmptyState title="Belum ada pendaftar PPDB" description="Data calon siswa yang mendaftar akan tampil di sini." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[780px]">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">No. Reg</th>
                    <th className="px-4 py-3 font-semibold">Nama Calon Siswa</th>
                    <th className="px-4 py-3 font-semibold">Asal Sekolah</th>
                    <th className="px-4 py-3 font-semibold">Orang Tua / HP</th>
                    <th className="px-4 py-3 font-semibold">Dokumen</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    {isAdmin && <th className="px-4 py-3 text-right font-semibold">Verifikasi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {ppdbApplications.map(app => (
                    <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-mono font-semibold text-primary-600 dark:text-primary-400 whitespace-nowrap">
                        {app.regNumber}
                        <div className="text-[10px] font-normal text-slate-400">{formatDateID(app.submittedAt)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{app.fullName}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{app.birthPlace}, {formatDateID(app.birthDate)}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{app.originSchool}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        <div>{app.parentName}</div>
                        <div className="font-mono text-[11px] text-slate-400">{app.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                        {app.documentName ? `${app.documentName} (${app.documentSize})` : '-'}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        <span
                          className={
                            app.status === 'Diterima'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : app.status === 'Ditolak'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }
                        >
                          {app.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                updatePPDBStatus(app.id, 'Diterima');
                                showToast(`${app.fullName} dinyatakan Diterima.`);
                              }}
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 cursor-pointer"
                              title="Terima"
                            >
                              <CheckCircle2 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updatePPDBStatus(app.id, 'Ditolak');
                                showToast(`${app.fullName} dinyatakan Ditolak.`, 'info');
                              }}
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                              title="Tolak"
                            >
                              <XCircle size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(app)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deletePPDBApplication(deleteTarget.id);
            showToast('Berkas PPDB dihapus.', 'info');
          }
        }}
        title="Hapus Berkas PPDB"
        message={`Hapus pendaftaran atas nama "${deleteTarget?.fullName}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
