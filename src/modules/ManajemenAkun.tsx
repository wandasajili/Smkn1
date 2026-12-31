import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Link2,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { AccountStatus, Student, UserAccount, UserRole } from '../types';
import { ROLE_LABELS, formatDateID } from '../utils/helpers';
import {
  Avatar,
  EmptyState,
  Modal,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from '../components/UI';

const PAGE_SIZE = 8;

const STATUS_STYLE: Record<AccountStatus, string> = {
  Aktif: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900',
  Nonaktif: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900',
  'Menunggu Aktivasi': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900',
};

function getEffectiveStatus(u: UserAccount): AccountStatus {
  return u.status || (u.isActive ? 'Aktif' : 'Nonaktif');
}

function getLinkedStudentIds(u: UserAccount): string[] {
  const list = [...(u.linkedStudentIds || [])];
  if (u.linkedStudentId && !list.includes(u.linkedStudentId)) {
    list.unshift(u.linkedStudentId);
  }
  return list;
}

function readPhotoAsDataUrl(file: File): Promise<string | null> {
  if (file.size > 400 * 1024) return Promise.resolve(null);
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

function csvEscape(v: string): string {
  const safe = v.replace(/"/g, '""');
  return /[",\n]/.test(safe) ? `"${safe}"` : safe;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

interface ImportReport {
  success: number;
  failed: number;
  errors: string[];
}

export default function ManajemenAkun() {
  const {
    users,
    students,
    teachers,
    schoolClasses,
    activityLogs,
    currentUser,
    addUserAccount,
    updateUserAccount,
    deleteUserAccount,
    resetUserPassword,
  } = useApp();
  const { showToast } = useToast();

  // Search, filter, sort, pagination (Feature 110)
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'Semua' | UserRole>('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | AccountStatus>('Semua');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserAccount | null>(null);
  const [detailUser, setDetailUser] = useState<UserAccount | null>(null);
  const [resetTarget, setResetTarget] = useState<UserAccount | null>(null);
  const [tempPass, setTempPass] = useState('');
  const [linkTarget, setLinkTarget] = useState<UserAccount | null>(null);
  const [nisSearch, setNisSearch] = useState('');
  const [previewStudent, setPreviewStudent] = useState<Student | null>(null);
  const [nisError, setNisError] = useState('');

  // Import/Export (Feature 115)
  const [importOpen, setImportOpen] = useState(false);
  const [exportRole, setExportRole] = useState<'Semua' | UserRole>('Semua');
  const [importReport, setImportReport] = useState<ImportReport | null>(null);

  // Form state (Features 107–108)
  const [form, setForm] = useState({
    role: 'guru' as UserRole,
    name: '',
    username: '',
    password: '',
    email: '',
    phone: '',
    address: '',
    photoUrl: '',
    status: 'Aktif' as AccountStatus,
    // Guru
    nip: '',
    subject: '',
    linkedTeacherId: '',
    // Siswa
    nis: '',
    nisn: '',
    gender: 'L' as 'L' | 'P',
    className: '',
    homeroomTeacher: '',
    linkedStudentId: '',
    // Orang Tua
    childName: '',
    childNis: '',
    familyRelation: 'Ayah' as 'Ayah' | 'Ibu' | 'Wali',
    linkedStudentIds: [] as string[],
  });

  // Dashboard metrics (Feature 106)
  const stats = useMemo(() => {
    const admin = users.filter(u => u.role === 'admin').length;
    const guru = users.filter(u => u.role === 'guru').length;
    const siswa = users.filter(u => u.role === 'siswa').length;
    const ortu = users.filter(u => u.role === 'ortu').length;
    const aktif = users.filter(u => getEffectiveStatus(u) === 'Aktif').length;
    const nonaktif = users.filter(u => getEffectiveStatus(u) === 'Nonaktif').length;
    const menunggu = users.filter(u => getEffectiveStatus(u) === 'Menunggu Aktivasi').length;
    return { total: users.length, admin, guru, siswa, ortu, aktif, nonaktif, menunggu };
  }, [users]);

  const recentAccountActivities = useMemo(() => {
    return (activityLogs || []).filter(a => a.module === 'Manajemen Akun').slice(0, 6);
  }, [activityLogs]);

  // Filtered + Sorted + Paginated (Feature 110)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter(u => (roleFilter === 'Semua' ? true : u.role === roleFilter))
      .filter(u => (statusFilter === 'Semua' ? true : getEffectiveStatus(u) === statusFilter))
      .filter(u => {
        if (!q) return true;
        const linkedSt = u.linkedStudentId ? students.find(s => s.id === u.linkedStudentId) : null;
        const linkedTc = u.linkedTeacherId ? teachers.find(t => t.id === u.linkedTeacherId) : null;
        const nisText = (u.nis || linkedSt?.nis || u.childNis || '').toLowerCase();
        const nipText = (u.nip || linkedTc?.nip || '').toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          nisText.includes(q) ||
          nipText.includes(q)
        );
      })
      .sort((a, b) => {
        const ta = new Date(a.createdAt).getTime() || 0;
        const tb = new Date(b.createdAt).getTime() || 0;
        return sortOrder === 'desc' ? tb - ta : ta - tb;
      });
  }, [users, query, roleFilter, statusFilter, sortOrder, students, teachers]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openAdd = (defaultRole: UserRole = 'guru') => {
    const firstClass = schoolClasses[0];
    setEditing(null);
    setShowPass(false);
    setForm({
      role: defaultRole,
      name: '',
      username: '',
      password: 'admin@123',
      email: '',
      phone: '',
      address: '',
      photoUrl: '',
      status: 'Aktif',
      nip: '',
      subject: '',
      linkedTeacherId: teachers[0]?.id || '',
      nis: '',
      nisn: '',
      gender: 'L',
      className: firstClass?.name || '7A',
      homeroomTeacher: teachers.find(t => t.id === firstClass?.homeroomTeacherId)?.name || '',
      linkedStudentId: students[0]?.id || '',
      childName: '',
      childNis: '',
      familyRelation: 'Ayah',
      linkedStudentIds: [],
    });
    setFormOpen(true);
  };

  const openEdit = (u: UserAccount) => {
    const linkedSt = u.linkedStudentId ? students.find(s => s.id === u.linkedStudentId) : null;
    const linkedTc = u.linkedTeacherId ? teachers.find(t => t.id === u.linkedTeacherId) : null;
    setEditing(u);
    setShowPass(false);
    setForm({
      role: u.role,
      name: u.name,
      username: u.username,
      password: u.password,
      email: u.email,
      phone: u.phone || '',
      address: u.address || '',
      photoUrl: u.photoUrl || '',
      status: getEffectiveStatus(u),
      nip: u.nip || linkedTc?.nip || '',
      subject: u.subject || linkedTc?.subject || '',
      linkedTeacherId: u.linkedTeacherId || teachers[0]?.id || '',
      nis: u.nis || linkedSt?.nis || '',
      nisn: u.nisn || '',
      gender: u.gender || linkedSt?.gender || 'L',
      className: u.className || linkedSt?.class || schoolClasses[0]?.name || '7A',
      homeroomTeacher: u.homeroomTeacher || '',
      linkedStudentId: u.linkedStudentId || '',
      childName: u.childName || linkedSt?.name || '',
      childNis: u.childNis || linkedSt?.nis || '',
      familyRelation: u.familyRelation || 'Ayah',
      linkedStudentIds: getLinkedStudentIds(u),
    });
    setFormOpen(true);
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readPhotoAsDataUrl(file);
    if (!url) {
      showToast('Ukuran foto maksimal 400 KB.', 'warning');
      return;
    }
    setForm(prev => ({ ...prev, photoUrl: url }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password || !form.name.trim()) {
      showToast('Nama lengkap, username, dan password wajib diisi.', 'error');
      return;
    }
    if (form.role === 'guru' && !form.nip.trim()) {
      showToast('NIP atau kode guru wajib diisi.', 'error');
      return;
    }
    if (form.role === 'siswa' && !form.nis.trim()) {
      showToast('NIS siswa wajib diisi.', 'error');
      return;
    }
    if (form.role === 'siswa') {
      const dupNis = users.some(
        u => u.id !== editing?.id && u.role === 'siswa' && u.nis && u.nis.trim() === form.nis.trim()
      );
      if (dupNis) {
        showToast('NIS tersebut sudah terdaftar pada akun siswa lain.', 'error');
        return;
      }
    }

    const parentIds =
      form.role === 'ortu'
        ? form.linkedStudentIds.length > 0
          ? form.linkedStudentIds
          : (() => {
              const found = students.find(s => s.nis === form.childNis.trim());
              return found ? [found.id] : [];
            })()
        : undefined;

    const payload: Omit<UserAccount, 'id' | 'createdAt'> = {
      username: form.username.trim(),
      password: form.password,
      name: form.name.trim(),
      email: form.email.trim() || `${form.username.trim()}@smpn1.sch.id`,
      phone: form.phone.trim() || undefined,
      address: form.address.trim() || undefined,
      photoUrl: form.photoUrl.trim() || undefined,
      role: form.role,
      status: form.status,
      isActive: form.status === 'Aktif',
      // Role-specific fields
      nip: form.role === 'guru' ? form.nip.trim() : undefined,
      subject: form.role === 'guru' ? form.subject.trim() : undefined,
      linkedTeacherId: form.role === 'guru' ? form.linkedTeacherId || undefined : undefined,
      nis: form.role === 'siswa' ? form.nis.trim() : undefined,
      nisn: form.role === 'siswa' ? form.nisn.trim() || undefined : undefined,
      gender: form.role === 'siswa' ? form.gender : undefined,
      className: form.role === 'siswa' ? form.className : undefined,
      homeroomTeacher: form.role === 'siswa' ? form.homeroomTeacher.trim() || undefined : undefined,
      linkedStudentId:
        form.role === 'siswa'
          ? form.linkedStudentId || students.find(s => s.nis === form.nis.trim())?.id || undefined
          : form.role === 'ortu'
          ? parentIds?.[0] || undefined
          : undefined,
      linkedStudentIds: parentIds,
      childName: form.role === 'ortu' ? form.childName.trim() || undefined : undefined,
      childNis: form.role === 'ortu' ? form.childNis.trim() || undefined : undefined,
      familyRelation: form.role === 'ortu' ? form.familyRelation : undefined,
    };

    const res = editing ? updateUserAccount(editing.id, payload) : addUserAccount(payload);
    if (!res.ok) {
      showToast(res.error || 'Gagal menyimpan akun.', 'error');
      return;
    }
    showToast(editing ? 'Perubahan akun berhasil disimpan.' : 'Akun pengguna baru berhasil dibuat.', 'success');
    setFormOpen(false);
  };

  // Quick status change (Feature 113)
  const handleStatusChange = (u: UserAccount, nextStatus: AccountStatus) => {
    if (u.id === currentUser?.id && nextStatus !== 'Aktif') {
      showToast('Tidak dapat menonaktifkan akun yang sedang login.', 'error');
      return;
    }
    updateUserAccount(u.id, { status: nextStatus, isActive: nextStatus === 'Aktif' });
    showToast(`Status akun "${u.username}" diubah menjadi ${nextStatus}.`, 'info');
  };

  // Reset password (Feature 111)
  const openReset = (u: UserAccount) => {
    setResetTarget(u);
    setTempPass('');
  };

  const generateTempPass = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setTempPass(`Smp1#${num}`);
  };

  const submitReset = (e: FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    const res = resetUserPassword(resetTarget.id, tempPass.trim());
    if (!res.ok) {
      showToast(res.error || 'Gagal mereset password.', 'error');
      return;
    }
    showToast(`Password "${resetTarget.username}" direset. Wajib diganti saat login berikutnya.`, 'success');
    setResetTarget(null);
    setTempPass('');
  };

  // Link parent <-> students by NIS (Feature 112)
  const openLinkModal = (u: UserAccount) => {
    setLinkTarget(u);
    setNisSearch('');
    setPreviewStudent(null);
    setNisError('');
  };

  const handleFindByNis = () => {
    setNisError('');
    const q = nisSearch.trim();
    if (!q) {
      setNisError('Masukkan NIS siswa terlebih dahulu.');
      setPreviewStudent(null);
      return;
    }
    const found = students.find(s => s.nis.toLowerCase() === q.toLowerCase());
    if (!found) {
      setNisError(`Siswa dengan NIS "${q}" tidak ditemukan di data siswa.`);
      setPreviewStudent(null);
      return;
    }
    setPreviewStudent(found);
  };

  const handleAddChildLink = () => {
    if (!linkTarget || !previewStudent) return;
    const cur = getLinkedStudentIds(linkTarget);
    if (cur.includes(previewStudent.id)) {
      setNisError('Siswa ini sudah terhubung dengan akun orang tua tersebut.');
      return;
    }
    const next = [...cur, previewStudent.id];
    updateUserAccount(linkTarget.id, {
      linkedStudentIds: next,
      linkedStudentId: next[0],
      childName: linkTarget.childName || previewStudent.name,
      childNis: linkTarget.childNis || previewStudent.nis,
    });
    setLinkTarget({ ...linkTarget, linkedStudentIds: next, linkedStudentId: next[0] });
    setPreviewStudent(null);
    setNisSearch('');
    showToast(`Berhasil menghubungkan ${previewStudent.name} (${previewStudent.nis}).`, 'success');
  };

  const handleRemoveChildLink = (studentId: string) => {
    if (!linkTarget) return;
    const next = getLinkedStudentIds(linkTarget).filter(id => id !== studentId);
    updateUserAccount(linkTarget.id, {
      linkedStudentIds: next,
      linkedStudentId: next[0] || undefined,
    });
    setLinkTarget({ ...linkTarget, linkedStudentIds: next, linkedStudentId: next[0] || undefined });
    showToast('Relasi siswa dilepas.', 'info');
  };

  // Export CSV (Feature 115)
  const handleExportCsv = () => {
    const rows = users.filter(u => (exportRole === 'Semua' ? true : u.role === exportRole));
    const header = ['username', 'name', 'role', 'email', 'phone', 'status', 'nis', 'nip', 'className', 'subject', 'createdAt'];
    const lines = [
      header.join(','),
      ...rows.map(u =>
        [
          u.username,
          u.name,
          u.role,
          u.email,
          u.phone || '',
          getEffectiveStatus(u),
          u.nis || '',
          u.nip || '',
          u.className || '',
          u.subject || '',
          u.createdAt,
        ]
          .map(csvEscape)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `akun_pengguna_${exportRole.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Berhasil export ${rows.length} akun ke CSV.`, 'success');
  };

  // Import CSV (Feature 115)
  const handleImportCsv = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const rawLines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (rawLines.length < 2) {
        setImportReport({ success: 0, failed: 0, errors: ['File CSV kosong atau tidak memiliki baris data.'] });
        return;
      }
      const headers = parseCsvLine(rawLines[0]).map(h => h.toLowerCase());
      const requiredCols = ['username', 'name', 'role'];
      const missing = requiredCols.filter(col => !headers.includes(col));
      if (missing.length > 0) {
        setImportReport({
          success: 0,
          failed: rawLines.length - 1,
          errors: [`Format header tidak valid. Kolom wajib: ${missing.join(', ')}`],
        });
        return;
      }

      const idx = (col: string) => headers.indexOf(col);
      let success = 0;
      let failed = 0;
      const errors: string[] = [];
      const seenUsernames = new Set(users.map(u => u.username.toLowerCase()));
      const seenNis = new Set(users.map(u => (u.nis || '').trim()).filter(Boolean));

      for (let i = 1; i < rawLines.length; i++) {
        const cols = parseCsvLine(rawLines[i]);
        const username = (cols[idx('username')] || '').trim();
        const name = (cols[idx('name')] || '').trim();
        const roleRaw = (cols[idx('role')] || '').trim().toLowerCase() as UserRole;
        const email = idx('email') >= 0 ? cols[idx('email')] || '' : '';
        const phone = idx('phone') >= 0 ? cols[idx('phone')] || '' : '';
        const nis = idx('nis') >= 0 ? (cols[idx('nis')] || '').trim() : '';
        const nip = idx('nip') >= 0 ? (cols[idx('nip')] || '').trim() : '';
        const className = idx('classname') >= 0 ? cols[idx('classname')] || '' : '';
        const subject = idx('subject') >= 0 ? cols[idx('subject')] || '' : '';
        const statusRaw = idx('status') >= 0 ? (cols[idx('status')] || 'Aktif').trim() : 'Aktif';
        const pass = idx('password') >= 0 && cols[idx('password')] ? cols[idx('password')] : 'admin@123';

        if (!username || !name) {
          failed += 1;
          errors.push(`Baris ${i + 1}: username atau nama kosong.`);
          continue;
        }
        if (!['admin', 'guru', 'siswa', 'ortu'].includes(roleRaw)) {
          failed += 1;
          errors.push(`Baris ${i + 1}: role "${roleRaw}" tidak valid.`);
          continue;
        }
        if (seenUsernames.has(username.toLowerCase())) {
          failed += 1;
          errors.push(`Baris ${i + 1}: username "${username}" duplikat.`);
          continue;
        }
        if (nis && seenNis.has(nis)) {
          failed += 1;
          errors.push(`Baris ${i + 1}: NIS "${nis}" duplikat.`);
          continue;
        }

        const validStatus: AccountStatus =
          statusRaw === 'Nonaktif' || statusRaw === 'Menunggu Aktivasi' ? statusRaw : 'Aktif';

        const res = addUserAccount({
          username,
          password: pass,
          name,
          role: roleRaw,
          email: email || `${username}@smpn1.sch.id`,
          phone: phone || undefined,
          status: validStatus,
          isActive: validStatus === 'Aktif',
          nis: nis || undefined,
          nip: nip || undefined,
          className: className || undefined,
          subject: subject || undefined,
        });
        if (res.ok) {
          success += 1;
          seenUsernames.add(username.toLowerCase());
          if (nis) seenNis.add(nis);
        } else {
          failed += 1;
          errors.push(`Baris ${i + 1}: ${res.error || 'Gagal ditambahkan'}`);
        }
      }

      setImportReport({ success, failed, errors });
      showToast(`Import selesai: ${success} berhasil, ${failed} gagal.`, failed > 0 ? 'warning' : 'success');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (currentUser?.role !== 'admin') {
    return (
      <ModuleWrapper
        title="Akses Terbatas"
        subtitle="Fitur Manajemen Akun hanya tersedia untuk Administrator."
      >
        <div className={`${cardClass} p-8 text-center max-w-lg mx-auto`}>
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-3">
            <ShieldCheck size={28} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Khusus Administrator</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Hanya akun dengan role <strong>Admin</strong> yang memiliki izin untuk membuat, mengedit, dan mengelola akun Guru, Siswa, serta Orang Tua.
          </p>
        </div>
      </ModuleWrapper>
    );
  }

  return (
    <ModuleWrapper
      title="Manajemen Akun Pengguna"
      subtitle="Pusat kendali akun Admin, Guru, Siswa, dan Orang Tua beserta relasi data, reset password, dan impor/ekspor CSV."
      action={
        <div className="flex items-center gap-2 flex-wrap">
          <button type="button" onClick={() => { setImportReport(null); setImportOpen(true); }} className={btnSecondaryClass}>
            <FileSpreadsheet size={16} /> Import / Export
          </button>
          <button type="button" onClick={() => openAdd('guru')} className={btnPrimaryClass}>
            <Plus size={16} /> Tambah Akun
          </button>
        </div>
      }
    >
      {/* Shortcut buat akun khusus Admin untuk role Guru, Siswa, Orang Tua */}
      <div className={`${cardClass} p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3`}>
        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-primary-500" />
            Buat Akun Baru (Khusus Admin)
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Pilih jenis akun untuk langsung membuka formulir sesuai role.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => openAdd('guru')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Plus size={14} /> Akun Guru
          </button>
          <button
            type="button"
            onClick={() => openAdd('siswa')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Plus size={14} /> Akun Siswa
          </button>
          <button
            type="button"
            onClick={() => openAdd('ortu')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Plus size={14} /> Akun Orang Tua
          </button>
        </div>
      </div>

      {/* Feature 106: Dashboard Manajemen Akun */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { label: 'Total Akun', val: stats.total, color: 'text-slate-900 dark:text-slate-100', bg: 'bg-slate-100 dark:bg-slate-800' },
          { label: 'Admin', val: stats.admin, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/60' },
          { label: 'Guru', val: stats.guru, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/60' },
          { label: 'Siswa', val: stats.siswa, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/60' },
          { label: 'Orang Tua', val: stats.ortu, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/60' },
          { label: 'Aktif / Nonaktif', val: `${stats.aktif} / ${stats.nonaktif + stats.menunggu}`, color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-950/60' },
        ].map(k => (
          <div key={k.label} className={`${cardClass} p-4`}>
            <div className={`w-8 h-8 rounded-lg ${k.bg} flex items-center justify-center mb-2.5`}>
              <Users size={15} className={k.color} />
            </div>
            <p className={`text-xl font-extrabold font-mono tabular-nums ${k.color}`}>{k.val}</p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Aktivitas Akun Terbaru */}
      {recentAccountActivities.length > 0 && (
        <div className={`${cardClass} p-4`}>
          <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2.5 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-primary-500" />
            Aktivitas Manajemen Akun Terbaru
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {recentAccountActivities.map(act => (
              <div
                key={act.id}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-[11px]"
              >
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{act.description}</p>
                <p className="text-slate-400 mt-0.5 font-mono">{formatDateID(act.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feature 110: Pencarian, Filter, Sorting */}
      <div className={`${cardClass} p-4 flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center`}>
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setPage(1); }}
            placeholder="Cari nama, username, email, NIS, atau NIP..."
            className={`${inputClass} pl-9`}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={roleFilter}
            onChange={e => { setRoleFilter(e.target.value as 'Semua' | UserRole); setPage(1); }}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
          >
            <option value="Semua">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="guru">Guru</option>
            <option value="siswa">Siswa</option>
            <option value="ortu">Orang Tua</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value as 'Semua' | AccountStatus); setPage(1); }}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
          >
            <option value="Semua">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
            <option value="Menunggu Aktivasi">Menunggu Aktivasi</option>
          </select>

          <button
            type="button"
            onClick={() => setSortOrder(o => (o === 'desc' ? 'asc' : 'desc'))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <ArrowUpDown size={13} />
            {sortOrder === 'desc' ? 'Terbaru' : 'Terlama'}
          </button>
        </div>
      </div>

      {/* Table (Password NEVER displayed per Feature 111) */}
      <div className={`${cardClass} overflow-hidden`}>
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Akun tidak ditemukan"
              description="Ubah kata kunci pencarian atau filter role/status."
              icon={<Users size={22} />}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[900px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Pengguna (klik untuk detail)</th>
                  <th className="px-4 py-3 font-semibold">Username</th>
                  <th className="px-4 py-3 font-semibold">Role & ID</th>
                  <th className="px-4 py-3 font-semibold">Relasi Data</th>
                  <th className="px-4 py-3 font-semibold">Status Akun</th>
                  <th className="px-4 py-3 font-semibold">Dibuat</th>
                  <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginated.map(u => {
                  const st = getEffectiveStatus(u);
                  const linkedStIds = getLinkedStudentIds(u);
                  const linkedStudents = linkedStIds
                    .map(id => students.find(s => s.id === id))
                    .filter((s): s is Student => Boolean(s));
                  const linkedTc = u.linkedTeacherId ? teachers.find(t => t.id === u.linkedTeacherId) : null;
                  const idLabel =
                    u.role === 'guru'
                      ? u.nip || linkedTc?.nip || '-'
                      : u.role === 'siswa'
                      ? u.nis || linkedStudents[0]?.nis || '-'
                      : '-';

                  return (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setDetailUser(u)}
                          className="flex items-center gap-3 text-left group cursor-pointer"
                        >
                          {u.photoUrl ? (
                            <img src={u.photoUrl} alt={u.name} className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200" />
                          ) : (
                            <Avatar name={u.name} size="sm" />
                          )}
                          <div>
                            <div className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 transition-colors">
                              {u.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</div>
                          </div>
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">
                        {u.username}
                        {u.mustChangePassword && (
                          <span className="block text-[10px] font-sans font-bold text-amber-600">Wajib ganti password</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-primary-600 dark:text-primary-400">{ROLE_LABELS[u.role]}</div>
                        {idLabel !== '-' && <div className="text-[10px] font-mono text-slate-400">{u.role === 'guru' ? `NIP: ${idLabel}` : `NIS: ${idLabel}`}</div>}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {u.role === 'ortu' ? (
                          <div className="space-y-0.5">
                            {linkedStudents.length > 0 ? (
                              linkedStudents.map(ls => (
                                <div key={ls.id} className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                  {ls.name} ({ls.class})
                                </div>
                              ))
                            ) : (
                              <span className="text-[11px] text-slate-400">Belum terhubung</span>
                            )}
                          </div>
                        ) : u.role === 'siswa' ? (
                          <span>Kelas {u.className || linkedStudents[0]?.class || '-'}</span>
                        ) : u.role === 'guru' ? (
                          <span>{u.subject || linkedTc?.subject || '-'}</span>
                        ) : (
                          <span>Akses Global</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={st}
                          disabled={u.id === currentUser?.id}
                          onChange={e => handleStatusChange(u, e.target.value as AccountStatus)}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full border cursor-pointer disabled:opacity-70 ${STATUS_STYLE[st]}`}
                        >
                          <option value="Aktif">Aktif</option>
                          <option value="Nonaktif">Nonaktif</option>
                          <option value="Menunggu Aktivasi">Menunggu Aktivasi</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-slate-500">
                        {formatDateID(u.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {u.role === 'ortu' && (
                            <button
                              type="button"
                              onClick={() => openLinkModal(u)}
                              title="Hubungkan Anak (NIS)"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 cursor-pointer"
                            >
                              <Link2 size={15} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openReset(u)}
                            title="Reset Password"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 cursor-pointer"
                          >
                            <KeyRound size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(u)}
                            title="Edit Akun"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/15 cursor-pointer"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            disabled={u.id === currentUser?.id}
                            onClick={() => setDeleteTarget(u)}
                            title="Hapus Akun"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            Menampilkan {paginated.length} dari {filtered.length} akun
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="font-mono font-semibold px-2">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Account Modal (Dynamic Role Forms — Features 107 & 108) */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna Baru'}
        subtitle="Formulir otomatis menyesuaikan role yang dipilih."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role selector */}
          <div>
            <label className={labelClass}>Pilih Role Pengguna *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['admin', 'guru', 'siswa', 'ortu'] as UserRole[]).map(r => (
                <button
                  key={r}
                  type="button"
                  disabled={editing?.id === currentUser?.id && r !== currentUser.role}
                  onClick={() => setForm(prev => ({ ...prev, role: r }))}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:opacity-40 ${
                    form.role === r
                      ? 'bg-primary-500 text-white border-primary-500 shadow-xs'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {r === 'admin' ? 'Administrator' : ROLE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>

          {/* Photo upload */}
          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            {form.photoUrl ? (
              <img src={form.photoUrl} alt="Preview" className="w-12 h-12 rounded-full object-cover border border-slate-200" />
            ) : (
              <Avatar name={form.name || 'User'} size="md" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Foto Profil (Opsional)</p>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-600 hover:underline cursor-pointer mt-0.5">
                <Upload size={12} /> Unggah Foto (maks 400 KB)
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
            {form.photoUrl && (
              <button
                type="button"
                onClick={() => setForm(prev => ({ ...prev, photoUrl: '' }))}
                className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Common fields */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>
                {form.role === 'ortu' ? 'Nama Lengkap Orang Tua *' : 'Nama Lengkap *'}
              </label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Status Akun *</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as AccountStatus })}
                className={inputClass}
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
                <option value="Menunggu Aktivasi">Menunggu Aktivasi</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Username *</label>
              <input
                required
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Password *</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className={`${inputClass} font-mono pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>
                Email {form.role === 'siswa' ? '(Opsional)' : ''}
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="nama@smpn1.sch.id"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Nomor Telepon</label>
              <input
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="08xxxxxxxxxx"
                className={inputClass}
              />
            </div>
          </div>

          {/* Guru specific */}
          {form.role === 'guru' && (
            <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 space-y-3">
              <p className="text-xs font-bold text-blue-700 dark:text-blue-300">Data Khusus Guru</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>NIP atau Kode Guru *</label>
                  <input required value={form.nip} onChange={e => setForm({ ...form, nip: e.target.value })} className={`${inputClass} font-mono`} />
                </div>
                <div>
                  <label className={labelClass}>Mata Pelajaran yang Diajar *</label>
                  <input required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Relasi Data Guru Sekolah (Opsional)</label>
                <select
                  value={form.linkedTeacherId}
                  onChange={e => setForm({ ...form, linkedTeacherId: e.target.value })}
                  className={inputClass}
                >
                  <option value="">-- Tidak ditautkan --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Siswa specific */}
          {form.role === 'siswa' && (
            <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 space-y-3">
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Data Khusus Siswa</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>NIS *</label>
                  <input required value={form.nis} onChange={e => setForm({ ...form, nis: e.target.value })} className={`${inputClass} font-mono`} />
                </div>
                <div>
                  <label className={labelClass}>NISN (Opsional)</label>
                  <input value={form.nisn} onChange={e => setForm({ ...form, nisn: e.target.value })} className={`${inputClass} font-mono`} />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Jenis Kelamin</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value as 'L' | 'P' })} className={inputClass}>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Kelas</label>
                  <select value={form.className} onChange={e => setForm({ ...form, className: e.target.value })} className={inputClass}>
                    {schoolClasses.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Nama Wali Kelas</label>
                  <input value={form.homeroomTeacher} onChange={e => setForm({ ...form, homeroomTeacher: e.target.value })} className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Hubungkan dengan Data Induk Siswa</label>
                <select value={form.linkedStudentId} onChange={e => setForm({ ...form, linkedStudentId: e.target.value })} className={inputClass}>
                  <option value="">-- Otomatis berdasarkan NIS --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.nis} — {s.name} ({s.class})</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Orang Tua specific */}
          {form.role === 'ortu' && (
            <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 space-y-3">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-300">Data Khusus Orang Tua / Wali</p>
              <div>
                <label className={labelClass}>Alamat Rumah</label>
                <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className={inputClass} />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Nama Anak</label>
                  <input value={form.childName} onChange={e => setForm({ ...form, childName: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>NIS Anak</label>
                  <input value={form.childNis} onChange={e => setForm({ ...form, childNis: e.target.value })} className={`${inputClass} font-mono`} />
                </div>
                <div>
                  <label className={labelClass}>Hubungan Keluarga</label>
                  <select
                    value={form.familyRelation}
                    onChange={e => setForm({ ...form, familyRelation: e.target.value as 'Ayah' | 'Ibu' | 'Wali' })}
                    className={inputClass}
                  >
                    <option value="Ayah">Ayah</option>
                    <option value="Ibu">Ibu</option>
                    <option value="Wali">Wali</option>
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-amber-700 dark:text-amber-300">
                Setelah akun disimpan, gunakan ikon <Link2 size={11} className="inline" /> di tabel untuk menghubungkan satu atau beberapa anak berdasarkan NIS.
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setFormOpen(false)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              {editing ? 'Simpan Perubahan' : 'Buat Akun'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Feature 109: Delete Confirmation w/ Deactivate Alternative */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Konfirmasi Hapus Akun"
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-center gap-3">
              <Avatar name={deleteTarget.name} size="md" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{deleteTarget.name}</p>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
                  {deleteTarget.username} · {ROLE_LABELS[deleteTarget.role]}
                </p>
                <p className="text-[11px] text-slate-500">{deleteTarget.email}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Tindakan penghapusan bersifat permanen dan akan dicatat di riwayat aktivitas. Sebagai alternatif lebih aman, Anda dapat menonaktifkan akun ini.
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className={btnSecondaryClass}>
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  handleStatusChange(deleteTarget, 'Nonaktif');
                  setDeleteTarget(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer"
              >
                <UserMinus size={14} /> Nonaktifkan Saja
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = deleteUserAccount(deleteTarget.id);
                  if (!res.ok) showToast(res.error || 'Gagal menghapus akun.', 'error');
                  else showToast(`Akun "${deleteTarget.username}" dihapus dan dicatat di riwayat.`, 'info');
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Feature 111: Reset Password Modal */}
      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Password Pengguna"
        subtitle={resetTarget ? `Akun: ${resetTarget.name} (${resetTarget.username})` : ''}
      >
        <form onSubmit={submitReset} className="space-y-4">
          <div>
            <label className={labelClass}>Password Sementara *</label>
            <div className="flex gap-2">
              <input
                required
                minLength={6}
                value={tempPass}
                onChange={e => setTempPass(e.target.value)}
                placeholder="Minimal 6 karakter"
                className={`${inputClass} font-mono`}
              />
              <button type="button" onClick={generateTempPass} className={btnSecondaryClass}>
                Acak
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Saat pengguna login berikutnya menggunakan password sementara ini, sistem akan meminta penggantian password baru secara wajib.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setResetTarget(null)} className={btnSecondaryClass}>
              Batal
            </button>
            <button type="submit" className={btnPrimaryClass}>
              Terapkan Reset Password
            </button>
          </div>
        </form>
      </Modal>

      {/* Feature 112: Hubungkan Orang Tua dengan Satu/Beberapa Siswa via NIS */}
      <Modal
        open={Boolean(linkTarget)}
        onClose={() => setLinkTarget(null)}
        title="Hubungkan Akun Orang Tua & Siswa"
        subtitle={linkTarget ? `Orang Tua: ${linkTarget.name} (${linkTarget.username})` : ''}
        maxWidth="max-w-xl"
      >
        {linkTarget && (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className={labelClass}>Cari Siswa Menggunakan NIS</label>
              <div className="flex gap-2">
                <input
                  value={nisSearch}
                  onChange={e => setNisSearch(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleFindByNis(); } }}
                  placeholder="Contoh: 2025001"
                  className={`${inputClass} font-mono`}
                />
                <button type="button" onClick={handleFindByNis} className={btnPrimaryClass}>
                  Cari
                </button>
              </div>
              {nisError && <p className="text-xs font-medium text-rose-600">{nisError}</p>}
            </div>

            {previewStudent && (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">{previewStudent.name}</p>
                  <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                    NIS: {previewStudent.nis} · Kelas {previewStudent.class} · {previewStudent.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddChildLink}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Hubungkan
                </button>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Anak yang Sudah Terhubung ({getLinkedStudentIds(linkTarget).length})
              </p>
              {getLinkedStudentIds(linkTarget).length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                  Belum ada siswa yang terhubung.
                </p>
              ) : (
                <div className="space-y-2">
                  {getLinkedStudentIds(linkTarget).map(id => {
                    const st = students.find(s => s.id === id);
                    if (!st) return null;
                    return (
                      <div key={id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-2.5">
                          <UserCheck size={16} className="text-emerald-600" />
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{st.name}</p>
                            <p className="text-[11px] font-mono text-slate-500">NIS: {st.nis} · Kelas {st.class}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveChildLink(id)}
                          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          Lepas
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Feature 114: Detail Profil Pengguna */}
      <Modal
        open={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        title="Detail Profil Pengguna"
        maxWidth="max-w-xl"
      >
        {detailUser && (() => {
          const st = getEffectiveStatus(detailUser);
          const linkedStudents = getLinkedStudentIds(detailUser)
            .map(id => students.find(s => s.id === id))
            .filter((s): s is Student => Boolean(s));
          const linkedTc = detailUser.linkedTeacherId ? teachers.find(t => t.id === detailUser.linkedTeacherId) : null;
          const userActs = (activityLogs || [])
            .filter(a => a.userId === detailUser.id || a.userName === detailUser.name || a.description.includes(detailUser.username))
            .slice(0, 5);

          return (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                {detailUser.photoUrl ? (
                  <img src={detailUser.photoUrl} alt={detailUser.name} className="w-16 h-16 rounded-full object-cover border-2 border-slate-200" />
                ) : (
                  <Avatar name={detailUser.name} size="xl" />
                )}
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{detailUser.name}</h3>
                  <p className="text-xs font-mono text-slate-500">@{detailUser.username} · {ROLE_LABELS[detailUser.role]}</p>
                  <span className={`inline-block mt-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_STYLE[st]}`}>
                    {st}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div><span className="text-slate-400">Email</span><p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{detailUser.email}</p></div>
                <div><span className="text-slate-400">Telepon</span><p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{detailUser.phone || '-'}</p></div>
                <div><span className="text-slate-400">Dibuat Pada</span><p className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{formatDateID(detailUser.createdAt)}</p></div>
                <div><span className="text-slate-400">Terakhir Login</span><p className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{detailUser.lastLoginAt ? formatDateID(detailUser.lastLoginAt) : 'Belum pernah'}</p></div>
                {detailUser.role === 'guru' && (
                  <>
                    <div><span className="text-slate-400">NIP / Kode</span><p className="font-mono font-semibold mt-0.5">{detailUser.nip || linkedTc?.nip || '-'}</p></div>
                    <div><span className="text-slate-400">Mapel</span><p className="font-semibold mt-0.5">{detailUser.subject || linkedTc?.subject || '-'}</p></div>
                  </>
                )}
                {detailUser.role === 'siswa' && (
                  <>
                    <div><span className="text-slate-400">NIS / NISN</span><p className="font-mono font-semibold mt-0.5">{detailUser.nis || '-'} / {detailUser.nisn || '-'}</p></div>
                    <div><span className="text-slate-400">Kelas</span><p className="font-semibold mt-0.5">{detailUser.className || '-'}</p></div>
                  </>
                )}
                {detailUser.role === 'ortu' && (
                  <div className="col-span-2">
                    <span className="text-slate-400">Hubungan & Anak Terhubung</span>
                    <p className="font-semibold mt-0.5">
                      {detailUser.familyRelation || 'Wali'} —{' '}
                      {linkedStudents.length > 0
                        ? linkedStudents.map(s => `${s.name} (${s.nis})`).join(', ')
                        : detailUser.childName || 'Belum terhubung'}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">Riwayat Aktivitas Terakhir</p>
                {userActs.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada aktivitas tercatat.</p>
                ) : (
                  <div className="space-y-1.5">
                    {userActs.map(a => (
                      <div key={a.id} className="text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-2">
                        <span className="text-slate-700 dark:text-slate-300 truncate">{a.description}</span>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">{formatDateID(a.timestamp)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Feature 115: Import / Export CSV Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import & Export Akun (CSV)"
        maxWidth="max-w-lg"
      >
        <div className="space-y-6">
          {/* Export */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Export Daftar Akun ke CSV</p>
            <div className="flex items-center gap-2">
              <select
                value={exportRole}
                onChange={e => setExportRole(e.target.value as 'Semua' | UserRole)}
                className={inputClass}
              >
                <option value="Semua">Semua Role</option>
                <option value="admin">Admin</option>
                <option value="guru">Guru</option>
                <option value="siswa">Siswa</option>
                <option value="ortu">Orang Tua</option>
              </select>
              <button type="button" onClick={handleExportCsv} className={btnPrimaryClass}>
                <Download size={15} /> Export CSV
              </button>
            </div>
          </div>

          {/* Import */}
          <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 space-y-3">
            <p className="text-xs font-bold text-blue-800 dark:text-blue-200">Import Akun dari File CSV</p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Header wajib: <code className="font-mono font-bold">username,name,role</code>. Opsional: <code className="font-mono">email,phone,status,nis,nip,className,subject,password</code>. Nilai role: <code className="font-mono">admin | guru | siswa | ortu</code>.
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-dashed border-blue-400 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 cursor-pointer">
              <Upload size={15} /> Pilih File CSV
              <input type="file" accept=".csv,text/csv" onChange={handleImportCsv} className="hidden" />
            </label>

            {importReport && (
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                <div className="flex items-center gap-4 font-bold">
                  <span className="text-emerald-600">Berhasil: {importReport.success}</span>
                  <span className="text-rose-600">Gagal: {importReport.failed}</span>
                </div>
                {importReport.errors.length > 0 && (
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-rose-600 max-h-32 overflow-y-auto">
                    {importReport.errors.map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </ModuleWrapper>
  );
}
