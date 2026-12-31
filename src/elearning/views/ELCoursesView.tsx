import { FormEvent, useState } from 'react';
import { BookOpen, Plus, Trash2, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../components/ToastProvider';
import { useELearning } from '../ELearningContext';
import {
  COURSE_GRADIENTS,
  getVisibleCourses,
  isTeacherOrAdmin,
  resolveLinkedStudent,
} from '../utils';
import {
  Avatar,
  ConfirmModal,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  inputClass,
  labelClass,
} from '../../components/UI';

// Feature 87: Manajemen Mata Pelajaran Digital
export function ELCoursesView() {
  const { currentUser, students, activeAcademicYear, schoolClasses } = useApp();
  const { courses, materials, videos, modules, addCourse, deleteCourse, setActivePage, globalSearch } =
    useELearning();
  const { showToast } = useToast();

  const canManage = isTeacherOrAdmin(currentUser?.role);
  const linkedStudent = resolveLinkedStudent(currentUser, students);
  const visible = getVisibleCourses(courses, currentUser, linkedStudent);

  const [gradeFilter, setGradeFilter] = useState<'all' | '7' | '8' | '9'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState<7 | 8 | 9>(7);
  const [className, setClassName] = useState('7A');
  const [teacherName, setTeacherName] = useState(currentUser?.name || '');
  const [description, setDescription] = useState('');
  const [semester, setSemester] = useState<'Ganjil' | 'Genap'>(activeAcademicYear.semester);
  const [academicYear, setAcademicYear] = useState(activeAcademicYear.year);
  const [gradient, setGradient] = useState(COURSE_GRADIENTS[0].value);

  const filtered = visible.filter(c => {
    if (gradeFilter !== 'all' && String(c.gradeLevel) !== gradeFilter) return false;
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      return (
        c.subject.toLowerCase().includes(q) ||
        c.teacherName.toLowerCase().includes(q) ||
        c.className.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !teacherName.trim()) return;
    addCourse({
      subject: subject.trim(),
      gradeLevel,
      className: className.trim() || String(gradeLevel),
      teacherName: teacherName.trim(),
      description: description.trim() || 'Kelas digital pembelajaran terpadu SMP Negeri 1.',
      semester,
      academicYear,
      gradient,
    });
    showToast('Kelas digital berhasil dibuat', 'success');
    setSubject('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Kelas Digital</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {canManage
              ? 'Kelola mata pelajaran digital per tingkat kelas (7, 8, dan 9).'
              : `Daftar mata pelajaran digital yang sesuai dengan kelas ${linkedStudent?.class || '7A'}.`}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(['all', '7', '8', '9'] as const).map(g => (
            <button
              key={g}
              type="button"
              onClick={() => setGradeFilter(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                gradeFilter === g
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              {g === 'all' ? 'Semua' : `Kelas ${g}`}
            </button>
          ))}
          {canManage && (
            <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryClass}>
              <Plus size={16} />
              Buat Kelas Digital
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada kelas digital"
          description="Tidak ada mata pelajaran digital yang sesuai dengan filter saat ini."
          icon={<BookOpen size={22} />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(course => {
            const matCount = materials.filter(m => m.courseId === course.id).length;
            const vidCount = videos.filter(v => v.courseId === course.id).length;
            const modCount = modules.filter(m => m.courseId === course.id).length;
            return (
              <div
                key={course.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className={`h-28 bg-gradient-to-br ${course.gradient} p-5 flex flex-col justify-between text-white`}>
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur-xs">
                      Kelas {course.className}
                    </span>
                    <span className="text-[11px] font-medium opacity-90">
                      {course.semester} {course.academicYear}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold leading-tight">{course.subject}</h3>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {course.description}
                    </p>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={course.teacherName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                          {course.teacherName}
                        </p>
                        <p className="text-[11px] text-slate-400">Guru Pengampu</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span>{matCount} Materi</span>
                      <span>{vidCount} Video</span>
                      <span>{modCount} Modul</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActivePage('materi')}
                        className="flex-1 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Masuk Kelas
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePage('forum')}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                        title="Forum Diskusi"
                      >
                        <Users size={15} />
                      </button>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => setDeleteId(course.id)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          title="Hapus Kelas"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Kelas Digital Baru">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Nama Mata Pelajaran</label>
            <input
              required
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Contoh: Informatika"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Tingkat Kelas</label>
              <select
                value={gradeLevel}
                onChange={e => {
                  const g = Number(e.target.value) as 7 | 8 | 9;
                  setGradeLevel(g);
                  setClassName(`${g}A`);
                }}
                className={inputClass}
              >
                <option value={7}>Kelas 7</option>
                <option value={8}>Kelas 8</option>
                <option value={9}>Kelas 9</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Rombel</label>
              <select value={className} onChange={e => setClassName(e.target.value)} className={inputClass}>
                {(schoolClasses || []).map(cl => (
                  <option key={cl.id} value={cl.name}>
                    {cl.name}
                  </option>
                ))}
                <option value={String(gradeLevel)}>Semua Kelas {gradeLevel}</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Guru Pengampu</label>
            <input
              required
              value={teacherName}
              onChange={e => setTeacherName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Semester</label>
              <select
                value={semester}
                onChange={e => setSemester(e.target.value as 'Ganjil' | 'Genap')}
                className={inputClass}
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Tahun Ajaran</label>
              <input value={academicYear} onChange={e => setAcademicYear(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Warna Sampul</label>
            <div className="flex items-center gap-2">
              {COURSE_GRADIENTS.map(g => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGradient(g.value)}
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${g.value} cursor-pointer ${
                    gradient === g.value ? 'ring-2 ring-offset-2 ring-blue-600' : ''
                  }`}
                  title={g.label}
                />
              ))}
            </div>
          </div>
          <div>
            <label className={labelClass}>Deskripsi Singkat</label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className={inputClass}
              placeholder="Cakupan materi semester ini..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Simpan Kelas
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteCourse(deleteId);
            showToast('Kelas digital dihapus', 'info');
          }
        }}
        title="Hapus Kelas Digital?"
        message="Kelas digital yang dihapus tidak akan tampil lagi pada daftar E-Learning."
        danger
      />
    </div>
  );
}
