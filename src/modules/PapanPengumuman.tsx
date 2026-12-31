import { FormEvent, useState } from 'react';
import { Pin, Plus, Trash2, Clock, Megaphone, AlertCircle } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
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
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { formatDateID, todayISO } from '../utils/helpers';
import { AnnouncementBoardItem } from '../types';

function getDeadlineCountdown(deadline?: string): string | null {
  if (!deadline) return null;
  const target = new Date(`${deadline}T00:00:00`).getTime();
  const now = new Date(`${todayISO()}T00:00:00`).getTime();
  const days = Math.round((target - now) / 86400000);
  if (days < 0) return `Lewat ${Math.abs(days)} hari`;
  if (days === 0) return 'Batas waktu hari ini';
  return `${days} hari tersisa`;
}

export default function PapanPengumuman() {
  const {
    currentUser,
    announcementBoard,
    addAnnouncementBoard,
    updateAnnouncementBoard,
    deleteAnnouncementBoard,
  } = useApp();
  const { showToast } = useToast();

  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<AnnouncementBoardItem | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<AnnouncementBoardItem['category']>('Penting');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [isPriority, setIsPriority] = useState(true);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Judul dan isi pengumuman wajib diisi.', 'error');
      return;
    }
    addAnnouncementBoard({
      title: title.trim(),
      content: content.trim(),
      category,
      publishedAt: todayISO(),
      deadlineDate: deadlineDate || undefined,
      isPriority,
      author: currentUser?.name || 'Admin Sekolah',
    });
    setTitle('');
    setContent('');
    setDeadlineDate('');
    setIsPriority(true);
    setModalOpen(false);
    showToast(
      isPriority
        ? 'Pengumuman prioritas dipublikasikan & tampil di dashboard.'
        : 'Pengumuman berhasil dipublikasikan.',
      'success'
    );
  };

  const priorityItems = announcementBoard.filter(a => a.isPriority);
  const regularItems = announcementBoard.filter(a => !a.isPriority);

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Papan Pengumuman Digital
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pengumuman penting disematkan di paling atas dengan hitung mundur batas waktu dan terhubung otomatis ke dashboard siswa serta orang tua.
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setModalOpen(true)} className={`${btnPrimaryClass} self-start sm:self-auto`}>
            <Plus size={15} /> Buat Pengumuman
          </button>
        )}
      </div>

      {/* Priority Banners pinned on top */}
      {priorityItems.length > 0 && (
        <div className="space-y-4">
          {priorityItems.map(item => {
            const countdown = getDeadlineCountdown(item.deadlineDate);
            return (
              <div
                key={item.id}
                className="relative rounded-2xl overflow-hidden bg-accent-gradient text-white p-6 shadow-md"
              >
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 mb-2 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white/20 border border-white/30">
                        <Pin size={12} /> PRIORITAS
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-black/15">
                        {item.category}
                      </span>
                      <span className="text-white/85">
                        Dipublikasikan {formatDateID(item.publishedAt)} · {item.author}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold tracking-tight">{item.title}</h2>
                    <p className="text-sm text-white/90 mt-2 leading-relaxed">{item.content}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-2.5 shrink-0">
                    {countdown && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-xs font-mono font-semibold tabular-nums">
                        <Clock size={14} /> {countdown}
                      </div>
                    )}
                    {canManage && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateAnnouncementBoard(item.id, { isPriority: false })}
                          className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold cursor-pointer"
                        >
                          Lepas Pin
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(item)}
                          className="p-1.5 rounded-lg bg-white/15 hover:bg-red-500/80 cursor-pointer"
                          aria-label="Hapus pengumuman"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Regular Announcements */}
      <div>
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
          <Megaphone size={16} className="text-primary-500" />
          Pengumuman Lainnya ({regularItems.length})
        </div>
        {regularItems.length === 0 && priorityItems.length === 0 ? (
          <EmptyState
            title="Papan pengumuman masih kosong"
            description="Belum ada pengumuman yang dipublikasikan."
          />
        ) : regularItems.length === 0 ? (
          <div className={`${cardClass} p-6 text-center text-xs text-slate-500 dark:text-slate-400`}>
            Semua pengumuman saat ini ditandai sebagai prioritas di bagian atas.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {regularItems.map(item => {
              const countdown = getDeadlineCountdown(item.deadlineDate);
              return (
                <div key={item.id} className={`${cardClass} interactive-card p-5 flex flex-col justify-between`}>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-slate-400">{formatDateID(item.publishedAt)}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{item.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {item.content}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                      <span>Oleh {item.author}</span>
                      {countdown && (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold font-mono">
                          <AlertCircle size={12} /> {countdown}
                        </span>
                      )}
                    </div>
                    {canManage && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateAnnouncementBoard(item.id, { isPriority: true })}
                          className="px-2 py-1 rounded-md text-[11px] font-semibold text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-500/15 cursor-pointer"
                        >
                          Jadikan Prioritas
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(item)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                          aria-label="Hapus pengumuman"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Pengumuman Baru">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Judul Pengumuman *</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>Isi Pengumuman *</label>
            <textarea rows={4} value={content} onChange={e => setContent(e.target.value)} className={inputClass} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Kategori</label>
              <select value={category} onChange={e => setCategory(e.target.value as AnnouncementBoardItem['category'])} className={inputClass}>
                <option value="Penting">Penting</option>
                <option value="Akademik">Akademik</option>
                <option value="Kegiatan">Kegiatan</option>
                <option value="Umum">Umum</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Batas Waktu (Opsional)</label>
              <input type="date" value={deadlineDate} onChange={e => setDeadlineDate(e.target.value)} className={inputClass} />
            </div>
          </div>
          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={isPriority}
              onChange={e => setIsPriority(e.target.checked)}
              className="rounded border-slate-300 text-primary-500 focus:ring-primary-500"
            />
            Tandai sebagai pengumuman prioritas (tampil paling atas & terhubung ke dashboard siswa/orang tua)
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Publikasikan
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteAnnouncementBoard(deleting.id);
            showToast('Pengumuman berhasil dihapus.', 'info');
          }
        }}
        title="Hapus Pengumuman"
        message={`Hapus pengumuman "${deleting?.title}" dari papan pengumuman?`}
        confirmLabel="Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
