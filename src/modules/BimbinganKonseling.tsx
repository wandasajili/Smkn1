import { useState, FormEvent } from 'react';
import { HeartHandshake, Lock, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { CounselingRecord } from '../types';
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

export default function BimbinganKonseling() {
  const { currentUser, students, counselingRecords, addCounseling, updateCounseling, deleteCounseling } = useApp();
  const { showToast } = useToast();

  // Confidential notes strictly restricted to authorized officers (admin & guru BK)
  const isAuthorized = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CounselingRecord | null>(null);
  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    counselorName: 'Dra. Rina Kusuma, M.Psi',
    date: todayISO(),
    time: '09:30',
    topic: '',
    status: 'Terjadwal' as CounselingRecord['status'],
    followUp: '',
    confidentialNotes: '',
    isSensitive: true,
  });

  if (!isAuthorized) {
    return (
      <ModuleWrapper title="Bimbingan Konseling (BK)">
        <div className={`${cardClass} p-8 text-center max-w-lg mx-auto`}>
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-3">
            <Lock size={22} />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Akses Terbatas</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Catatan Bimbingan Konseling (BK) bersifat sensitif dan hanya dapat diakses oleh petugas berwenang (Administrator &amp; Guru BK).
          </p>
        </div>
      </ModuleWrapper>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.topic.trim()) {
      showToast('Topik konsultasi wajib diisi.', 'error');
      return;
    }
    addCounseling({
      ...form,
      topic: form.topic.trim(),
      followUp: form.followUp.trim(),
      confidentialNotes: form.confidentialNotes.trim(),
    });
    showToast('Jadwal konsultasi BK berhasil disimpan.');
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Bimbingan Konseling (BK)"
      subtitle="Jadwal konsultasi siswa, tindak lanjut, dan catatan sensitif khusus petugas berwenang"
      action={
        <button
          type="button"
          onClick={() => {
            setForm({
              studentId: students[0]?.id || '',
              counselorName: 'Dra. Rina Kusuma, M.Psi',
              date: todayISO(),
              time: '09:30',
              topic: '',
              status: 'Terjadwal',
              followUp: '',
              confidentialNotes: '',
              isSensitive: true,
            });
            setFormOpen(true);
          }}
          className={btnPrimaryClass}
        >
          <Plus size={16} /> Jadwalkan Konsultasi
        </button>
      }
    >
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-300">
        <Lock size={16} className="shrink-0 mt-0.5" />
        <div>
          <strong>Area Terbatas Petugas BK:</strong> Catatan sensitif di bawah hanya ditampilkan kepada akun Admin dan Guru. Jangan membagikan tangkapan layar catatan konseling tanpa persetujuan pihak sekolah.
        </div>
      </div>

      {counselingRecords.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState title="Belum ada jadwal konsultasi" description="Tambahkan sesi konsultasi siswa dengan guru BK." />
        </div>
      ) : (
        <div className="space-y-4">
          {counselingRecords.map(rec => {
            const s = students.find(st => st.id === rec.studentId);
            return (
              <div key={rec.id} className={`${cardClass} p-5 space-y-3`}>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                      <HeartHandshake size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{rec.topic}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Siswa: <strong className="text-slate-800 dark:text-slate-100">{s?.name || '-'}</strong> ({s?.class || '-'}) · Konselor: {rec.counselorName}
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                        {formatDateID(rec.date)} · {rec.time} WIB ·{' '}
                        <span
                          className={`font-sans font-semibold ${
                            rec.status === 'Selesai'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : rec.status === 'Dibatalkan'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {rec.status === 'Terjadwal' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateCounseling(rec.id, { status: 'Selesai' });
                          showToast('Status konsultasi ditandai Selesai.');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 cursor-pointer"
                      >
                        <CheckCircle2 size={13} /> Selesai
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(rec)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {rec.followUp && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <strong>Tindak Lanjut:</strong> {rec.followUp}
                  </div>
                )}

                {rec.confidentialNotes && (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      <Lock size={12} /> Catatan Sensitif (Internal BK)
                    </div>
                    {rec.confidentialNotes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Jadwalkan Konsultasi BK">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Siswa</label>
              <select
                value={form.studentId}
                onChange={e => setForm({ ...form, studentId: e.target.value })}
                className={inputClass}
              >
                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Guru BK / Konselor</label>
              <input
                type="text"
                required
                value={form.counselorName}
                onChange={e => setForm({ ...form, counselorName: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Tanggal</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Waktu</label>
              <input
                type="time"
                required
                value={form.time}
                onChange={e => setForm({ ...form, time: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Topik Konsultasi *</label>
            <input
              type="text"
              required
              value={form.topic}
              onChange={e => setForm({ ...form, topic: e.target.value })}
              placeholder="Contoh: Pendampingan motivasi belajar"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Rencana Tindak Lanjut</label>
            <input
              type="text"
              value={form.followUp}
              onChange={e => setForm({ ...form, followUp: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Catatan Sensitif (Khusus Admin &amp; Guru BK)</label>
            <textarea
              rows={3}
              value={form.confidentialNotes}
              onChange={e => setForm({ ...form, confidentialNotes: e.target.value })}
              className={`${inputClass} resize-none`}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan Jadwal</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteCounseling(deleteTarget.id);
            showToast('Catatan konsultasi BK dihapus.', 'info');
          }
        }}
        title="Hapus Catatan BK"
        message={`Hapus catatan konsultasi "${deleteTarget?.topic}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
