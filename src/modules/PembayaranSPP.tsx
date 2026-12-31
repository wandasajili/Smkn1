import { useState, useMemo, FormEvent } from 'react';
import { Wallet, Plus, CheckCircle2, Printer, Trash2 } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { SPPPayment } from '../types';
import { formatDateID } from '../utils/helpers';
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

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const formatIDR = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

export default function PembayaranSPP() {
  const { currentUser, students, schoolClasses, sppPayments, addSPPPayment, markSPPPaid, deleteSPPPayment } = useApp();
  const { showToast } = useToast();

  const isAdmin = currentUser?.role === 'admin';
  const linkedStudent = currentUser?.linkedStudentId
    ? students.find(s => s.id === currentUser.linkedStudentId)
    : undefined;

  const [classFilter, setClassFilter] = useState<string>('Semua');
  const [monthFilter, setMonthFilter] = useState<string>('Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<SPPPayment | null>(null);
  const [payMethod, setPayMethod] = useState('Transfer Bank (Simulasi)');
  const [receiptTarget, setReceiptTarget] = useState<SPPPayment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SPPPayment | null>(null);

  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    month: MONTHS[new Date().getMonth()],
    year: new Date().getFullYear(),
    amount: 250000,
    status: 'Belum Lunas' as SPPPayment['status'],
  });

  const filtered = useMemo(() => {
    return sppPayments.filter(p => {
      if (!isAdmin && linkedStudent && p.studentId !== linkedStudent.id) return false;
      const s = students.find(st => st.id === p.studentId);
      if (classFilter !== 'Semua' && s?.class !== classFilter) return false;
      if (monthFilter !== 'Semua' && p.month !== monthFilter) return false;
      return true;
    });
  }, [sppPayments, isAdmin, linkedStudent, students, classFilter, monthFilter]);

  const totalLunas = filtered.filter(p => p.status === 'Lunas').reduce((a, b) => a + b.amount, 0);
  const totalTunggakan = filtered.filter(p => p.status === 'Belum Lunas').reduce((a, b) => a + b.amount, 0);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    addSPPPayment(form);
    showToast(`Tagihan SPP ${form.month} ${form.year} berhasil dibuat.`);
    setFormOpen(false);
  };

  const handlePay = (e: FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    markSPPPaid(payTarget.id, payMethod);
    showToast(`Pembayaran SPP ${payTarget.month} berhasil dicatat (simulasi lokal).`);
    setPayTarget(null);
  };

  const receiptStudent = receiptTarget ? students.find(s => s.id === receiptTarget.studentId) : undefined;

  return (
    <ModuleWrapper
      title="Sistem Pembayaran SPP"
      subtitle="Kelola tagihan SPP bulanan, riwayat pelunasan, dan cetak bukti pembayaran (simulasi demo tanpa payment gateway)"
      action={
        isAdmin && (
          <button type="button" onClick={() => setFormOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} /> Buat Tagihan
          </button>
        )
      }
    >
      {/* Summary Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-5 flex items-center gap-4`}>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Wallet size={20} />
          </div>
          <div>
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatIDR(totalLunas)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Sudah Lunas</div>
          </div>
        </div>
        <div className={`${cardClass} p-5`}>
          <div className="text-lg font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {formatIDR(totalTunggakan)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Belum Lunas</div>
        </div>
        <div className={`${cardClass} p-5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed`}>
          <strong>Mode Simulasi Demo:</strong> Pelunasan SPP hanya memperbarui data lokal di peramban dan tidak terhubung ke payment gateway nyata.
        </div>
      </div>

      {/* Filters */}
      <div className={`${cardClass} p-4 flex flex-wrap gap-3 items-center`}>
        {isAdmin && (
          <select value={classFilter} onChange={e => setClassFilter(e.target.value)} className={`${inputClass} w-40`}>
            <option value="Semua">Semua Kelas</option>
            {schoolClasses.map(c => <option key={c.id} value={c.name}>Kelas {c.name}</option>)}
          </select>
        )}
        <select value={monthFilter} onChange={e => setMonthFilter(e.target.value)} className={`${inputClass} w-44`}>
          <option value="Semua">Semua Bulan</option>
          {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className={`${cardClass} overflow-hidden`}>
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Belum ada tagihan SPP" description="Tidak ada data pembayaran untuk filter yang dipilih." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[740px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">No. Kwitansi</th>
                  <th className="px-4 py-3 font-semibold">Siswa</th>
                  <th className="px-4 py-3 font-semibold">Periode</th>
                  <th className="px-4 py-3 font-semibold">Nominal</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map(p => {
                  const s = students.find(st => st.id === p.studentId);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-mono font-semibold text-primary-600 dark:text-primary-400">{p.receiptNo}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                        {s ? `${s.name} (${s.class})` : '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{p.month} {p.year}</td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-100">
                        {formatIDR(p.amount)}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {p.status === 'Lunas' ? (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            Lunas · {p.paidAt ? formatDateID(p.paidAt) : '-'}
                          </span>
                        ) : (
                          <span className="text-amber-600 dark:text-amber-400">Belum Lunas</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {p.status === 'Belum Lunas' ? (
                            <button
                              type="button"
                              onClick={() => setPayTarget(p)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 cursor-pointer"
                            >
                              <CheckCircle2 size={13} /> Bayar (Simulasi)
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setReceiptTarget(p)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-500/15 cursor-pointer"
                            >
                              <Printer size={13} /> Bukti
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(p)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 size={14} />
                            </button>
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

      {/* Add Bill Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Buat Tagihan SPP Baru">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className={labelClass}>Siswa</label>
            <select value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} className={inputClass}>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Bulan</label>
              <select value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} className={inputClass}>
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Tahun</label>
              <input type="number" value={form.year} onChange={e => setForm({ ...form, year: Number(e.target.value) })} className={`${inputClass} font-mono`} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Nominal (Rp)</label>
            <input type="number" min={10000} step={5000} value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} className={`${inputClass} font-mono`} />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Buat Tagihan</button>
          </div>
        </form>
      </Modal>

      {/* Simulate Payment Modal */}
      <Modal open={!!payTarget} onClose={() => setPayTarget(null)} title="Simulasi Pelunasan SPP" maxWidth="max-w-sm">
        <form onSubmit={handlePay} className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Tandai tagihan <strong>{payTarget?.month} {payTarget?.year}</strong> sebesar{' '}
            <strong className="font-mono">{payTarget ? formatIDR(payTarget.amount) : ''}</strong> sebagai Lunas?
          </p>
          <div>
            <label className={labelClass}>Metode Pembayaran (Simulasi)</label>
            <select value={payMethod} onChange={e => setPayMethod(e.target.value)} className={inputClass}>
              <option value="Transfer Bank (Simulasi)">Transfer Bank (Simulasi)</option>
              <option value="Tunai Loket TU (Simulasi)">Tunai Loket TU (Simulasi)</option>
              <option value="Dompet Digital (Simulasi)">Dompet Digital (Simulasi)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setPayTarget(null)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Konfirmasi Lunas</button>
          </div>
        </form>
      </Modal>

      {/* Printable Receipt */}
      <Modal open={!!receiptTarget} onClose={() => setReceiptTarget(null)} title="Bukti Pembayaran SPP" maxWidth="max-w-md">
        {receiptTarget && (
          <div className="space-y-5">
            <div className="print-area p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3 text-xs">
              <div className="text-center border-b border-slate-200 dark:border-slate-700 pb-3">
                <div className="font-bold text-sm text-slate-900 dark:text-slate-100">KWITANSI PEMBAYARAN SPP</div>
                <div className="text-slate-500">SMP Negeri 1 · No. <span className="font-mono">{receiptTarget.receiptNo}</span></div>
              </div>
              <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
                <div className="flex justify-between"><span>Siswa:</span><strong>{receiptStudent?.name || '-'}</strong></div>
                <div className="flex justify-between"><span>Kelas / NIS:</span><span className="font-mono">{receiptStudent?.class} / {receiptStudent?.nis}</span></div>
                <div className="flex justify-between"><span>Periode:</span><strong>{receiptTarget.month} {receiptTarget.year}</strong></div>
                <div className="flex justify-between"><span>Nominal:</span><strong className="font-mono">{formatIDR(receiptTarget.amount)}</strong></div>
                <div className="flex justify-between"><span>Tanggal Bayar:</span><span className="font-mono">{receiptTarget.paidAt ? formatDateID(receiptTarget.paidAt) : '-'}</span></div>
                <div className="flex justify-between"><span>Metode:</span><span>{receiptTarget.method || '-'}</span></div>
              </div>
              <div className="text-center pt-2 text-emerald-600 dark:text-emerald-400 font-bold border-t border-dashed border-slate-200 dark:border-slate-700">
                STATUS: LUNAS (SIMULASI DEMO)
              </div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setReceiptTarget(null)} className={btnSecondaryClass}>Tutup</button>
              <button type="button" onClick={() => window.print()} className={btnPrimaryClass}>
                <Printer size={14} /> Cetak Bukti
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
            deleteSPPPayment(deleteTarget.id);
            showToast('Tagihan SPP dihapus.', 'info');
          }
        }}
        title="Hapus Tagihan"
        message={`Hapus tagihan kwitansi "${deleteTarget?.receiptNo}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
