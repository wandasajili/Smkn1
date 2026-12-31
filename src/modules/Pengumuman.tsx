import { useState, useMemo, useEffect, FormEvent } from 'react';
import { Search, Plus, Calendar, Pencil, Trash2, Star } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { News, NewsCategory } from '../types';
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

const CATEGORIES: Array<'Semua' | NewsCategory> = ['Semua', 'Akademik', 'Ekstrakurikuler', 'Prestasi', 'Umum'];

export default function Pengumuman() {
  const {
    currentUser,
    news,
    addNews,
    updateNews,
    deleteNews,
    bookmarks,
    toggleNewsBookmark,
    navPayload,
    clearNavPayload,
  } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'Semua' | NewsCategory>('Semua');
  const [selectedNews, setSelectedNews] = useState<News | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<News | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsCategory>('Umum');
  const [content, setContent] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<News | null>(null);

  useEffect(() => {
    if (navPayload?.selectedId) {
      const found = news.find(n => n.id === navPayload.selectedId);
      if (found) setSelectedNews(found);
      clearNavPayload();
    } else if (navPayload?.searchQuery) {
      setQuery(navPayload.searchQuery);
      clearNavPayload();
    }
  }, [navPayload, news, clearNavPayload]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news
      .filter(n => (catFilter === 'Semua' ? true : n.category === catFilter))
      .filter(n => !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [news, query, catFilter]);

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setCategory('Umum');
    setContent('');
    setFormOpen(true);
  };

  const openEdit = (n: News) => {
    setEditing(n);
    setTitle(n.title);
    setCategory(n.category);
    setContent(n.content);
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Judul dan isi pengumuman wajib diisi.', 'error');
      return;
    }
    if (editing) {
      updateNews(editing.id, { title: title.trim(), category, content: content.trim() });
      showToast('Berita berhasil diperbarui.');
    } else {
      addNews({ title: title.trim(), category, content: content.trim() });
      showToast('Pengumuman baru berhasil dipublikasikan & dikirim ke notifikasi.');
    }
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Berita & Pengumuman"
      subtitle="Pusat informasi sekolah yang terhubung langsung ke Dashboard, Portal Orang Tua, dan Notifikasi"
      action={
        canManage && (
          <button type="button" onClick={openAdd} className={btnPrimaryClass}>
            <Plus size={16} /> Tambah Berita
          </button>
        )
      }
    >
      {/* Controls */}
      <div className={`${cardClass} p-4 flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center`}>
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Cari judul atau isi pengumuman..."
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
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState
            title="Tidak ada berita ditemukan"
            description="Coba ganti kata kunci pencarian atau pilih kategori lain."
          />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(n => (
            <article
              key={n.id}
              className={`${cardClass} overflow-hidden flex flex-col hover:border-primary-300 dark:hover:border-primary-700 transition-all`}
            >
              <div
                className="h-2 w-full"
                style={{ backgroundColor: n.accentColor || '#1a73e8' }}
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="font-semibold text-primary-600 dark:text-primary-400">
                    {n.category}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar size={12} /> {formatDateID(n.date)}
                  </span>
                </div>
                <h3
                  onClick={() => setSelectedNews(n)}
                  className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug mb-2 cursor-pointer hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                >
                  {n.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed mb-4">
                  {n.content}
                </p>

                <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedNews(n)}
                    className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                  >
                    Baca selengkapnya
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const isFav = bookmarks.newsIds.includes(n.id);
                        toggleNewsBookmark(n.id);
                        showToast(isFav ? 'Berita dihapus dari favorit.' : 'Berita disimpan ke favorit.', 'info');
                      }}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        bookmarks.newsIds.includes(n.id)
                          ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/15'
                          : 'text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/15'
                      }`}
                      title={bookmarks.newsIds.includes(n.id) ? 'Hapus dari Favorit' : 'Simpan ke Favorit'}
                    >
                      <Star size={14} fill={bookmarks.newsIds.includes(n.id) ? 'currentColor' : 'none'} />
                    </button>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(n)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                          title="Edit Berita"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(n)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                          title="Hapus Berita"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!selectedNews}
        onClose={() => setSelectedNews(null)}
        title={selectedNews?.title || ''}
        subtitle={
          selectedNews
            ? `${selectedNews.category} · ${formatDateID(selectedNews.date)} · Oleh ${selectedNews.author || 'Admin'}`
            : undefined
        }
        maxWidth="max-w-2xl"
      >
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {selectedNews?.content}
        </p>
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Berita / Pengumuman' : 'Tambah Berita Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Judul *</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className={inputClass}
              placeholder="Judul pengumuman sekolah"
            />
          </div>
          <div>
            <label className={labelClass}>Kategori</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as NewsCategory)}
              className={inputClass}
            >
              <option value="Umum">Umum</option>
              <option value="Akademik">Akademik</option>
              <option value="Ekstrakurikuler">Ekstrakurikuler</option>
              <option value="Prestasi">Prestasi</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Isi Konten *</label>
            <textarea
              rows={5}
              required
              value={content}
              onChange={e => setContent(e.target.value)}
              className={`${inputClass} resize-none`}
              placeholder="Tulis informasi lengkap pengumuman..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Publikasikan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteNews(deleteTarget.id);
            showToast('Pengumuman telah dihapus.', 'info');
          }
        }}
        title="Hapus Pengumuman"
        message={`Hapus berita "${deleteTarget?.title}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
