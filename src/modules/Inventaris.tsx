import { FormEvent, useMemo, useState } from 'react';
import { Boxes, Plus, Edit3, Trash2, Printer, CheckCircle2, Wrench, AlertTriangle } from 'lucide-react';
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
import { InventoryItem } from '../types';

const STATUS_BADGE: Record<InventoryItem['status'], string> = {
  Baik: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  'Dalam Perbaikan': 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300',
  Rusak: 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300',
};

export default function Inventaris() {
  const { inventoryItems, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useApp();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [deleting, setDeleting] = useState<InventoryItem | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryItem['category']>('Elektronik');
  const [quantity, setQuantity] = useState(1);
  const [condition, setCondition] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState<InventoryItem['status']>('Baik');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(
    () => (statusFilter === 'ALL' ? inventoryItems : inventoryItems.filter(i => i.status === statusFilter)),
    [inventoryItems, statusFilter]
  );

  const summary = useMemo(() => {
    const totalUnit = inventoryItems.reduce((a, b) => a + b.quantity, 0);
    const baik = inventoryItems.filter(i => i.status === 'Baik').length;
    const perbaikan = inventoryItems.filter(i => i.status === 'Dalam Perbaikan').length;
    const rusak = inventoryItems.filter(i => i.status === 'Rusak').length;
    return { totalUnit, baik, perbaikan, rusak };
  }, [inventoryItems]);

  const openAdd = () => {
    setEditing(null);
    setCode(`INV-BRG-${String(inventoryItems.length + 1).padStart(3, '0')}`);
    setName('');
    setCategory('Elektronik');
    setQuantity(1);
    setCondition('Berfungsi normal');
    setLocation('Gudang Sarpras');
    setStatus('Baik');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setCode(item.code);
    setName(item.name);
    setCategory(item.category);
    setQuantity(item.quantity);
    setCondition(item.condition);
    setLocation(item.location);
    setStatus(item.status);
    setNotes(item.notes || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim() || !location.trim()) {
      showToast('Kode, nama barang, dan lokasi penyimpanan wajib diisi.', 'error');
      return;
    }
    const payload = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      category,
      quantity: Math.max(1, Number(quantity) || 1),
      condition: condition.trim() || '-',
      location: location.trim(),
      status,
      notes: notes.trim(),
    };
    if (editing) {
      updateInventoryItem(editing.id, payload);
      showToast('Data inventaris diperbarui.', 'success');
    } else {
      addInventoryItem(payload);
      showToast('Barang baru ditambahkan ke inventaris.', 'success');
    }
    setModalOpen(false);
  };

  const columns: TableColumn<InventoryItem>[] = [
    {
      key: 'code',
      label: 'Kode',
      sortable: true,
      sortValue: r => r.code,
      render: r => <span className="font-mono text-xs font-semibold text-primary-600 dark:text-primary-400">{r.code}</span>,
    },
    {
      key: 'name',
      label: 'Nama Barang',
      sortable: true,
      sortValue: r => r.name,
      render: r => (
        <div>
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{r.name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.category} · {r.condition}</div>
        </div>
      ),
    },
    {
      key: 'quantity',
      label: 'Jumlah',
      align: 'center',
      sortable: true,
      sortValue: r => r.quantity,
      render: r => <span className="font-mono text-xs font-bold tabular-nums">{r.quantity} unit</span>,
    },
    {
      key: 'location',
      label: 'Lokasi',
      sortable: true,
      sortValue: r => r.location,
      render: r => <span className="text-xs text-slate-700 dark:text-slate-300">{r.location}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortValue: r => r.status,
      render: r => <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap ${STATUS_BADGE[r.status]}`}>{r.status}</span>,
    },
    {
      key: 'actions',
      label: 'Aksi',
      align: 'right',
      render: r => (
        <div className="flex items-center justify-end gap-1 no-print">
          <button
            type="button"
            onClick={() => openEdit(r)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label={`Edit ${r.name}`}
          >
            <Edit3 size={14} />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(r)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
            aria-label={`Hapus ${r.name}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Manajemen Inventaris Sekolah
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pantau komputer, proyektor, meja, kursi, dan perlengkapan sekolah lengkap dengan kondisi, lokasi, dan laporan siap cetak.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button type="button" onClick={() => window.print()} className={btnSecondaryClass}>
            <Printer size={15} /> Cetak Laporan
          </button>
          <button type="button" onClick={openAdd} className={btnPrimaryClass}>
            <Plus size={15} /> Tambah Barang
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${cardClass} p-5 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <Boxes size={18} />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums">{summary.totalUnit}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Unit Barang</div>
          </div>
        </div>
        <div className={`${cardClass} p-5 flex items-center gap-3`}>
          <CheckCircle2 size={20} className="text-emerald-500" />
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">{summary.baik}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Status Baik</div>
          </div>
        </div>
        <div className={`${cardClass} p-5 flex items-center gap-3`}>
          <Wrench size={20} className="text-amber-500" />
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">{summary.perbaikan}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Dalam Perbaikan</div>
          </div>
        </div>
        <div className={`${cardClass} p-5 flex items-center gap-3`}>
          <AlertTriangle size={20} className="text-red-500" />
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-red-600 dark:text-red-400">{summary.rusak}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Rusak</div>
          </div>
        </div>
      </div>

      <div className="print-area">
        <AdvancedDataTable
          data={filtered}
          columns={columns}
          searchPlaceholder="Cari kode, nama barang, kategori, atau lokasi..."
          searchKeys={r => `${r.code} ${r.name} ${r.category} ${r.location} ${r.condition}`}
          filterLabel="Filter status"
          filterValue={statusFilter}
          onFilterChange={setStatusFilter}
          filterOptions={[
            { label: 'Semua Status', value: 'ALL' },
            { label: 'Baik', value: 'Baik' },
            { label: 'Dalam Perbaikan', value: 'Dalam Perbaikan' },
            { label: 'Rusak', value: 'Rusak' },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Inventaris' : 'Tambah Barang Inventaris'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Kode Inventaris *</label>
              <input type="text" value={code} onChange={e => setCode(e.target.value)} className={`${inputClass} font-mono`} required />
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select value={category} onChange={e => setCategory(e.target.value as InventoryItem['category'])} className={inputClass}>
                <option value="Elektronik">Elektronik</option>
                <option value="Furnitur">Furnitur</option>
                <option value="Laboratorium">Laboratorium</option>
                <option value="Olahraga">Olahraga</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Nama Barang *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputClass} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Jumlah Unit</label>
              <input type="number" min={1} value={quantity} onChange={e => setQuantity(Number(e.target.value))} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Status Barang</label>
              <select value={status} onChange={e => setStatus(e.target.value as InventoryItem['status'])} className={inputClass}>
                <option value="Baik">Baik</option>
                <option value="Dalam Perbaikan">Dalam Perbaikan</option>
                <option value="Rusak">Rusak</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Kondisi Barang</label>
            <input type="text" value={condition} onChange={e => setCondition(e.target.value)} placeholder="Contoh: Berfungsi normal" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Lokasi Penyimpanan *</label>
            <input type="text" value={location} onChange={e => setLocation(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Catatan</label>
            <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Tambahkan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteInventoryItem(deleting.id);
            showToast('Barang dihapus dari inventaris.', 'info');
          }
        }}
        title="Hapus Barang Inventaris"
        message={`Hapus "${deleting?.name}" (${deleting?.code}) dari data inventaris sekolah?`}
        confirmLabel="Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
