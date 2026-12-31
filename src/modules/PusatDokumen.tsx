import { useState, FormEvent } from 'react';
import { FolderOpen, Plus, Download, Printer, Eye, Trash2 } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { SchoolDocument } from '../types';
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

const CATEGORIES: Array<'Semua' | SchoolDocument['category']> = [
  'Semua',
  'Tata Tertib',
  'Kalender',
  'Panduan',
  'Formulir',
];

function downloadDocumentFile(doc: SchoolDocument) {
  const body = `${doc.title}\nKategori: ${doc.category} | Versi: ${doc.version} | Diperbarui: ${doc.updatedAt}\n\n${doc.description}\n\n---\n\n${doc.content}\n`;
  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function PusatDokumen() {
  const { currentUser, documents, addDocument, deleteDocument } = useApp();
  const { showToast } = useToast();

  const isAdmin = currentUser?.role === 'admin';
  const [catFilter, setCatFilter] = useState<'Semua' | SchoolDocument['category']>('Semua');
  const [previewDoc, setPreviewDoc] = useState<SchoolDocument | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SchoolDocument | null>(null);

  const [form, setForm] = useState<Omit<SchoolDocument, 'id' | 'updatedAt'>>({
    title: '',
    category: 'Tata Tertib',
    version: '1.0',
    description: '',
    content: '',
  });

  const filtered = documents.filter(d => (catFilter === 'Semua' ? true : d.category === catFilter));

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      showToast('Judul dan isi dokumen wajib diisi.', 'error');
      return;
    }
    addDocument({ ...form, title: form.title.trim(), content: form.content.trim() });
    showToast(`Dokumen "${form.title}" berhasil ditambahkan.`);
    setFormOpen(false);
  };

  return (
    <ModuleWrapper
      title="Pusat Dokumen Sekolah"
      subtitle="Arsip tata tertib, kalender akademik, panduan, dan formulir administrasi yang dapat dicetak atau diunduh"
      action={
        isAdmin && (
          <button
            type="button"
            onClick={() => {
              setForm({ title: '', category: 'Tata Tertib', version: '1.0', description: '', content: '' });
              setFormOpen(true);
            }}
            className={btnPrimaryClass}
          >
            <Plus size={16} /> Tambah Dokumen
          </button>
        )
      }
    >
      <div className={`${cardClass} p-4 flex items-center gap-1 overflow-x-auto`}>
        {CATEGORIES.map(c => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              catFilter === c
                ? 'bg-primary-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState title="Belum ada dokumen" description="Tidak ada dokumen dalam kategori yang dipilih." />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(doc => (
            <div key={doc.id} className={`${cardClass} p-5 flex flex-col`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <FolderOpen size={20} />
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(doc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <div className="text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                {doc.category} · v{doc.version} · {formatDateID(doc.updatedAt)}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5 mb-2">
                {doc.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4 line-clamp-3">
                {doc.description}
              </p>

              <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className={`${btnSecondaryClass} flex-1 py-1.5 text-xs`}
                >
                  <Eye size={13} /> Baca &amp; Cetak
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadDocumentFile(doc);
                    showToast(`Mengunduh ${doc.title}...`, 'info');
                  }}
                  className={`${btnPrimaryClass} py-1.5 px-3 text-xs`}
                  title="Unduh Dokumen"
                >
                  <Download size={13} /> Unduh
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview & Print Modal */}
      <Modal
        open={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || ''}
        subtitle={
          previewDoc ? `${previewDoc.category} · Versi ${previewDoc.version} · Diperbarui ${formatDateID(previewDoc.updatedAt)}` : undefined
        }
        maxWidth="max-w-2xl"
      >
        {previewDoc && (
          <div className="space-y-5">
            <div className="print-area p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              <div className="font-bold text-base text-slate-900 dark:text-slate-100 mb-1">
                {previewDoc.title}
              </div>
              <div className="text-xs text-slate-500 mb-4 pb-3 border-b border-slate-200 dark:border-slate-700">
                SMP Negeri 1 · {previewDoc.category} · Versi {previewDoc.version}
              </div>
              {previewDoc.content}
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setPreviewDoc(null)} className={btnSecondaryClass}>Tutup</button>
              <button type="button" onClick={() => downloadDocumentFile(previewDoc)} className={btnSecondaryClass}>
                <Download size={14} /> Unduh .TXT
              </button>
              <button type="button" onClick={() => window.print()} className={btnPrimaryClass}>
                <Printer size={14} /> Cetak
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Document Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Tambah Dokumen Baru">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className={labelClass}>Judul Dokumen *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Kategori</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value as SchoolDocument['category'] })}
                className={inputClass}
              >
                <option value="Tata Tertib">Tata Tertib</option>
                <option value="Kalender">Kalender</option>
                <option value="Panduan">Panduan</option>
                <option value="Formulir">Formulir</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Versi</label>
              <input
                type="text"
                value={form.version}
                onChange={e => setForm({ ...form, version: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Ringkasan Singkat</label>
            <input
              type="text"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Isi Dokumen *</label>
            <textarea
              rows={6}
              required
              value={form.content}
              onChange={e => setForm({ ...form, content: e.target.value })}
              className={`${inputClass} resize-none`}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>Batal</button>
            <button type="submit" className={btnPrimaryClass}>Simpan Dokumen</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteDocument(deleteTarget.id);
            showToast('Dokumen dihapus.', 'info');
          }
        }}
        title="Hapus Dokumen"
        message={`Hapus dokumen "${deleteTarget?.title}"?`}
        confirmLabel="Ya, Hapus"
        danger
      />
    </ModuleWrapper>
  );
}
