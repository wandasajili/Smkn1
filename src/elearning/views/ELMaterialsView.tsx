import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  Layers,
  Paperclip,
  Play,
  Plus,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../components/ToastProvider';
import { useELearning } from '../ELearningContext';
import { ELAttachment, ELMaterial } from '../types';
import {
  COURSE_GRADIENTS,
  getVisibleCourses,
  isTeacherOrAdmin,
  readFileAsAttachment,
  resolveLinkedStudent,
} from '../utils';
import {
  ConfirmModal,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
} from '../../components/UI';

// Feature 88: Materi Pembelajaran
export function ELMaterialsView() {
  const { currentUser, students } = useApp();
  const {
    courses,
    materials,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    markMaterialRead,
    globalSearch,
  } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));
  const userId = currentUser?.id || linked?.id || 'u_siswa';

  const [courseFilter, setCourseFilter] = useState('all');
  const [reading, setReading] = useState<ELMaterial | null>(null);
  const [editing, setEditing] = useState<ELMaterial | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [courseId, setCourseId] = useState(visibleCourses[0]?.id || courses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<ELMaterial['category']>('Teks');
  const [attachment, setAttachment] = useState<ELAttachment | undefined>(undefined);

  const filtered = materials.filter(m => {
    if (!visibleIds.has(m.courseId)) return false;
    if (courseFilter !== 'all' && m.courseId !== courseFilter) return false;
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      return m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
    }
    return true;
  });

  const openCreate = () => {
    setEditing(null);
    setCourseId(visibleCourses[0]?.id || courses[0]?.id || '');
    setTitle('');
    setDescription('');
    setContent('');
    setCategory('Teks');
    setAttachment(undefined);
    setFormOpen(true);
  };

  const openEdit = (m: ELMaterial) => {
    setEditing(m);
    setCourseId(m.courseId);
    setTitle(m.title);
    setDescription(m.description);
    setContent(m.content);
    setCategory(m.category);
    setAttachment(m.attachment);
    setFormOpen(true);
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const att = await readFileAsAttachment(file);
    setAttachment(att);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseId) return;
    if (editing) {
      updateMaterial(editing.id, { courseId, title: title.trim(), description, content, category, attachment });
      showToast('Materi berhasil diperbarui', 'success');
    } else {
      addMaterial({
        courseId,
        title: title.trim(),
        description: description.trim(),
        content: content.trim(),
        category,
        attachment,
        createdBy: currentUser?.name || 'Guru',
      });
      showToast('Materi baru ditambahkan', 'success');
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Materi Pembelajaran</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Baca materi teks, rangkuman, dan lampiran dokumen pembelajaran digital.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={courseFilter}
            onChange={e => setCourseFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value="all">Semua Kelas</option>
            {visibleCourses.map(c => (
              <option key={c.id} value={c.id}>
                {c.subject} ({c.className})
              </option>
            ))}
          </select>
          {canManage && (
            <button type="button" onClick={openCreate} className={btnPrimaryClass}>
              <Plus size={16} />
              Tambah Materi
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada materi"
          description="Materi pembelajaran belum tersedia untuk filter yang dipilih."
          icon={<FileText size={22} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(m => {
            const course = courses.find(c => c.id === m.courseId);
            const isRead = m.readByUserIds.includes(userId);
            return (
              <div
                key={m.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                      {course?.subject || 'Mapel'} · {m.category}
                    </span>
                    {isRead && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={13} />
                        Sudah dibaca
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{m.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{m.description}</p>
                  {m.attachment && (
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 mt-2.5">
                      <Paperclip size={13} />
                      {m.attachment.name} ({m.attachment.size})
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-400">{m.createdBy} · {m.createdAt}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setReading(m);
                        markMaterialRead(m.id, userId);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Baca
                    </button>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(m.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reader Modal */}
      <Modal
        open={Boolean(reading)}
        onClose={() => setReading(null)}
        title={reading?.title || 'Materi'}
        subtitle={reading ? `${reading.category} · Oleh ${reading.createdBy} (${reading.createdAt})` : ''}
        maxWidth="max-w-2xl"
      >
        {reading && (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">{reading.description}</p>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {reading.content}
            </div>
            {reading.attachment && (
              <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Paperclip size={15} className="text-indigo-500" />
                  <span>{reading.attachment.name}</span>
                  <span className="text-slate-400 font-normal">({reading.attachment.size})</span>
                </div>
                {reading.attachment.dataUrl && (
                  <a
                    href={reading.attachment.dataUrl}
                    download={reading.attachment.name}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Unduh
                  </a>
                )}
              </div>
            )}
            <div className="flex justify-end">
              <button type="button" onClick={() => setReading(null)} className={btnPrimaryClass}>
                Tutup & Tandai Selesai
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Materi Pembelajaran' : 'Tambah Materi Pembelajaran'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Kelas Digital</label>
              <select value={courseId} onChange={e => setCourseId(e.target.value)} className={inputClass}>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.subject} ({c.className})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as ELMaterial['category'])}
                className={inputClass}
              >
                <option value="Teks">Teks</option>
                <option value="PDF">PDF</option>
                <option value="Presentasi">Presentasi</option>
                <option value="Rangkuman">Rangkuman</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Judul Materi</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Deskripsi Singkat</label>
            <input value={description} onChange={e => setDescription(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Isi Pembelajaran</label>
            <textarea
              required
              rows={5}
              value={content}
              onChange={e => setContent(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Lampiran PDF / Dokumen (Opsional)</label>
            <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer text-xs text-slate-600 dark:text-slate-300">
              <Upload size={15} />
              <span>{attachment ? `${attachment.name} (${attachment.size})` : 'Pilih file PDF / DOC / PPT'}</span>
              <input type="file" onChange={handleFile} className="hidden" />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Materi
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteMaterial(deleteId);
            showToast('Materi dihapus', 'info');
          }
        }}
        title="Hapus Materi?"
        message="Materi yang dihapus tidak dapat dipulihkan."
        danger
      />
    </div>
  );
}

// Feature 89: Video Pembelajaran (tanpa API eksternal — thumbnail gradien lokal)
export function ELVideosView() {
  const { currentUser, students } = useApp();
  const { courses, videos, addVideo, deleteVideo, toggleVideoWatched, globalSearch } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));
  const userId = currentUser?.id || linked?.id || 'u_siswa';

  const [subjectFilter, setSubjectFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [courseId, setCourseId] = useState(visibleCourses[0]?.id || courses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [url, setUrl] = useState('');
  const [duration, setDuration] = useState('10:00');
  const [gradient, setGradient] = useState(COURSE_GRADIENTS[0].value);

  const subjects = Array.from(new Set(visibleCourses.map(c => c.subject)));
  const filtered = videos.filter(v => {
    if (!visibleIds.has(v.courseId)) return false;
    if (subjectFilter !== 'all' && v.subject !== subjectFilter) return false;
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      return v.title.toLowerCase().includes(q) || v.chapterTitle.toLowerCase().includes(q);
    }
    return true;
  });

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const course = courses.find(c => c.id === courseId);
    if (!title.trim() || !course) return;
    addVideo({
      courseId: course.id,
      subject: course.subject,
      chapterTitle: chapterTitle.trim() || 'Bab Pembelajaran',
      title: title.trim(),
      url: url.trim() || 'https://example.com/video',
      duration: duration.trim() || '10:00',
      thumbnailGradient: gradient,
    });
    showToast('Video pembelajaran ditambahkan', 'success');
    setTitle('');
    setChapterTitle('');
    setUrl('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Video Pembelajaran</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Daftar tautan video per mata pelajaran dan bab. Tandai video yang sudah ditonton.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={subjectFilter}
            onChange={e => setSubjectFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="all">Semua Mapel</option>
            {subjects.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {canManage && (
            <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
              <Plus size={16} />
              Tambah Video
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada video pembelajaran"
          description="Tambahkan tautan video pembelajaran untuk bab aktif."
          icon={<Video size={22} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(v => {
            const watched = v.watchedByUserIds.includes(userId);
            return (
              <div
                key={v.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className={`relative h-36 bg-gradient-to-br ${v.thumbnailGradient} p-4 flex flex-col justify-between`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/25 text-white">
                      {v.subject}
                    </span>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-black/35 text-white">
                      {v.duration}
                    </span>
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/25 backdrop-blur-xs flex items-center justify-center text-white shadow-sm">
                      <Play size={22} className="fill-white ml-0.5" />
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-white/90 truncate">{v.chapterTitle}</span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2">{v.title}</h3>
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline mt-2"
                    >
                      <ExternalLink size={12} />
                      Buka Tautan Video
                    </a>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => toggleVideoWatched(v.id, userId)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        watched
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600'
                      }`}
                    >
                      <CheckCircle2 size={14} />
                      {watched ? 'Sudah Ditonton' : 'Tandai Ditonton'}
                    </button>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => {
                          deleteVideo(v.id);
                          showToast('Video dihapus', 'info');
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Video Pembelajaran">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className={labelClass}>Kelas Digital</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)} className={inputClass}>
              {courses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.subject} ({c.className})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Judul Video</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Bab Pembelajaran</label>
              <input value={chapterTitle} onChange={e => setChapterTitle(e.target.value)} placeholder="Bab 1: ..." className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Durasi</label>
              <input value={duration} onChange={e => setDuration(e.target.value)} placeholder="12:30" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Tautan Video</label>
            <input required value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Tema Thumbnail</label>
            <div className="flex gap-2">
              {COURSE_GRADIENTS.map(g => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGradient(g.value)}
                  className={`w-7 h-7 rounded-full bg-gradient-to-br ${g.value} cursor-pointer ${
                    gradient === g.value ? 'ring-2 ring-offset-2 ring-blue-600' : ''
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
              Simpan Video
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// Feature 90: Modul dan Bab Pembelajaran
export function ELModulesView() {
  const { currentUser, students } = useApp();
  const { courses, modules, addModule, addChapter, toggleChapterDone, moveChapter } = useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const linked = resolveLinkedStudent(currentUser, students);
  const visibleCourses = getVisibleCourses(courses, currentUser, linked);
  const visibleIds = new Set(visibleCourses.map(c => c.id));
  const userId = currentUser?.id || linked?.id || 'u_siswa';

  const [modModal, setModModal] = useState(false);
  const [chapModalModuleId, setChapModalModuleId] = useState<string | null>(null);

  const [modCourseId, setModCourseId] = useState(visibleCourses[0]?.id || courses[0]?.id || '');
  const [modTitle, setModTitle] = useState('');
  const [modDesc, setModDesc] = useState('');

  const [chapTitle, setChapTitle] = useState('');
  const [chapSummary, setChapSummary] = useState('');
  const [chapDuration, setChapDuration] = useState(20);

  const scopedModules = modules
    .filter(m => visibleIds.has(m.courseId))
    .sort((a, b) => a.order - b.order);

  const handleAddModule = (e: FormEvent) => {
    e.preventDefault();
    if (!modTitle.trim()) return;
    addModule({
      courseId: modCourseId,
      title: modTitle.trim(),
      description: modDesc.trim(),
      order: scopedModules.length + 1,
    });
    showToast('Modul berhasil ditambahkan', 'success');
    setModTitle('');
    setModDesc('');
    setModModal(false);
  };

  const handleAddChapter = (e: FormEvent) => {
    e.preventDefault();
    if (!chapModalModuleId || !chapTitle.trim()) return;
    addChapter(chapModalModuleId, {
      title: chapTitle.trim(),
      summary: chapSummary.trim(),
      durationMinutes: Number(chapDuration) || 20,
    });
    showToast('Bab ditambahkan ke modul', 'success');
    setChapTitle('');
    setChapSummary('');
    setChapModalModuleId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Modul & Bab Pembelajaran</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Ikuti urutan belajar terstruktur. Selesaikan seluruh bab untuk membuka sertifikat.
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setModModal(true)} className={btnPrimaryClass}>
            <Plus size={16} />
            Tambah Modul
          </button>
        )}
      </div>

      {scopedModules.length === 0 ? (
        <EmptyState
          title="Belum ada modul"
          description="Modul dan bab pembelajaran akan muncul di sini."
          icon={<Layers size={22} />}
        />
      ) : (
        <div className="space-y-5">
          {scopedModules.map(mod => {
            const course = courses.find(c => c.id === mod.courseId);
            const sortedChapters = [...mod.chapters].sort((a, b) => a.order - b.order);
            const doneCount = sortedChapters.filter(c => c.completedByUserIds.includes(userId)).length;
            const pct = sortedChapters.length > 0 ? Math.round((doneCount / sortedChapters.length) * 100) : 0;

            return (
              <div
                key={mod.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                      {course?.subject || 'Mapel'} · Kelas {course?.className || '-'}
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-2">{mod.title}</h2>
                    {mod.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{mod.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-extrabold font-mono text-blue-600 dark:text-blue-400">{pct}%</p>
                      <p className="text-[11px] text-slate-400">{doneCount}/{sortedChapters.length} bab</p>
                    </div>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => setChapModalModuleId(mod.id)}
                        className="px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 text-xs font-semibold cursor-pointer"
                      >
                        + Bab
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="space-y-2">
                  {sortedChapters.map((ch, idx) => {
                    const done = ch.completedByUserIds.includes(userId);
                    return (
                      <div
                        key={ch.id}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                          done
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/50'
                            : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleChapterDone(mod.id, ch.id, userId)}
                          className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                        >
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
                              done
                                ? 'bg-emerald-500 text-white'
                                : 'bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {done ? '✓' : idx + 1}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{ch.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ch.summary}</p>
                          </div>
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[11px] font-mono text-slate-400 mr-1">{ch.durationMinutes} mnt</span>
                          {canManage && (
                            <>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveChapter(mod.id, ch.id, 'up')}
                                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 disabled:opacity-30 cursor-pointer"
                                title="Naikkan urutan"
                              >
                                <ArrowUp size={14} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === sortedChapters.length - 1}
                                onClick={() => moveChapter(mod.id, ch.id, 'down')}
                                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 disabled:opacity-30 cursor-pointer"
                                title="Turunkan urutan"
                              >
                                <ArrowDown size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modModal} onClose={() => setModModal(false)} title="Tambah Modul Pembelajaran">
        <form onSubmit={handleAddModule} className="space-y-4">
          <div>
            <label className={labelClass}>Kelas Digital</label>
            <select value={modCourseId} onChange={e => setModCourseId(e.target.value)} className={inputClass}>
              {courses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.subject} ({c.className})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Judul Modul</label>
            <input required value={modTitle} onChange={e => setModTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Deskripsi</label>
            <textarea rows={3} value={modDesc} onChange={e => setModDesc(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModModal(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Modul
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(chapModalModuleId)} onClose={() => setChapModalModuleId(null)} title="Tambah Bab Baru">
        <form onSubmit={handleAddChapter} className="space-y-4">
          <div>
            <label className={labelClass}>Judul Bab</label>
            <input required value={chapTitle} onChange={e => setChapTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Ringkasan Materi Bab</label>
            <textarea rows={3} value={chapSummary} onChange={e => setChapSummary(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Estimasi Durasi (menit)</label>
            <input
              type="number"
              min={5}
              value={chapDuration}
              onChange={e => setChapDuration(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setChapModalModuleId(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Tambahkan Bab
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
