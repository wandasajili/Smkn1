import { FormEvent, useMemo, useState } from 'react';
import {
  Download,
  Edit2,
  GraduationCap,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { AlumniRecord } from '../types';
import { AdvancedDataTable, TableColumn } from '../components/AdvancedDataTable';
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
import { exportToCSV } from '../utils/helpers';

const EMPTY_FORM = {
  name: '',
  nis: '',
  graduationYear: new Date().getFullYear(),
  lastClass: '9A',
  contact: '',
  status: '',
  notes: '',
};

export const Alumni = () => {
  const { alumniRecords, addAlumni, updateAlumni, deleteAlumni, currentUser, language } = useApp();
  const { showToast } = useToast();
  const isAdmin = currentUser?.role === 'admin';

  const [yearFilter, setYearFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AlumniRecord | null>(null);
  const [deleting, setDeleting] = useState<AlumniRecord | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const years = useMemo(
    () =>
      Array.from(new Set(alumniRecords.map(a => String(a.graduationYear)))).sort(
        (a, b) => Number(b) - Number(a)
      ),
    [alumniRecords]
  );

  const filteredData = useMemo(() => {
    if (yearFilter === 'ALL') return alumniRecords;
    return alumniRecords.filter(a => String(a.graduationYear) === yearFilter);
  }, [alumniRecords, yearFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (row: AlumniRecord) => {
    setEditing(row);
    setForm({
      name: row.name,
      nis: row.nis || '',
      graduationYear: row.graduationYear,
      lastClass: row.lastClass,
      contact: row.contact,
      status: row.status,
      notes: row.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.status.trim()) {
      showToast('Nama alumni dan status pendidikan/pekerjaan wajib diisi.', 'error');
      return;
    }
    const payload = {
      name: form.name.trim(),
      nis: form.nis.trim() || undefined,
      graduationYear: Number(form.graduationYear) || new Date().getFullYear(),
      lastClass: form.lastClass.trim() || '9A',
      contact: form.contact.trim() || '-',
      status: form.status.trim(),
      notes: form.notes.trim() || undefined,
    };
    if (editing) {
      updateAlumni(editing.id, payload);
      showToast(`Data alumni ${payload.name} berhasil diperbarui.`, 'success');
    } else {
      addAlumni(payload);
      showToast(`Alumni ${payload.name} berhasil ditambahkan.`, 'success');
    }
    setModalOpen(false);
  };

  const columns: TableColumn<AlumniRecord>[] = [
    {
      key: 'name',
      label: 'Alumni',
      sortable: true,
      sortValue: r => r.name,
      render: r => (
        <div className="flex items-center gap-3">
          <Avatar name={r.name} size="sm" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">{r.name}</p>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {r.nis ? `NIS: ${r.nis}` : 'Tanpa NIS'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'graduationYear',
      label: 'Angkatan',
      sortable: true,
      sortValue: r => r.graduationYear,
      render: r => (
        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 tabular-nums">
          {r.graduationYear}
        </span>
      ),
    },
    {
      key: 'lastClass',
      label: 'Kelas Terakhir',
      sortable: true,
      sortValue: r => r.lastClass,
      render: r => <span className="text-slate-700 dark:text-slate-300">Kelas {r.lastClass}</span>,
    },
    {
      key: 'contact',
      label: 'Kontak',
      render: r => (
        <span className="font-mono text-xs text-slate-600 dark:text-slate-300">{r.contact}</span>
      ),
    },
    {
      key: 'status',
      label: 'Pendidikan / Pekerjaan',
      sortable: true,
      sortValue: r => r.status,
      render: r => (
        <div>
          <p className="font-medium text-slate-800 dark:text-slate-200">{r.status}</p>
          {r.notes && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{r.notes}</p>
          )}
        </div>
      ),
    },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            label: 'Aksi',
            align: 'right' as const,
            render: (r: AlumniRecord) => (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(r)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Edit alumni"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(r)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Hapus alumni"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const handleExport = () => {
    exportToCSV(
      'data-alumni-smpn1.csv',
      ['Nama', 'NIS', 'Tahun Lulus', 'Kelas Terakhir', 'Kontak', 'Status', 'Catatan'],
      filteredData.map(a => [
        a.name,
        a.nis || '-',
        a.graduationYear,
        a.lastClass,
        a.contact,
        a.status,
        a.notes || '',
      ])
    );
    showToast('Data alumni berhasil diekspor ke CSV.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Alumni Directory' : 'Sistem Alumni'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Manage graduate profiles, contacts, and continuing education or careers.'
              : 'Direktori lulusan SMP Negeri 1 beserta kontak dan status pendidikan atau pekerjaan.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleExport} className={btnSecondaryClass}>
            <Download size={16} />
            Ekspor CSV
          </button>
          {isAdmin && (
            <button type="button" onClick={openAdd} className={btnPrimaryClass}>
              <Plus size={16} />
              Tambah Alumni
            </button>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <GraduationCap size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Alumni</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {alumniRecords.length}
            </p>
          </div>
        </div>
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-mono font-bold text-sm">
            {years.length}
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Angkatan Tercatat</p>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
              {years.length > 0 ? `${years[years.length - 1]} – ${years[0]}` : '-'}
            </p>
          </div>
        </div>
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-mono font-bold text-sm">
            {years[0] || '-'}
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Lulusan Angkatan Terbaru</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {years[0]
                ? alumniRecords.filter(a => String(a.graduationYear) === years[0]).length
                : 0}
            </p>
          </div>
        </div>
      </div>

      <AdvancedDataTable
        data={filteredData}
        columns={columns}
        searchPlaceholder="Cari nama alumni, NIS, atau sekolah lanjutan..."
        searchKeys={r => `${r.name} ${r.nis || ''} ${r.lastClass} ${r.status} ${r.graduationYear}`}
        filterLabel="Filter Tahun Lulus"
        filterValue={yearFilter}
        onFilterChange={setYearFilter}
        filterOptions={[
          { label: 'Semua Angkatan', value: 'ALL' },
          ...years.map(y => ({ label: `Angkatan ${y}`, value: y })),
        ]}
        emptyTitle="Belum ada data alumni"
        emptyDescription="Tambahkan data alumni atau luluskan siswa kelas 9 melalui menu Kenaikan Kelas."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Data Alumni' : 'Tambah Data Alumni'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Nama Lengkap *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Contoh: Nadia Kusuma"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>NIS</label>
              <input
                type="text"
                value={form.nis}
                onChange={e => setForm(f => ({ ...f, nis: e.target.value }))}
                placeholder="Opsional"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tahun Kelulusan *</label>
              <input
                type="number"
                required
                min={1990}
                max={2100}
                value={form.graduationYear}
                onChange={e => setForm(f => ({ ...f, graduationYear: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kelas Terakhir</label>
              <input
                type="text"
                value={form.lastClass}
                onChange={e => setForm(f => ({ ...f, lastClass: e.target.value }))}
                placeholder="Contoh: 9A"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kontak (HP/Email)</label>
              <input
                type="text"
                value={form.contact}
                onChange={e => setForm(f => ({ ...f, contact: e.target.value }))}
                placeholder="0812xxxx / email"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Status Pendidikan / Pekerjaan *</label>
              <input
                type="text"
                required
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                placeholder="Contoh: SMA Negeri 1 / Kuliah Teknik / Bekerja"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Catatan Tambahan</label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Prestasi atau keterangan tambahan..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Tambah Alumni'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteAlumni(deleting.id);
            showToast(`Alumni ${deleting.name} dihapus.`, 'info');
          }
        }}
        title="Hapus Data Alumni?"
        message={`Data alumni atas nama ${deleting?.name} akan dihapus secara permanen dari direktori.`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </div>
  );
};
