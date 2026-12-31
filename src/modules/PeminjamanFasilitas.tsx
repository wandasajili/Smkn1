import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { FacilityLoan } from '../types';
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
import { formatDateID, offsetDaysISO, todayISO } from '../utils/helpers';

const STATUS_STYLE: Record<FacilityLoan['status'], string> = {
  Dipinjam: 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300',
  Dikembalikan: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Terlambat: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
};

export const PeminjamanFasilitas = () => {
  const {
    facilityLoans,
    addFacilityLoan,
    updateFacilityLoanStatus,
    deleteFacilityLoan,
    currentUser,
    language,
  } = useApp();
  const { showToast } = useToast();
  const isAdmin = currentUser?.role === 'admin';

  const [filter, setFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<FacilityLoan | null>(null);
  const [form, setForm] = useState<{
    itemName: string;
    category: FacilityLoan['category'];
    borrowerName: string;
    borrowDate: string;
    returnDate: string;
    notes: string;
  }>({
    itemName: '',
    category: 'Proyektor',
    borrowerName: currentUser?.name || '',
    borrowDate: todayISO(),
    returnDate: offsetDaysISO(1),
    notes: '',
  });

  const filtered = useMemo(() => {
    if (filter === 'ALL') return facilityLoans;
    return facilityLoans.filter(l => l.status === filter || l.category === filter);
  }, [facilityLoans, filter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.itemName.trim() || !form.borrowerName.trim()) {
      showToast('Nama fasilitas dan peminjam wajib diisi.', 'error');
      return;
    }
    addFacilityLoan({
      itemName: form.itemName.trim(),
      category: form.category,
      borrowerName: form.borrowerName.trim(),
      borrowDate: form.borrowDate,
      returnDate: form.returnDate,
      status: 'Dipinjam',
      notes: form.notes.trim() || undefined,
    });
    showToast(`Peminjaman ${form.itemName} berhasil dicatat.`, 'success');
    setModalOpen(false);
    setForm({
      itemName: '',
      category: 'Proyektor',
      borrowerName: currentUser?.name || '',
      borrowDate: todayISO(),
      returnDate: offsetDaysISO(1),
      notes: '',
    });
  };

  const columns: TableColumn<FacilityLoan>[] = [
    {
      key: 'itemName',
      label: 'Fasilitas',
      sortable: true,
      sortValue: r => r.itemName,
      render: r => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-slate-100">{r.itemName}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.category}</p>
        </div>
      ),
    },
    {
      key: 'borrowerName',
      label: 'Peminjam',
      sortable: true,
      sortValue: r => r.borrowerName,
      render: r => <span className="text-slate-700 dark:text-slate-300">{r.borrowerName}</span>,
    },
    {
      key: 'borrowDate',
      label: 'Tgl Pinjam',
      sortable: true,
      sortValue: r => r.borrowDate,
      render: r => <span className="text-xs font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">{formatDateID(r.borrowDate)}</span>,
    },
    {
      key: 'returnDate',
      label: 'Tgl Kembali',
      sortable: true,
      sortValue: r => r.returnDate,
      render: r => <span className="text-xs font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">{formatDateID(r.returnDate)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortValue: r => r.status,
      render: r => (
        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLE[r.status]}`}>
          {r.status}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      align: 'right',
      render: r => (
        <div className="inline-flex items-center gap-1">
          {r.status !== 'Dikembalikan' && (
            <>
              <button
                type="button"
                onClick={() => {
                  updateFacilityLoanStatus(r.id, 'Dikembalikan');
                  showToast(`${r.itemName} ditandai sudah dikembalikan.`, 'success');
                }}
                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                title="Tandai Dikembalikan"
              >
                <CheckCircle2 size={16} />
              </button>
              {r.status === 'Dipinjam' && isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    updateFacilityLoanStatus(r.id, 'Terlambat');
                    showToast(`${r.itemName} ditandai terlambat.`, 'info');
                  }}
                  className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                  title="Tandai Terlambat"
                >
                  <AlertTriangle size={16} />
                </button>
              )}
            </>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setDeleting(r)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
              title="Hapus"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Facility Lending' : 'Peminjaman Fasilitas Sekolah'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Borrow projectors, laptops, or meeting rooms and track return statuses.'
              : 'Kelola peminjaman proyektor, laptop, ruang rapat, dan pantau status pengembaliannya.'}
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
          <Plus size={16} />
          Ajukan Peminjaman
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <ClipboardList size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Sedang Dipinjam</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {facilityLoans.filter(l => l.status === 'Dipinjam').length}
            </p>
          </div>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Sudah Dikembalikan</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {facilityLoans.filter(l => l.status === 'Dikembalikan').length}
          </p>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Terlambat Kembali</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-red-600 dark:text-red-400 mt-1">
            {facilityLoans.filter(l => l.status === 'Terlambat').length}
          </p>
        </div>
      </div>

      <AdvancedDataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Cari nama alat, ruang, atau peminjam..."
        searchKeys={r => `${r.itemName} ${r.category} ${r.borrowerName} ${r.status}`}
        filterLabel="Filter Peminjaman"
        filterValue={filter}
        onFilterChange={setFilter}
        filterOptions={[
          { label: 'Semua Status', value: 'ALL' },
          { label: 'Dipinjam', value: 'Dipinjam' },
          { label: 'Dikembalikan', value: 'Dikembalikan' },
          { label: 'Terlambat', value: 'Terlambat' },
          { label: 'Proyektor', value: 'Proyektor' },
          { label: 'Laptop', value: 'Laptop' },
          { label: 'Ruang Rapat', value: 'Ruang Rapat' },
        ]}
        emptyTitle="Belum ada catatan peminjaman"
        emptyDescription="Klik Ajukan Peminjaman untuk meminjam fasilitas sekolah."
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Ajukan Peminjaman Fasilitas">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Kategori</label>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value as FacilityLoan['category'] }))}
                className={inputClass}
              >
                <option value="Proyektor">Proyektor</option>
                <option value="Laptop">Laptop</option>
                <option value="Ruang Rapat">Ruang Rapat</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Nama Peminjam *</label>
              <input
                type="text"
                required
                value={form.borrowerName}
                onChange={e => setForm(f => ({ ...f, borrowerName: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Nama Fasilitas / Kode Unit *</label>
              <input
                type="text"
                required
                value={form.itemName}
                onChange={e => setForm(f => ({ ...f, itemName: e.target.value }))}
                placeholder="Contoh: Proyektor Epson EB-X06 (#02)"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tanggal Pinjam *</label>
              <input
                type="date"
                required
                value={form.borrowDate}
                onChange={e => setForm(f => ({ ...f, borrowDate: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tanggal Kembali *</label>
              <input
                type="date"
                required
                value={form.returnDate}
                onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Keperluan / Catatan</label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Untuk presentasi kelas, rapat MGMP, dll."
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Peminjaman
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteFacilityLoan(deleting.id);
            showToast('Catatan peminjaman dihapus.', 'info');
          }
        }}
        title="Hapus Catatan Peminjaman?"
        message={`Riwayat peminjaman ${deleting?.itemName} oleh ${deleting?.borrowerName} akan dihapus.`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </div>
  );
};
