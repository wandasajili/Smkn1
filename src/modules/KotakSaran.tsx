import { useState, FormEvent } from 'react';
import { MessageSquarePlus, Send, Trash2, Reply } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { SuggestionItem } from '../types';
import { formatDateID, ROLE_LABELS } from '../utils/helpers';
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

const CATEGORIES: SuggestionItem['category'][] = ['Fasilitas', 'Akademik', 'Layanan', 'Kegiatan', 'Lainnya'];

export default function KotakSaran() {
  const { currentUser, suggestions, addSuggestion, replySuggestion, deleteSuggestion } = useApp();
  const { showToast } = useToast();

  const isAdmin = currentUser?.role === 'admin';
  const [senderName, setSenderName] = useState(currentUser?.name || '');
  const [category, setCategory] = useState<SuggestionItem['category']>('Fasilitas');
  const [message, setMessage] = useState('');

  const [replyTarget, setReplyTarget] = useState<SuggestionItem | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState<SuggestionItem['status']>('Diproses');
  const [deleteTarget, setDeleteTarget] = useState<SuggestionItem | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !message.trim()) {
      showToast('Nama pengirim dan isi saran wajib diisi.', 'error');
      return;
    }
    addSuggestion({
      senderName: senderName.trim(),
      senderRole: currentUser?.role || 'siswa',
      category,
      message: message.trim(),
    });
    showToast('Terima kasih! Saran Anda telah dikirim ke Admin sekolah.');
    setMessage('');
  };

  const handleReplySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    replySuggestion(replyTarget.id, replyStatus, replyText.trim());
    showToast('Balasan saran berhasil disimpan.');
    setReplyTarget(null);
  };

  return (
    <ModuleWrapper
      title="Kotak Saran Sekolah"
      subtitle="Salurkan aspirasi, masukan fasilitas, maupun saran layanan kepada pihak sekolah"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Submit Form */}
        <div className={`${cardClass} lg:col-span-5 p-6`}>
          <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <MessageSquarePlus size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Kirim Saran Baru</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Terbuka untuk siswa dan orang tua</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass}>Nama Pengirim *</label>
              <input
                type="text"
                required
                value={senderName}
                onChange={e => setSenderName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Kategori Saran</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as SuggestionItem['category'])}
                className={inputClass}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Isi Saran *</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Tuliskan saran yang membangun untuk kemajuan SMPN 1..."
                className={`${inputClass} resize-none`}
              />
            </div>
            <button type="submit" className={`${btnPrimaryClass} w-full`}>
              <Send size={15} /> Kirim Saran
            </button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-7 space-y-4">
          {suggestions.length === 0 ? (
            <div className={`${cardClass} p-6`}>
              <EmptyState title="Belum ada saran masuk" description="Saran yang dikirim akan tampil beserta tanggapan sekolah." />
            </div>
          ) : (
            suggestions.map(item => (
              <div key={item.id} className={`${cardClass} p-5 space-y-3`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                      {item.category} · {formatDateID(item.createdAt)} ·{' '}
                      <span
                        className={
                          item.status === 'Selesai'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : item.status === 'Diproses'
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Dari <strong className="text-slate-800 dark:text-slate-100">{item.senderName}</strong> ({ROLE_LABELS[item.senderRole]})
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTarget(item);
                          setReplyText(item.adminReply || '');
                          setReplyStatus(item.status === 'Menunggu' ? 'Diproses' : item.status);
                        }}
                        className="p-1.5 rounded-lg text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/15 cursor-pointer"
                        title="Balas Saran"
                      >
                        <Reply size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{item.message}</p>

                {item.adminReply && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                    <div className="font-semibold text-primary-600 dark:text-primary-400 mb-0.5">Tanggapan Sekolah:</div>
                    {item.adminReply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <Modal open={!!replyTarget} onClose={() => setReplyTarget(null)} title="Tanggapi Kotak Saran">
        <form onSubmit={handleReplySubmit} className="space-y-4">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
            &ldquo;{replyTarget?.message}&rdquo;
          </div>
          <div>
            <label className={labelClass}>Status Tindak Lanjut</label>
            <select
              value={replyStatus}
              onChange={e => setReplyStatus(e.target.value as SuggestionItem['status'])}
              className={inputClass}
            >
              <option value="Menunggu">Menunggu</option>
              <option value="Diproses">Diproses</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Balasan Admin *</label>
            <textarea
              rows={3}
              required
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              className={`${inputClass} resize-none`}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setReplyTarget(null)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan Balasan</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteSuggestion(deleteTarget.id);
            showToast('Saran telah dihapus.', 'info');
          }
        }}
        title="Hapus Saran"
        message="Hapus masukan dari kotak saran ini?"
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
