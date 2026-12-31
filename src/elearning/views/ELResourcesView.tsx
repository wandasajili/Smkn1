import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Paperclip,
  Plus,
  Printer,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../components/ToastProvider';
import { useELearning } from '../ELearningContext';
import { ELAttachment, ELCertificate, ELEbook } from '../types';
import {
  COURSE_GRADIENTS,
  formatRelativeTime,
  getVisibleCourses,
  isTeacherOrAdmin,
  readFileAsAttachment,
  resolveLinkedStudent,
} from '../utils';
import {
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
} from '../../components/UI';

// Feature 99: E-Book dan Modul Digital
export function ELEbookView() {
  const { currentUser } = useApp();
  const { ebooks, addEbook, deleteEbook, globalSearch } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const [reading, setReading] = useState<ELEbook | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [subject, setSubject] = useState('Matematika');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState(2026);
  const [description, setDescription] = useState('');
  const [contentPreview, setContentPreview] = useState('');
  const [externalLink, setExternalLink] = useState('');
  const [attachment, setAttachment] = useState<ELAttachment | undefined>(undefined);
  const [coverGradient, setCoverGradient] = useState(COURSE_GRADIENTS[0].value);

  const filtered = ebooks.filter(b => {
    if (!globalSearch.trim()) return true;
    const q = globalSearch.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.subject.toLowerCase().includes(q)
    );
  });

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachment(await readFileAsAttachment(file));
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) return;
    addEbook({
      subject: subject.trim(),
      title: title.trim(),
      author: author.trim(),
      year: Number(year) || 2026,
      description: description.trim(),
      coverGradient,
      contentPreview: contentPreview.trim() || description.trim() || 'Isi pratinjau e-book pembelajaran.',
      externalLink: externalLink.trim() || undefined,
      attachment,
    });
    showToast('E-Book ditambahkan ke katalog', 'success');
    setTitle('');
    setAuthor('');
    setDescription('');
    setContentPreview('');
    setExternalLink('');
    setAttachment(undefined);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">E-Book & Modul Digital</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Katalog buku digital dan modul bacaan penunjang pembelajaran SMP Negeri 1.
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
            <Plus size={16} />
            Tambah E-Book
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Katalog e-book kosong"
          description="Belum ada e-book yang sesuai dengan pencarian."
          icon={<BookOpen size={22} />}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(book => (
            <div
              key={book.id}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <div className={`h-32 bg-gradient-to-br ${book.coverGradient} p-5 flex flex-col justify-between text-white`}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/25">
                    {book.subject}
                  </span>
                  <span className="text-[11px] font-mono font-bold">{book.year}</span>
                </div>
                <BookOpen size={28} className="opacity-85" />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-2">{book.title}</h3>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-1">{book.author}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">{book.description}</p>
                  {book.attachment && (
                    <p className="inline-flex items-center gap-1 text-[11px] text-indigo-600 mt-2">
                      <Paperclip size={12} />
                      {book.attachment.name}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setReading(book)}
                    className="flex-1 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Baca E-Book
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteEbook(book.id);
                        showToast('E-Book dihapus', 'info');
                      }}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reader */}
      <Modal
        open={Boolean(reading)}
        onClose={() => setReading(null)}
        title={reading?.title || 'E-Book'}
        subtitle={reading ? `${reading.author} · ${reading.year} · ${reading.subject}` : ''}
        maxWidth="max-w-2xl"
      >
        {reading && (
          <div className="space-y-4">
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {reading.contentPreview}
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {reading.externalLink ? (
                <a
                  href={reading.externalLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                >
                  <ExternalLink size={13} />
                  Buka Sumber Eksternal
                </a>
              ) : (
                <span />
              )}
              <button type="button" onClick={() => setReading(null)} className={btnPrimaryClass}>
                Selesai Membaca
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add E-book */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah E-Book Baru">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Mata Pelajaran</label>
              <input required value={subject} onChange={e => setSubject(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Tahun Terbit</label>
              <input type="number" value={year} onChange={e => setYear(Number(e.target.value))} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Judul Buku</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Penulis</label>
            <input required value={author} onChange={e => setAuthor(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Deskripsi</label>
            <input value={description} onChange={e => setDescription(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Isi Pratinjau Bacaan</label>
            <textarea rows={4} value={contentPreview} onChange={e => setContentPreview(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Tautan Eksternal (Opsional)</label>
            <input value={externalLink} onChange={e => setExternalLink(e.target.value)} placeholder="https://..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Lampiran PDF (Opsional)</label>
            <label className="flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer text-xs text-slate-600 dark:text-slate-300">
              <Upload size={14} />
              <span>{attachment ? attachment.name : 'Pilih file PDF'}</span>
              <input type="file" onChange={handleFile} className="hidden" />
            </label>
          </div>
          <div>
            <label className={labelClass}>Warna Sampul</label>
            <div className="flex gap-2">
              {COURSE_GRADIENTS.map(g => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setCoverGradient(g.value)}
                  className={`w-7 h-7 rounded-full bg-gradient-to-br ${g.value} cursor-pointer ${
                    coverGradient === g.value ? 'ring-2 ring-offset-2 ring-blue-600' : ''
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan E-Book
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// Feature 100: Progress Belajar Siswa
export function ELProgressView() {
  const { currentUser, students } = useApp();
  const {
    courses,
    materials,
    videos,
    modules,
    assignments,
    submissions,
    examAttempts,
    elActivities,
  } = useELearning();

  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));
  const lookupIds = new Set([linked?.id || '', currentUser?.id || ''].filter(Boolean));
  const isDone = (ids: string[]) => ids.some(id => lookupIds.has(id));

  const mats = materials.filter(m => visibleIds.has(m.courseId));
  const matsDone = mats.filter(m => isDone(m.readByUserIds)).length;
  const matPct = mats.length ? Math.round((matsDone / mats.length) * 100) : 0;

  const tasks = assignments.filter(a => visibleIds.has(a.courseId));
  const mySubs = submissions.filter(s => lookupIds.has(s.studentId));
  const taskPct = tasks.length ? Math.round((mySubs.length / tasks.length) * 100) : 0;

  const vids = videos.filter(v => visibleIds.has(v.courseId));
  const vidsDone = vids.filter(v => isDone(v.watchedByUserIds)).length;

  const myAttempts = examAttempts.filter(a => lookupIds.has(a.studentId));
  const scores = [
    ...mySubs.filter(s => typeof s.score === 'number').map(s => s.score as number),
    ...myAttempts.map(a => a.score),
  ];
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const courseBreakdown = visibleCourses.map(c => {
    const cM = materials.filter(m => m.courseId === c.id);
    const cV = videos.filter(v => v.courseId === c.id);
    const cCh = modules.filter(m => m.courseId === c.id).flatMap(m => m.chapters);
    const tot = cM.length + cV.length + cCh.length;
    const dn =
      cM.filter(m => isDone(m.readByUserIds)).length +
      cV.filter(v => isDone(v.watchedByUserIds)).length +
      cCh.filter(ch => isDone(ch.completedByUserIds)).length;
    return { course: c, pct: tot ? Math.round((dn / tot) * 100) : 0, dn, tot };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Progress Belajar Siswa</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Analisis penyelesaian materi, tugas, ujian, dan grafik capaian per mata pelajaran.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Materi Dibaca</p>
          <p className="text-2xl font-extrabold font-mono text-blue-600 mt-1">{matPct}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{matsDone}/{mats.length} materi · {vidsDone} video</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Tugas Terkumpul</p>
          <p className="text-2xl font-extrabold font-mono text-emerald-600 mt-1">{taskPct}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{mySubs.length}/{tasks.length} tugas</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Ujian Diikuti</p>
          <p className="text-2xl font-extrabold font-mono text-violet-600 mt-1">{myAttempts.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Evaluasi tersimpan</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <p className="text-xs text-slate-500">Rerata Nilai</p>
          <p className="text-2xl font-extrabold font-mono text-amber-500 mt-1">{avgScore || '-'}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Gabungan tugas & ujian</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-600" />
            Grafik Progress per Mata Pelajaran
          </h2>
          <div className="space-y-4">
            {courseBreakdown.map(item => (
              <div key={item.course.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{item.course.subject}</span>
                  <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                    {item.pct}% ({item.dn}/{item.tot})
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.course.gradient} transition-all duration-500`}
                    style={{ width: `${Math.max(4, item.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Riwayat Aktivitas Belajar</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {elActivities.slice(0, 8).map(act => (
              <div key={act.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs">
                <p className="font-medium text-slate-800 dark:text-slate-200">{act.description}</p>
                <p className="text-[11px] text-slate-400 mt-1">{formatRelativeTime(act.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Feature 101: Sertifikat Penyelesaian Pembelajaran (Otomatis & Cetak A4 Navy/Emas)
export function ELCertificateView() {
  const { currentUser, students } = useApp();
  const { courses, modules, elCertificates, generateELCertificate } = useELearning();
  const { showToast } = useToast();

  const [previewCert, setPreviewCert] = useState<ELCertificate | null>(null);
  const linked = resolveLinkedStudent(currentUser, students);
  const studentId = linked?.id || currentUser?.id || 's1';
  const studentName = linked?.name || currentUser?.name || 'Siswa';
  const lookupIds = new Set([studentId, currentUser?.id || ''].filter(Boolean));

  const eligibleModules = modules.filter(mod => {
    if (mod.chapters.length === 0) return false;
    const allDone = mod.chapters.every(ch => ch.completedByUserIds.some(id => lookupIds.has(id)));
    const alreadyIssued = elCertificates.some(c => lookupIds.has(c.studentId) && c.moduleTitle === mod.title);
    return allDone && !alreadyIssued;
  });

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Sertifikat Pembelajaran</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Sertifikat diterbitkan otomatis setelah seluruh bab modul selesai dan tersimpan juga di arsip Sertifikat Sekolah.
        </p>
      </div>

      {eligibleModules.length > 0 && (
        <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-2xl p-5 space-y-3">
          <p className="text-sm font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 size={18} />
            Modul Selesai! Klaim Sertifikatmu Sekarang
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {eligibleModules.map(mod => {
              const course = courses.find(c => c.id === mod.courseId);
              return (
                <div key={mod.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{mod.title}</p>
                    <p className="text-[11px] text-slate-500">{course?.subject || 'Mapel'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      generateELCertificate(studentId, studentName, course?.subject || 'Umum', mod.title);
                      showToast('Sertifikat berhasil diterbitkan!', 'success');
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Terbitkan
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {elCertificates.length === 0 ? (
        <EmptyState
          title="Belum ada sertifikat"
          description="Selesaikan seluruh bab pada salah satu modul untuk membuka sertifikat."
          icon={<Award size={22} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {elCertificates.map(cert => (
            <div
              key={cert.id}
              className="bg-white dark:bg-slate-900 border-2 border-amber-200/80 dark:border-amber-900/60 rounded-2xl overflow-hidden shadow-xs"
            >
              <div className="bg-gradient-to-r from-[#0f1f4a] via-[#1a3478] to-[#0f1f4a] text-white p-5 relative">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-amber-300 font-bold">
                      Sertifikat Penyelesaian
                    </p>
                    <h3 className="text-lg font-extrabold mt-1">{cert.studentName}</h3>
                  </div>
                  <Award size={28} className="text-amber-300" />
                </div>
                <p className="text-xs text-blue-100 mt-2">{cert.moduleTitle} · {cert.subject}</p>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="text-[11px] text-slate-500">
                  <p className="font-mono font-semibold text-slate-700 dark:text-slate-300">{cert.certNumber}</p>
                  <p>Terbit: {cert.completedAt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCert(cert)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0f1f4a] hover:bg-[#1a3478] text-amber-300 text-xs font-bold cursor-pointer"
                >
                  <Printer size={14} />
                  Cetak A4
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* A4 Navy/Gold Print Preview Modal */}
      <Modal
        open={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title="Pratinjau Sertifikat A4"
        maxWidth="max-w-3xl"
      >
        {previewCert && (
          <div className="space-y-4">
            <div className="aspect-[1.414/1] w-full rounded-xl border-[6px] border-[#0f1f4a] p-2 bg-white text-slate-900 shadow-inner">
              <div className="w-full h-full border-2 border-amber-500/80 rounded-md p-6 sm:p-10 flex flex-col items-center justify-between text-center bg-gradient-to-b from-amber-50/40 via-white to-blue-50/30">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#0f1f4a]">
                    SMP Negeri 1 · Portal E-Learning
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f1f4a] mt-2">
                    SERTIFIKAT PENGHARGAAN
                  </h2>
                  <p className="text-[11px] font-mono text-amber-700 mt-1">No. {previewCert.certNumber}</p>
                </div>

                <div className="space-y-2 max-w-lg">
                  <p className="text-xs text-slate-500 uppercase tracking-widest">Diberikan Kepada</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#1a3478] border-b-2 border-amber-400 pb-1 inline-block px-6">
                    {previewCert.studentName}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2">
                    Atas keberhasilan menyelesaikan seluruh rangkaian materi, bab, dan evaluasi pada{' '}
                    <strong className="text-[#0f1f4a]">{previewCert.moduleTitle}</strong> ({previewCert.subject}).
                  </p>
                </div>

                <div className="w-full flex items-end justify-between text-xs pt-4">
                  <div className="text-left text-slate-500">
                    <p>Tanggal Terbit</p>
                    <p className="font-bold text-[#0f1f4a] font-mono">{previewCert.completedAt}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500">Kepala SMP Negeri 1</p>
                    <p className="font-bold text-[#0f1f4a] mt-6 border-t border-slate-300 pt-1">
                      Drs. H. Ahmad Suryadi, M.Pd.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => setPreviewCert(null)} className={btnSecondaryClass}>
                Tutup
              </button>
              <button type="button" onClick={handlePrint} className={btnPrimaryClass}>
                <Printer size={15} />
                Cetak Sertifikat A4
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
