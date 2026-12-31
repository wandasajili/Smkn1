import { useState, useMemo, FormEvent } from 'react';
import { Plus, Pencil, Trash2, ArrowRightLeft } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { AdvancedDataTable, TableColumn } from '../components/AdvancedDataTable';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { ClassName, Student } from '../types';
import {
  Avatar,
  ConfirmModal,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
} from '../components/UI';

const emptyForm: Omit<Student, 'id'> = {
  nis: '',
  name: '',
  class: '7A',
  gender: 'L',
  phone: '',
  address: '',
  parentName: '',
  parentPhone: '',
};

export default function DataSiswa() {
  const { students, schoolClasses, addStudent, updateStudent, deleteStudent, moveStudentClass } = useApp();
  const { showToast } = useToast();

  const [classFilter, setClassFilter] = useState<'Semua' | ClassName>('Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState<Omit<Student, 'id'>>(emptyForm);

  const [moveTarget, setMoveTarget] = useState<Student | null>(null);
  const [targetClass, setTargetClass] = useState<ClassName>('7A');
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const classOptions = useMemo(
    () => [
      { label: 'Semua Kelas', value: 'Semua' },
      ...schoolClasses.map(c => ({ label: `Kelas ${c.name}`, value: c.name })),
    ],
    [schoolClasses]
  );

  const filteredByClass = useMemo(
    () => students.filter(s => (classFilter === 'Semua' ? true : s.class === classFilter)),
    [students, classFilter]
  );

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
      class: schoolClasses[0]?.name || '7A',
      nis: `2425${String(students.length + 1).padStart(3, '0')}`,
    });
    setFormOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({
      nis: s.nis,
      name: s.name,
      class: s.class,
      gender: s.gender,
      phone: s.phone || '',
      address: s.address || '',
      parentName: s.parentName || '',
      parentPhone: s.parentPhone || '',
    });
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.nis.trim() || !form.name.trim()) {
      showToast('NIS dan Nama siswa wajib diisi.', 'error');
      return;
    }
    const duplicate = students.find(s => s.nis === form.nis.trim() && s.id !== editing?.id);
    if (duplicate) {
      showToast('NIS sudah terdaftar untuk siswa lain.', 'error');
      return;
    }
    if (editing) {
      updateStudent(editing.id, { ...form, nis: form.nis.trim(), name: form.name.trim() });
      showToast(`Data siswa ${form.name} berhasil diperbarui.`);
    } else {
      addStudent({ ...form, nis: form.nis.trim(), name: form.name.trim() });
      showToast(`Siswa ${form.name} berhasil ditambahkan.`);
    }
    setFormOpen(false);
  };

  const handleMove = (e: FormEvent) => {
    e.preventDefault();
    if (!moveTarget) return;
    moveStudentClass(moveTarget.id, targetClass);
    showToast(`${moveTarget.name} dipindahkan ke kelas ${targetClass}.`);
    setMoveTarget(null);
  };

  const columns: TableColumn<Student>[] = [
    {
      key: 'no',
      label: 'No',
      align: 'center',
      className: 'w-12',
      render: (_row, idx) => <span className="text-xs text-slate-400 tabular-nums">{idx + 1}</span>,
    },
    {
      key: 'nis',
      label: 'NIS',
      sortable: true,
      sortValue: r => r.nis,
      render: s => (
        <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
          {s.nis}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Nama Siswa',
      sortable: true,
      sortValue: r => r.name,
      render: s => (
        <div className="flex items-center gap-3">
          <Avatar name={s.name} size="sm" />
          <div className="min-w-0">
            <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">{s.name}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{s.phone || '-'}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'class',
      label: 'Kelas',
      sortable: true,
      sortValue: r => r.class,
      render: s => (
        <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
          Kelas {s.class}
        </span>
      ),
    },
    {
      key: 'gender',
      label: 'L/P',
      sortable: true,
      sortValue: r => r.gender,
      render: s => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {s.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
        </span>
      ),
    },
    {
      key: 'parent',
      label: 'Orang Tua / Wali',
      sortable: true,
      sortValue: r => r.parentName || '',
      render: s => (
        <div>
          <div className="text-xs font-medium text-slate-800 dark:text-slate-200">{s.parentName || '-'}</div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400">{s.parentPhone || ''}</div>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      align: 'right',
      render: s => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              setMoveTarget(s);
              setTargetClass(s.class);
            }}
            title="Pindahkan Kelas"
            className="p-2 rounded-lg text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/15 transition-colors cursor-pointer"
          >
            <ArrowRightLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => openEdit(s)}
            title="Edit Siswa"
            className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 transition-colors cursor-pointer"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(s)}
            title="Hapus Siswa"
            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 transition-colors cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <ModuleWrapper
      title="Manajemen Data Siswa"
      subtitle={`Total ${students.length} siswa terdaftar · Tabel modern dengan sorting, pencarian langsung, filter & pagination`}
      action={
        <button type="button" onClick={openAdd} className={btnPrimaryClass}>
          <Plus size={16} /> Tambah Siswa
        </button>
      }
    >
      <AdvancedDataTable
        data={filteredByClass}
        columns={columns}
        searchPlaceholder="Cari nama, NIS, atau nama orang tua..."
        searchKeys={s => `${s.nis} ${s.name} ${s.class} ${s.parentName || ''}`}
        filterLabel="Filter Kelas"
        filterOptions={classOptions}
        filterValue={classFilter}
        onFilterChange={v => setClassFilter(v as 'Semua' | ClassName)}
        emptyTitle="Siswa tidak ditemukan"
        emptyDescription="Ubah kata kunci pencarian atau pilih filter kelas lain."
        emptyAction={
          <button type="button" onClick={openAdd} className={btnPrimaryClass}>
            <Plus size={15} /> Tambah Siswa Baru
          </button>
        }
      />

      {/* Add/Edit Student Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
        subtitle="Pastikan NIS bersifat unik untuk setiap siswa."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>NIS *</label>
              <input
                type="text"
                required
                value={form.nis}
                onChange={e => setForm({ ...form, nis: e.target.value })}
                className={`${inputClass} font-mono`}
                placeholder="2425001"
              />
            </div>
            <div>
              <label className={labelClass}>Kelas *</label>
              <select
                value={form.class}
                onChange={e => setForm({ ...form, class: e.target.value as ClassName })}
                className={inputClass}
              >
                {schoolClasses.map(c => (
                  <option key={c.id} value={c.name}>Kelas {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Nama Lengkap *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="Nama lengkap siswa"
              />
            </div>
            <div>
              <label className={labelClass}>Jenis Kelamin</label>
              <select
                value={form.gender}
                onChange={e => setForm({ ...form, gender: e.target.value as 'L' | 'P' })}
                className={inputClass}
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>No. Telepon Siswa</label>
              <input
                type="text"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
                placeholder="08xx-xxxx-xxxx"
              />
            </div>
            <div>
              <label className={labelClass}>Nama Orang Tua / Wali</label>
              <input
                type="text"
                value={form.parentName}
                onChange={e => setForm({ ...form, parentName: e.target.value })}
                className={inputClass}
                placeholder="Nama wali"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Telepon Orang Tua</label>
              <input
                type="text"
                value={form.parentPhone}
                onChange={e => setForm({ ...form, parentPhone: e.target.value })}
                className={inputClass}
                placeholder="08xx-xxxx-xxxx"
              />
            </div>
            <div>
              <label className={labelClass}>Alamat</label>
              <input
                type="text"
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                className={inputClass}
                placeholder="Alamat tempat tinggal"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Tambahkan Siswa'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Move Class Modal */}
      <Modal
        open={!!moveTarget}
        onClose={() => setMoveTarget(null)}
        title="Pindahkan Kelas Siswa"
        subtitle={moveTarget ? `${moveTarget.name} (Saat ini: Kelas ${moveTarget.class})` : undefined}
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleMove} className="space-y-4">
          <div>
            <label className={labelClass}>Pilih Kelas Tujuan</label>
            <select
              value={targetClass}
              onChange={e => setTargetClass(e.target.value as ClassName)}
              className={inputClass}
            >
              {schoolClasses.map(c => (
                <option key={c.id} value={c.name}>Kelas {c.name}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setMoveTarget(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Pindahkan
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteStudent(deleteTarget.id);
            showToast(`Siswa ${deleteTarget.name} telah dihapus.`, 'info');
          }
        }}
        title="Hapus Data Siswa"
        message={`Hapus siswa "${deleteTarget?.name}" (${deleteTarget?.nis})? Data nilai dan riwayat peminjaman siswa ini juga akan terhapus.`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
