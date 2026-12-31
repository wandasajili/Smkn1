import { useState, useMemo, useEffect, FormEvent } from 'react';
import { Search, Plus, BookOpen, Pencil, Trash2, RotateCcw, AlertTriangle, Star } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { Book, BookCategory } from '../types';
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

const CATEGORIES: Array<'Semua' | BookCategory> = ['Semua', 'Fiksi', 'Sains', 'Sejarah', 'Pelajaran'];
const COVER_COLORS = [
  'bg-sky-600',
  'bg-emerald-600',
  'bg-indigo-700',
  'bg-amber-700',
  'bg-rose-600',
  'bg-slate-800',
  'bg-teal-700',
  'bg-violet-700',
];

export default function Perpustakaan() {
  const {
    currentUser,
    books,
    loans,
    students,
    addBook,
    updateBook,
    deleteBook,
    borrowBook,
    returnBook,
    bookmarks,
    toggleBookBookmark,
    navPayload,
    clearNavPayload,
  } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin';
  const [activeTab, setActiveTab] = useState<'katalog' | 'riwayat'>('katalog');
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'Semua' | BookCategory>('Semua');

  // Book CRUD modal
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookForm, setBookForm] = useState<Omit<Book, 'id'>>({
    title: '',
    author: '',
    year: new Date().getFullYear(),
    category: 'Fiksi',
    stock: 3,
    totalStock: 3,
    isbn: '',
    coverColor: COVER_COLORS[0],
  });
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);

  // Borrow modal
  const [borrowTarget, setBorrowTarget] = useState<Book | null>(null);
  const [borrowStudentId, setBorrowStudentId] = useState<string>(
    currentUser?.role === 'siswa' && currentUser.linkedStudentId
      ? currentUser.linkedStudentId
      : students[0]?.id || ''
  );
  const [durationDays, setDurationDays] = useState(7);

  useEffect(() => {
    if (navPayload?.searchQuery) {
      setQuery(navPayload.searchQuery);
      setActiveTab('katalog');
      clearNavPayload();
    }
  }, [navPayload, clearNavPayload]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books
      .filter(b => (catFilter === 'Semua' ? true : b.category === catFilter))
      .filter(b => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
  }, [books, query, catFilter]);

  const visibleLoans = useMemo(() => {
    if (currentUser?.role === 'siswa' && currentUser.linkedStudentId) {
      return loans.filter(l => l.studentId === currentUser.linkedStudentId);
    }
    return loans;
  }, [loans, currentUser]);

  const openAddBook = () => {
    setEditingBook(null);
    setBookForm({
      title: '',
      author: '',
      year: new Date().getFullYear(),
      category: 'Fiksi',
      stock: 3,
      totalStock: 3,
      isbn: '',
      coverColor: COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)],
    });
    setBookModalOpen(true);
  };

  const openEditBook = (b: Book) => {
    setEditingBook(b);
    setBookForm({
      title: b.title,
      author: b.author,
      year: b.year,
      category: b.category,
      stock: b.stock,
      totalStock: b.totalStock,
      isbn: b.isbn || '',
      coverColor: b.coverColor,
    });
    setBookModalOpen(true);
  };

  const handleSaveBook = (e: FormEvent) => {
    e.preventDefault();
    if (!bookForm.title.trim() || !bookForm.author.trim()) {
      showToast('Judul dan pengarang buku wajib diisi.', 'error');
      return;
    }
    const total = Math.max(bookForm.stock, bookForm.totalStock);
    if (editingBook) {
      updateBook(editingBook.id, { ...bookForm, totalStock: total });
      showToast(`Buku "${bookForm.title}" berhasil diperbarui.`);
    } else {
      addBook({ ...bookForm, totalStock: total });
      showToast(`Buku "${bookForm.title}" berhasil ditambahkan.`);
    }
    setBookModalOpen(false);
  };

  const handleBorrowSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!borrowTarget) return;
    const res = borrowBook(borrowTarget.id, borrowStudentId, durationDays);
    if (!res.ok) {
      showToast(res.error || 'Gagal meminjam buku.', 'error');
    } else {
      showToast(`Peminjaman "${borrowTarget.title}" berhasil dicatat.`);
      setBorrowTarget(null);
    }
  };

  const isOverdue = (dueDate: string, status: string) =>
    status === 'Dipinjam' && dueDate < todayISO();

  return (
    <ModuleWrapper
      title="Perpustakaan Digital"
      subtitle="Katalog buku, peminjaman terhubung ke Data Siswa, dan riwayat pengembalian lengkap"
      action={
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('katalog')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'katalog'
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Katalog ({books.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('riwayat')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'riwayat'
                  ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Riwayat Peminjaman ({visibleLoans.filter(l => l.status === 'Dipinjam').length} aktif)
            </button>
          </div>
          {canManage && (
            <button type="button" onClick={openAddBook} className={btnPrimaryClass}>
              <Plus size={16} /> Tambah Buku
            </button>
          )}
        </div>
      }
    >
      {activeTab === 'katalog' ? (
        <>
          <div className={`${cardClass} p-4 flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center`}>
            <div className="relative flex-1 max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Cari judul atau pengarang buku..."
                className={`${inputClass} pl-9`}
              />
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                    catFilter === c
                      ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {filteredBooks.length === 0 ? (
            <div className={`${cardClass} p-6`}>
              <EmptyState title="Buku tidak ditemukan" description="Coba ubah filter kategori atau kata kunci pencarian." />
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredBooks.map(b => (
                <div
                  key={b.id}
                  className={`${cardClass} overflow-hidden flex flex-col hover:border-primary-300 dark:hover:border-primary-700 transition-all`}
                >
                  <div className={`h-32 ${b.coverColor} p-4 flex flex-col justify-between relative text-white`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium text-white/80">{b.category} · {b.year}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const isFav = bookmarks.bookIds.includes(b.id);
                            toggleBookBookmark(b.id);
                            showToast(isFav ? 'Buku dihapus dari favorit.' : 'Buku disimpan ke favorit.', 'info');
                          }}
                          aria-label={bookmarks.bookIds.includes(b.id) ? 'Hapus buku dari favorit' : 'Tandai buku favorit'}
                          className="p-1 rounded-md bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                        >
                          <Star
                            size={13}
                            className={bookmarks.bookIds.includes(b.id) ? 'text-amber-300' : 'text-white'}
                            fill={bookmarks.bookIds.includes(b.id) ? 'currentColor' : 'none'}
                          />
                        </button>
                        <BookOpen size={15} className="text-white/60" />
                      </div>
                    </div>
                    <h3 className="font-bold text-sm leading-snug line-clamp-2">{b.title}</h3>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 line-clamp-1">{b.author}</p>
                    {b.isbn && (
                      <p className="text-[10px] font-mono text-slate-400 mt-0.5 tabular-nums">ISBN {b.isbn}</p>
                    )}

                    <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          b.stock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        Stok {b.stock}/{b.totalStock}
                      </span>
                      <div className="flex items-center gap-1">
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditBook(b)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                              title="Edit Buku"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(b)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                              title="Hapus Buku"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={b.stock <= 0}
                          onClick={() => {
                            setBorrowTarget(b);
                            if (currentUser?.role === 'siswa' && currentUser.linkedStudentId) {
                              setBorrowStudentId(currentUser.linkedStudentId);
                            } else {
                              setBorrowStudentId(students[0]?.id || '');
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          Pinjam
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className={`${cardClass} overflow-hidden`}>
          {visibleLoans.length === 0 ? (
            <div className="p-6">
              <EmptyState title="Belum ada riwayat peminjaman" description="Transaksi peminjaman dan pengembalian buku akan tercatat di sini." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[740px]">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Judul Buku</th>
                    <th className="px-4 py-3 font-semibold">Peminjam</th>
                    <th className="px-4 py-3 font-semibold">Tgl Pinjam</th>
                    <th className="px-4 py-3 font-semibold">Tenggat</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleLoans.map(loan => {
                    const book = books.find(b => b.id === loan.bookId);
                    const student = students.find(s => s.id === loan.studentId);
                    const late = isOverdue(loan.dueDate, loan.status);
                    return (
                      <tr key={loan.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                          {book?.title || 'Buku dihapus'}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                          {student ? `${student.name} (${student.class})` : '-'}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {formatDateID(loan.borrowDate)}
                        </td>
                        <td className={`px-4 py-3 font-mono tabular-nums ${late ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                          {formatDateID(loan.dueDate)}
                        </td>
                        <td className="px-4 py-3">
                          {loan.status === 'Dikembalikan' ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                              Dikembalikan · {formatDateID(loan.returnDate || '')}
                            </span>
                          ) : late ? (
                            <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-semibold">
                              <AlertTriangle size={12} /> Terlambat
                            </span>
                          ) : (
                            <span className="text-amber-600 dark:text-amber-400 font-semibold">Sedang Dipinjam</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {loan.status === 'Dipinjam' ? (
                            <button
                              type="button"
                              onClick={() => {
                                returnBook(loan.id);
                                showToast('Pengembalian buku berhasil dicatat.');
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                            >
                              <RotateCcw size={13} /> Kembalikan
                            </button>
                          ) : (
                            <span className="text-slate-400">Selesai</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Borrow Modal */}
      <Modal
        open={!!borrowTarget}
        onClose={() => setBorrowTarget(null)}
        title="Pinjam Buku"
        subtitle={borrowTarget ? `${borrowTarget.title} — ${borrowTarget.author}` : undefined}
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleBorrowSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Siswa Peminjam</label>
            <select
              value={borrowStudentId}
              disabled={currentUser?.role === 'siswa'}
              onChange={e => setBorrowStudentId(e.target.value)}
              className={inputClass}
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.nis} — {s.name} ({s.class})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Durasi Peminjaman</label>
            <select
              value={durationDays}
              onChange={e => setDurationDays(Number(e.target.value))}
              className={inputClass}
            >
              <option value={3}>3 Hari</option>
              <option value={7}>7 Hari</option>
              <option value={14}>14 Hari</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setBorrowTarget(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Proses Pinjam
            </button>
          </div>
        </form>
      </Modal>

      {/* Add/Edit Book Modal */}
      <Modal
        open={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        title={editingBook ? 'Edit Data Buku' : 'Tambah Buku Baru'}
      >
        <form onSubmit={handleSaveBook} className="space-y-4">
          <div>
            <label className={labelClass}>Judul Buku *</label>
            <input
              type="text"
              required
              value={bookForm.title}
              onChange={e => setBookForm({ ...bookForm, title: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Pengarang *</label>
              <input
                type="text"
                required
                value={bookForm.author}
                onChange={e => setBookForm({ ...bookForm, author: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select
                value={bookForm.category}
                onChange={e => setBookForm({ ...bookForm, category: e.target.value as BookCategory })}
                className={inputClass}
              >
                <option value="Fiksi">Fiksi</option>
                <option value="Sains">Sains</option>
                <option value="Sejarah">Sejarah</option>
                <option value="Pelajaran">Pelajaran</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Tahun</label>
              <input
                type="number"
                value={bookForm.year}
                onChange={e => setBookForm({ ...bookForm, year: Number(e.target.value) })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Stok Tersedia</label>
              <input
                type="number"
                min={0}
                value={bookForm.stock}
                onChange={e => setBookForm({ ...bookForm, stock: Number(e.target.value) })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Total Koleksi</label>
              <input
                type="number"
                min={1}
                value={bookForm.totalStock}
                onChange={e => setBookForm({ ...bookForm, totalStock: Number(e.target.value) })}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>ISBN (Opsional)</label>
            <input
              type="text"
              value={bookForm.isbn}
              onChange={e => setBookForm({ ...bookForm, isbn: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setBookModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editingBook ? 'Simpan Perubahan' : 'Tambahkan Buku'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteBook(deleteTarget.id);
            showToast('Buku berhasil dihapus.', 'info');
          }
        }}
        title="Hapus Buku"
        message={`Hapus buku "${deleteTarget?.title}" beserta riwayat peminjamannya?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
