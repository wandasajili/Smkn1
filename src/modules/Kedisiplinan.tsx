import { useState, useMemo, FormEvent } from 'react';
import { Plus, Trash2, AlertOctagon } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { ViolationRecord } from '../types';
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

const TYPES: ViolationRecord['type'][] = [
  'Keterlambatan',
  'Pelanggaran Tata Tertib',
  'Kerapian',
  'Ketidakhadiran',
];

export default function Kedisiplinan() {
  const { currentUser, students, violations, addViolation, deleteViolation } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';
  const isRestricted = currentUser?.role === 'siswa' || currentUser?.role === 'ortu';

  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ViolationRecord | null>(null);
  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    type: 'Keterlambatan' as ViolationRecord['type'],
    description: '',
    points: 5,
    date: todayISO(),
    followUp: '',
  });

  const visible = useMemo(() => {
    if (isRestricted && currentUser?.linkedStudentId) {
      return violations.filter(v => v.studentId === currentUser.linkedStudentId);
    }
    return violations;
  }, [violations, isRestricted, currentUser]);

  const totalPoints = visible.reduce((sum, v) => sum + v.points, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.description.trim()) {
      showToast('Deskripsi pelanggaran wajib diisi.', 'error');
      return;
    }
    addViolation({
      ...form,
      description: form.description.trim(),
      points: Math.max(1, Number(form.points) || 5),
      followUp: form.followUp.trim() || 'Menunggu tindak lanjut BK',
      reportedBy: currentUser?.name || 'Guru',
    });
    showToast('Catatan kedisiplinan berhasil disimpan.');
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Catatan Kedisiplinan & Pelanggaran"
      subtitle="Pantau keterlambatan, pelanggaran tata tertib, poin, dan tindak lanjut guru BK"
      action={
        canManage && (
          <button
            type="button"
            onClick={() => {
              setForm({
                studentId: students[0]?.id || '',
                type: 'Keterlambatan',
                description: '',
                points: 5,
                date: todayISO(),
                followUp: '',
              });
              setFormOpen(true);
            }}
            className={btnPrimaryClass}
          >
            <Plus size={16} /> Catat Pelanggaran
          </button>
        )
      }
    >
      <div className="grid sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-5 flex items-center gap-4`}>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertOctagon size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">{visible.length}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Catatan</div>
          </div>
        </div>
        <div className={`${cardClass} p-5`}>
          <div className="text-2xl font-bold font-mono tabular-nums text-red-600 dark:text-red-400">{totalPoints}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Akumulasi Poin Pelanggaran</div>
        </div>
        <div className={`${cardClass} p-5`}>
          <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Rentang pembinaan: <strong>1–20 poin</strong> teguran lisan · <strong>21–50 poin</strong> panggilan orang tua · <strong>&gt;50 poin</strong> pembinaan khusus BK.
          </div>
        </div>
      </div>

      <div className={`${cardClass} overflow-hidden`}>
        {visible.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Tidak ada catatan pelanggaran" description="Kedisiplinan siswa terjaga dengan baik." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[760px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tanggal</th>
                  <th className="px-4 py-3 font-semibold">Siswa</th>
                  <th className="px-4 py-3 font-semibold">Jenis</th>
                  <th className="px-4 py-3 font-semibold">Keterangan</th>
                  <th className="px-4 py-3 text-center font-semibold">Poin</th>
                  <th className="px-4 py-3 font-semibold">Tindak Lanjut BK</th>
                  {canManage && <th className="px-4 py-3 text-right font-semibold">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map(v => {
                  const s = students.find(st => st.id === v.studentId);
                  return (
                    <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">{formatDateID(v.date)}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {s ? `${s.name} (${s.class})` : '-'}
                      </td>
                      <td className="px-4 py-3 text-amber-600 dark:text-amber-400 font-semibold whitespace-nowrap">{v.type}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-xs">{v.description}</td>
                      <td className="px-4 py-3 text-center font-mono font-bold text-red-600 dark:text-red-400 tabular-nums">+{v.points}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-xs">{v.followUp}</td>
                      {canManage && (
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(v)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Catat Pelanggaran / Keterlambatan">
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
              <label className={labelClass}>Jenis</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value as ViolationRecord['type'] })}
                className={inputClass}
              >
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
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
              <label className={labelClass}>Poin Pelanggaran</label>
              <input
                type="number"
                min={1}
                max={100}
                value={form.points}
                onChange={e => setForm({ ...form, points: Number(e.target.value) })}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Uraian Kejadian *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className={`${inputClass} resize-none`}
            />
          </div>
          <div>
            <label className={labelClass}>Tindak Lanjut Guru BK</label>
            <input
              type="text"
              value={form.followUp}
              onChange={e => setForm({ ...form, followUp: e.target.value })}
              placeholder="Contoh: Pembinaan lisan dan surat peringatan"
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan Catatan</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteViolation(deleteTarget.id);
            showToast('Catatan kedisiplinan dihapus.', 'info');
          }
        }}
        title="Hapus Catatan"
        message="Hapus catatan pelanggaran ini?"
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
