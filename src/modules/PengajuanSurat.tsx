import { useState, useMemo, FormEvent } from 'react';
import { Plus, CheckCircle2, XCircle, Printer, Trash2 } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { LetterRequest } from '../types';
import { formatDateID, todayISO } from '../utils/helpers';
import {
  ConfirmModal,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

const LETTER_TYPES: LetterRequest['type'][] = [
  'Surat Keterangan Siswa Aktif',
  'Surat Izin Tidak Masuk Sekolah',
  'Surat Keterangan Berkelakuan Baik',
  'Surat Pengantar',
];

export default function PengajuanSurat() {
  const { currentUser, students, letterRequests, addLetterRequest, updateLetterStatus, deleteLetterRequest } = useApp();
  const { showToast } = useToast();

  const isAdmin = currentUser?.role === 'admin';
  const linkedStudent = currentUser?.linkedStudentId
    ? students.find(s => s.id === currentUser.linkedStudentId)
    : undefined;

  const [formOpen, setFormOpen] = useState(false);
  const [printTarget, setPrintTarget] = useState<LetterRequest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LetterRequest | null>(null);

  const [form, setForm] = useState({
    studentId: linkedStudent?.id || students[0]?.id || '',
    type: LETTER_TYPES[0],
    purpose: '',
    dateNeeded: todayISO(),
  });

  const visible = useMemo(() => {
    if (!isAdmin && linkedStudent) {
      return letterRequests.filter(l => l.studentId === linkedStudent.id);
    }
    return letterRequests;
  }, [letterRequests, isAdmin, linkedStudent]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.purpose.trim()) {
      showToast('Keperluan surat wajib diisi.', 'error');
      return;
    }
    addLetterRequest({
      ...form,
      purpose: form.purpose.trim(),
      submittedBy: currentUser?.name || 'Pengguna',
    });
    showToast('Pengajuan surat berhasil dikirim dan menunggu persetujuan admin.');
    setFormOpen(false);
  };

  const printStudent = printTarget ? students.find(s => s.id === printTarget.studentId) : undefined;

  return (
    <ModuleWrapper
      title="Pengajuan Surat Online"
      subtitle="Ajukan surat keterangan siswa, izin, berkelakuan baik, atau pengantar dan cetak surat resmi"
      action={
        <button
          type="button"
          onClick={() => {
            setForm({
              studentId: linkedStudent?.id || students[0]?.id || '',
              type: LETTER_TYPES[0],
              purpose: '',
              dateNeeded: todayISO(),
            });
            setFormOpen(true);
          }}
          className={btnPrimaryClass}
        >
          <Plus size={16} /> Ajukan Surat
        </button>
      }
    >
      <div className={`${cardClass} overflow-hidden`}>
        {visible.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Belum ada pengajuan surat" description="Klik tombol Ajukan Surat untuk membuat permohonan baru." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[760px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nomor</th>
                  <th className="px-4 py-3 font-semibold">Jenis Surat</th>
                  <th className="px-4 py-3 font-semibold">Siswa</th>
                  <th className="px-4 py-3 font-semibold">Keperluan</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map(l => {
                  const s = students.find(st => st.id === l.studentId);
                  return (
                    <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-mono font-semibold text-primary-600 dark:text-primary-400 whitespace-nowrap">
                        {l.requestNumber}
                        <div className="text-[10px] font-normal text-slate-400">{formatDateID(l.submittedAt)}</div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">{l.type}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {s ? `${s.name} (${s.class})` : '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-xs">
                        {l.purpose}
                        {l.adminNote && (
                          <div className="text-[11px] text-slate-400 mt-0.5">Catatan: {l.adminNote}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">
                        <span
                          className={
                            l.status === 'Disetujui'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : l.status === 'Ditolak'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }
                        >
                          {l.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {l.status === 'Disetujui' && (
                            <button
                              type="button"
                              onClick={() => setPrintTarget(l)}
                              className="p-1.5 rounded-lg text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/15 cursor-pointer"
                              title="Cetak Surat"
                            >
                              <Printer size={14} />
                            </button>
                          )}
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  updateLetterStatus(l.id, 'Disetujui', 'Disetujui Tata Usaha');
                                  showToast(`Surat ${l.requestNumber} disetujui.`);
                                }}
                                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 cursor-pointer"
                                title="Setujui"
                              >
                                <CheckCircle2 size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updateLetterStatus(l.id, 'Ditolak', 'Data perlu dilengkapi');
                                  showToast(`Surat ${l.requestNumber} ditolak.`, 'info');
                                }}
                                className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                                title="Tolak"
                              >
                                <XCircle size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(l)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                                title="Hapus"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Request Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Formulir Pengajuan Surat">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Jenis Surat</label>
            <select
              value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value as LetterRequest['type'] })}
              className={inputClass}
            >
              {LETTER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nama Siswa</label>
              <select
                value={form.studentId}
                disabled={!isAdmin && !!linkedStudent}
                onChange={e => setForm({ ...form, studentId: e.target.value })}
                className={inputClass}
              >
                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Tanggal Dibutuhkan</label>
              <input
                type="date"
                required
                value={form.dateNeeded}
                onChange={e => setForm({ ...form, dateNeeded: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Keperluan *</label>
            <textarea
              rows={3}
              required
              value={form.purpose}
              onChange={e => setForm({ ...form, purpose: e.target.value })}
              placeholder="Jelaskan tujuan penggunaan surat..."
              className={`${inputClass} resize-none`}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Kirim Pengajuan</button>
          </div>
        </form>
      </Modal>

      {/* Printable Official Letter Modal */}
      <Modal
        open={!!printTarget}
        onClose={() => setPrintTarget(null)}
        title="Pratinjau Surat Resmi"
        maxWidth="max-w-2xl"
      >
        {printTarget && (
          <div className="space-y-6">
            <div className="print-area p-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 space-y-5">
              <div className="text-center border-b-2 border-slate-900 dark:border-slate-200 pb-3">
                <div className="text-xs font-semibold uppercase tracking-wider">Pemerintah Kota Pendidikan</div>
                <div className="text-lg font-bold">SMP NEGERI 1</div>
                <div className="text-[11px] text-slate-500">Jl. Pendidikan No. 1 · Telp. (021) 555-0192</div>
              </div>
              <div className="text-center">
                <div className="font-bold underline">{printTarget.type.toUpperCase()}</div>
                <div className="text-xs font-mono mt-0.5">Nomor: {printTarget.requestNumber}</div>
              </div>
              <div className="text-xs leading-relaxed space-y-3">
                <p>Yang bertanda tangan di bawah ini Kepala SMP Negeri 1 menerangkan bahwa:</p>
                <div className="pl-4 space-y-1">
                  <div>Nama Lengkap: <strong>{printStudent?.name || '-'}</strong></div>
                  <div>NIS: <strong className="font-mono">{printStudent?.nis || '-'}</strong></div>
                  <div>Kelas: <strong>{printStudent?.class || '-'}</strong></div>
                  <div>Keperluan: <strong>{printTarget.purpose}</strong></div>
                </div>
                <p>
                  Demikian surat ini diterbitkan pada tanggal {formatDateID(printTarget.dateNeeded)} untuk dipergunakan sebagaimana mestinya.
                </p>
              </div>
              <div className="pt-6 text-right text-xs">
                <div>Kepala Sekolah SMP Negeri 1</div>
                <div className="h-12" />
                <div className="font-bold underline">Dr. Hendra Wijaya, M.Pd</div>
              </div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setPrintTarget(null)} className={btnSecondaryClass}>Tutup</button>
              <button type="button" onClick={() => window.print()} className={btnPrimaryClass}>
                <Printer size={15} /> Cetak Surat
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteLetterRequest(deleteTarget.id);
            showToast('Pengajuan surat dihapus.', 'info');
          }
        }}
        title="Hapus Pengajuan Surat"
        message={`Hapus pengajuan "${deleteTarget?.requestNumber}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
