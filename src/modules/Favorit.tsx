import { Star, ArrowRight, Megaphone, BookOpen, Trash2 } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { NAV_ITEMS } from '../config/navigation';
import { formatDateID } from '../utils/helpers';
import { EmptyState, cardClass } from '../components/UI';

export default function Favorit() {
  const {
    bookmarks,
    allowedModules,
    news,
    books,
    navigate,
    toggleMenuBookmark,
    toggleNewsBookmark,
    toggleBookBookmark,
  } = useApp();
  const { showToast } = useToast();

  const favMenus = bookmarks.menuIds
    .filter(id => allowedModules.includes(id))
    .map(id => NAV_ITEMS.find(n => n.id === id))
    .filter((item): item is NonNullable<typeof item> => !!item);

  const favNews = news.filter(n => bookmarks.newsIds.includes(n.id));
  const favBooks = books.filter(b => bookmarks.bookIds.includes(b.id));

  return (
    <ModuleWrapper
      title="Favorit & Bookmark"
      subtitle="Akses cepat ke menu, berita, dan buku perpustakaan yang Anda tandai sebagai favorit di peramban ini"
    >
      {/* Favorite Menus */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Star size={17} className="text-amber-500" fill="currentColor" />
          Menu Favorit ({favMenus.length})
        </h3>
        {favMenus.length === 0 ? (
          <div className={`${cardClass} p-6`}>
            <EmptyState
              title="Belum ada menu favorit"
              description="Arahkan kursor ke item menu di sidebar lalu klik ikon bintang untuk menyimpan pintasan cepat."
            />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {favMenus.map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className={`${cardClass} p-4 flex items-center justify-between gap-3 hover:border-primary-300 dark:hover:border-primary-700 transition-colors`}
                >
                  <button
                    type="button"
                    onClick={() => navigate(item.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                      <Icon size={17} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-slate-400">{item.group}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleMenuBookmark(item.id);
                      showToast(`${item.label} dihapus dari favorit.`, 'info');
                    }}
                    className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 cursor-pointer shrink-0"
                    title="Hapus favorit"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Favorite News */}
        <section className="space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Megaphone size={17} className="text-primary-500" />
            Berita Tersimpan ({favNews.length})
          </h3>
          <div className={`${cardClass} p-5`}>
            {favNews.length === 0 ? (
              <EmptyState
                title="Belum ada berita tersimpan"
                description="Klik ikon bintang pada kartu berita di modul Berita & Pengumuman."
              />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {favNews.map(n => (
                  <div key={n.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('pengumuman', { selectedId: n.id })}
                      className="text-left min-w-0 flex-1 group cursor-pointer"
                    >
                      <div className="text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                        {n.category} · {formatDateID(n.date)}
                      </div>
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:underline truncate">
                        {n.title}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleNewsBookmark(n.id);
                        showToast('Berita dihapus dari favorit.', 'info');
                      }}
                      className="p-1.5 text-slate-300 hover:text-red-500 cursor-pointer shrink-0"
                      title="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Favorite Books */}
        <section className="space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BookOpen size={17} className="text-emerald-500" />
            Buku Favorit ({favBooks.length})
          </h3>
          <div className={`${cardClass} p-5`}>
            {favBooks.length === 0 ? (
              <EmptyState
                title="Belum ada buku favorit"
                description="Klik ikon bintang pada sampul buku di modul Perpustakaan."
              />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {favBooks.map(b => (
                  <div key={b.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('perpus', { searchQuery: b.title })}
                      className="text-left min-w-0 flex-1 flex items-center gap-3 group cursor-pointer"
                    >
                      <div className={`w-9 h-9 rounded-lg ${b.coverColor} shrink-0`} />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:underline truncate">
                          {b.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {b.author} · Stok {b.stock}/{b.totalStock}
                        </div>
                      </div>
                      <ArrowRight size={14} className="text-slate-300 ml-auto shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleBookBookmark(b.id);
                        showToast('Buku dihapus dari favorit.', 'info');
                      }}
                      className="p-1.5 text-slate-300 hover:text-red-500 cursor-pointer shrink-0"
                      title="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </ModuleWrapper>
  );
}
