import { FormEvent, useState } from 'react';
import { BookUser, Plus, Trash2, Printer } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { AdvancedDataTable, TableColumn } from '../components/AdvancedDataTable';
import {
  ConfirmModal,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { formatDateID, todayISO } from '../utils/helpers';
import { GuestBookEntry } from '../types';

export default function BukuTamu() {
  const { currentUser, guestBookEntries, addGuestBookEntry, deleteGuestBookEntry } = useApp();
  const { showToast } = useToast();
  const isAdmin = currentUser?.role === 'admin';

  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<GuestBookEntry | null>(null);

  const [visitorName, setVisitorName] = useState('');
  const [institution, setInstitution] = useState('');
  const [purpose, setPurpose] = useState('');
  const [hostName, setHostName] = useState('');
  const [arrivalDate, setArrivalDate] = useState(todayISO());
  const [arrivalTime, setArrivalTime] = useState(
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }).replace('.', ':')
  );
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !institution.trim() || !purpose.trim() || !hostName.trim()) {
      showToast('Lengkapi nama pengunjung, instansi, tujuan, dan pihak yang ditemui.', 'error');
      return;
    }
    addGuestBookEntry({
      visitorName: visitorName.trim(),
      institution: institution.trim(),
      purpose: purpose.trim(),
      hostName: hostName.trim(),
      arrivalDate,
      arrivalTime,
      notes: notes.trim(),
    });
    setVisitorName('');
    setInstitution('');
    setPurpose('');
    setHostName('');
    setNotes('');
    setModalOpen(false);
    showToast('Kunjungan tamu berhasil dicatat di buku tamu digital.', 'success');
  };

  const todayCount = guestBookEntries.filter(g => g.arrivalDate === todayISO()).length;

  const columns: TableColumn<GuestBookEntry>[] = [
    {
      key: 'arrivalDate',
      label: 'Waktu Datang',
      sortable: true,
      sortValue: r => `${r.arrivalDate} ${r.arrivalTime}`,
      render: r => (
        <div className="whitespace-nowrap">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            {formatDateID(r.arrivalDate)}
          </div>
          <div className="text-[11px] font-mono text-slate-400 tabular-nums">{r.arrivalTime} WIB</div>
        </div>
      ),
    },
    {
      key: 'visitorName',
      label: 'Pengunjung',
      sortable: true,
      sortValue: r => r.visitorName,
      render: r => (
        <div>
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{r.visitorName}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.institution}</div>
        </div>
      ),
    },
    {
      key: 'purpose',
      label: 'Tujuan Kunjungan',
      render: r => (
        <div className="text-xs text-slate-700 dark:text-slate-300 max-w-xs">
          {r.purpose}
          {r.notes && <div className="text-[11px] text-slate-400 mt-0.5">{r.notes}</div>}
        </div>
      ),
    },
    {
      key: 'hostName',
      label: 'Pihak Ditemui',
      sortable: true,
      sortValue: r => r.hostName,
      render: r => <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{r.hostName}</span>,
    },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            label: 'Aksi',
            align: 'right' as const,
            render: (r: GuestBookEntry) => (
              <button
                type="button"
                onClick={() => setDeleting(r)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                aria-label={`Hapus tamu ${r.visitorName}`}
              >
                <Trash2 size={14} />
              </button>
            ),
          },
        ]
      : []),
  ];

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Buku Tamu Digital
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Catat kunjungan tamu sekolah secara tertib beserta instansi asal, tujuan, pihak yang ditemui, dan riwayat pencarian.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button type="button" onClick={() => window.print()} className={btnSecondaryClass}>
            <Printer size={15} /> Cetak
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
            <Plus size={15} /> Catat Tamu Baru
          </button>
        </div>
      </div>

      {/* Quick KPI */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-5 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <BookUser size={19} />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {guestBookEntries.length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Kunjungan</div>
          </div>
        </div>
        <div className={`${cardClass} p-5`}>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {todayCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Tamu Hari Ini</div>
        </div>
      </div>

      <div className="print-area">
        <AdvancedDataTable
          data={guestBookEntries}
          columns={columns}
          searchPlaceholder="Cari nama tamu, instansi, tujuan, atau pihak ditemui..."
          searchKeys={r => `${r.visitorName} ${r.institution} ${r.purpose} ${r.hostName} ${r.notes || ''}`}
          emptyTitle="Belum ada catatan tamu"
          emptyDescription="Tambahkan kunjungan baru untuk mengisi buku tamu digital sekolah."
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Catat Kunjungan Tamu">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Nama Pengunjung *</label>
            <input type="text" value={visitorName} onChange={e => setVisitorName(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Instansi / Asal *</label>
            <input type="text" value={institution} onChange={e => setInstitution(e.target.value)} placeholder="Contoh: Dinas Pendidikan / Wali Murid" className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Tujuan Kunjungan *</label>
            <input type="text" value={purpose} onChange={e => setPurpose(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Pihak yang Ingin Ditemui *</label>
            <input type="text" value={hostName} onChange={e => setHostName(e.target.value)} placeholder="Contoh: Kepala Sekolah / Wali Kelas 7A" className={inputClass} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Tanggal</label>
              <input type="date" value={arrivalDate} onChange={e => setArrivalDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Waktu Kedatangan</label>
              <input type="time" value={arrivalTime} onChange={e => setArrivalTime(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Catatan Tambahan</label>
            <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Kunjungan
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteGuestBookEntry(deleting.id);
            showToast('Catatan kunjungan dihapus.', 'info');
          }
        }}
        title="Hapus Catatan Tamu"
        message={`Hapus riwayat kunjungan atas nama "${deleting?.visitorName}"?`}
        confirmLabel="Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
