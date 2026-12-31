import { UserAccount, Student } from '../types';
import { ELAttachment, ELCourse } from './types';

export function resolveLinkedStudent(currentUser: UserAccount | null, students: Student[]): Student | null {
  if (!currentUser) return null;
  if (currentUser.linkedStudentId) {
    const found = students.find(s => s.id === currentUser.linkedStudentId);
    if (found) return found;
  }
  const byName = students.find(s => s.name.toLowerCase() === currentUser.name.toLowerCase());
  if (byName) return byName;
  if (currentUser.role === 'siswa' || currentUser.role === 'ortu') {
    return students.find(s => s.class === '7A') || students[0] || null;
  }
  return null;
}

export function getVisibleCourses(
  courses: ELCourse[],
  currentUser: UserAccount | null,
  linkedStudent: Student | null
): ELCourse[] {
  if (!currentUser) return [];
  if (currentUser.role === 'siswa' || currentUser.role === 'ortu') {
    const cls = linkedStudent?.class || '7A';
    const grade = Number(cls.charAt(0));
    return courses.filter(c => c.className === cls || c.className === String(grade));
  }
  return courses;
}

export function isTeacherOrAdmin(role?: UserAccount['role']): boolean {
  return role === 'admin' || role === 'guru';
}

export function readFileAsAttachment(file: File): Promise<ELAttachment> {
  const sizeKB = Math.max(1, Math.round(file.size / 1024));
  const size = sizeKB >= 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
  if (file.size > 500 * 1024) {
    return Promise.resolve({ name: file.name, size });
  }
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        name: file.name,
        size,
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
      });
    };
    reader.onerror = () => resolve({ name: file.name, size });
    reader.readAsDataURL(file);
  });
}

export function formatShortDate(iso: string): { day: string; month: string } {
  const d = new Date(iso.includes('T') ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { day: '-', month: '-' };
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: months[d.getMonth()],
  };
}

export function formatRelativeTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} hr lalu`;
}

export const COURSE_GRADIENTS = [
  { label: 'Royal Blue', value: 'from-blue-600 to-indigo-600' },
  { label: 'Emerald Teal', value: 'from-emerald-500 to-teal-600' },
  { label: 'Amber Orange', value: 'from-amber-500 to-orange-600' },
  { label: 'Violet Purple', value: 'from-violet-600 to-purple-600' },
  { label: 'Rose Pink', value: 'from-rose-500 to-pink-600' },
  { label: 'Cyan Sky', value: 'from-cyan-500 to-blue-600' },
];
