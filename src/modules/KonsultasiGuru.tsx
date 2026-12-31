import { FormEvent, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Check,
  Clock,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { TeacherConsultation } from '../types';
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
import { formatDateID, offsetDaysISO } from '../utils/helpers';

const STATUS_STYLE: Record<TeacherConsultation['status'], string> = {
  Menunggu: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  Disetujui: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Ditolak: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
};

export const KonsultasiGuru = () => {
  const {
    consultations,
    teachers,
    students,
    addConsultation,
    updateConsultationStatus,
    deleteConsultation,
    currentUser,
    language,
  } = useApp();
  const { showToast } = useToast();

  const canRespond = currentUser?.role === 'admin' || currentUser?.role === 'guru';

  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<TeacherConsultation | null>(null);
  const [replyTarget, setReplyTarget] = useState<{
    item: TeacherConsultation;
    status: 'Disetujui' | 'Ditolak';
  } | null>(null);
  const [replyNote, setReplyNote] = useState('');

  const linkedStudent = students.find(s => s.id === currentUser?.linkedStudentId);

  const [form, setForm] = useState({
    studentName: linkedStudent?.name || students[0]?.name || '',
    teacherId: teachers[0]?.id || '',
    date: offsetDaysISO(2),
    time: '09:00',
    purpose: '',
  });

  const visibleList = useMemo(() => {
    if (currentUser?.role === 'ortu') {
      return consultations.filter(c => c.parentUserId === currentUser.id);
    }
    return consultations;
  }, [consultations, currentUser]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.studentName.trim() || !form.purpose.trim() || !form.teacherId) {
      showToast('Lengkapi nama siswa, guru tujuan, dan keperluan konsultasi.', 'error');
      return;
    }
    addConsultation({
      parentUserId: currentUser?.id || 'u_ortu',
      parentName: currentUser?.name || 'Orang Tua',
      studentName: form.studentName.trim(),
      teacherId: form.teacherId,
      date: form.date,
      time: form.time,
      purpose: form.purpose.trim(),
    });
    showToast('Permintaan jadwal konsultasi berhasil dikirim.', 'success');
    setModalOpen(false);
    setForm(f => ({ ...f, purpose: '' }));
  };

  const handleRespondSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!replyTarget) return;
    updateConsultationStatus(
      replyTarget.item.id,
      replyTarget.status,
      replyNote.trim() || undefined
    );
    showToast(
      `Konsultasi ${replyTarget.status === 'Disetujui' ? 'disetujui' : 'ditolak'}.`,
      replyTarget.status === 'Disetujui' ? 'success' : 'info'
    );
    setReplyTarget(null);
    setReplyNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Teacher Consultations' : 'Jadwal Konsultasi Guru'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'en'
              ? 'Book parent-teacher consultation slots and manage approvals with notes.'
              : 'Pengajuan jadwal pertemuan orang tua dengan guru beserta konfirmasi dan catatan tindak lanjut.'}
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
          <Plus size={16} />
          Ajukan Konsultasi
        </button>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Menunggu Konfirmasi</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {visibleList.filter(c => c.status === 'Menunggu').length}
            </p>
          </div>
        </div>
        <div className={`${cardClass} p-4 flex items-center gap-3`}>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CalendarCheck size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Disetujui</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {visibleList.filter(c => c.status === 'Disetujui').length}
            </p>
          </div>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Riwayat</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
            {visibleList.length}
          </p>
        </div>
      </div>

      {visibleList.length === 0 ? (
        <div className={`${cardClass} p-6`}>
          <EmptyState
            title="Belum ada jadwal konsultasi"
            description="Klik Ajukan Konsultasi untuk menjadwalkan pertemuan dengan guru."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {visibleList.map(item => {
            const teacher = teachers.find(t => t.id === item.teacherId);
            return (
              <div key={item.id} className={`${cardClass} p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4`}>
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {item.parentName} — Siswa: {item.studentName}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLE[item.status]}`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Guru: <strong>{teacher?.name || 'Guru'}</strong> •{' '}
                    <span className="font-mono">{formatDateID(item.date)} pukul {item.time}</span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Keperluan: {item.purpose}
                  </p>
                  {item.teacherNote && (
                    <p className="text-xs text-primary-700 dark:text-primary-300 bg-primary-50/70 dark:bg-primary-950/30 px-3 py-1.5 rounded-lg inline-block mt-1">
                      Catatan Guru: {item.teacherNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {canRespond && item.status === 'Menunggu' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTarget({ item, status: 'Disetujui' });
                          setReplyNote('Silakan hadir di ruang guru sesuai jadwal.');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 cursor-pointer"
                      >
                        <Check size={14} /> Setujui
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTarget({ item, status: 'Ditolak' });
                          setReplyNote('');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-300 cursor-pointer"
                      >
                        <X size={14} /> Tolak
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 cursor-pointer"
                    aria-label="Hapus konsultasi"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Request Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Ajukan Jadwal Konsultasi">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Nama Siswa *</label>
            <input
              type="text"
              required
              value={form.studentName}
              onChange={e => setForm(f => ({ ...f, studentName: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Pilih Guru *</label>
            <select
              value={form.teacherId}
              onChange={e => setForm(f => ({ ...f, teacherId: e.target.value }))}
              className={inputClass}
            >
              {teachers.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.subject})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Tanggal *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Waktu *</label>
              <input
                type="time"
                required
                value={form.time}
                onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Keperluan / Topik Konsultasi *</label>
            <textarea
              rows={3}
              required
              value={form.purpose}
              onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))}
              placeholder="Contoh: Membahas perkembangan nilai semester dan kesiapan ujian..."
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Kirim Permintaan
            </button>
          </div>
        </form>
      </Modal>

      {/* Response Modal */}
      <Modal
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title={replyTarget?.status === 'Disetujui' ? 'Setujui Konsultasi' : 'Tolak Konsultasi'}
      >
        <form onSubmit={handleRespondSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Catatan untuk Orang Tua</label>
            <textarea
              rows={3}
              value={replyNote}
              onChange={e => setReplyNote(e.target.value)}
              placeholder="Berikan informasi ruangan atau alasan perubahan jadwal..."
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReplyTarget(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button
              type="submit"
              className={
                replyTarget?.status === 'Ditolak'
                  ? 'px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer'
                  : btnPrimaryClass
              }
            >
              Konfirmasi
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteConsultation(deleting.id);
            showToast('Jadwal konsultasi dihapus.', 'info');
          }
        }}
        title="Hapus Jadwal Konsultasi?"
        message="Permintaan konsultasi ini akan dihapus dari riwayat."
        confirmLabel="Ya, Hapus"
        danger
      />
    </div>
  );
};
