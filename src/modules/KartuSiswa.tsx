import { ChangeEvent, useMemo, useState } from 'react';
import { Printer, ShieldCheck, Upload, Search } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { Avatar, btnPrimaryClass, btnSecondaryClass, cardClass, inputClass, labelClass } from '../components/UI';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';

export default function KartuSiswa() {
  const { currentUser, students, updateStudent, activeAcademicYear } = useApp();
  const { showToast } = useToast();

  // Siswa & Ortu only see their linked student
  const availableStudents = useMemo(() => {
    if (currentUser?.role === 'siswa' || currentUser?.role === 'ortu') {
      const linked = students.filter(s => s.id === currentUser.linkedStudentId);
      return linked.length > 0 ? linked : students.slice(0, 1);
    }
    return students;
  }, [currentUser, students]);

  const [selectedId, setSelectedId] = useState(availableStudents[0]?.id || '');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const selected = availableStudents.find(s => s.id === selectedId) || availableStudents[0];
  const qrCodeValue = selected ? `SMPN1-SISWA:${selected.nis}:${selected.id}` : '';

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    if (file.size > 1024 * 1024) {
      showToast('Ukuran foto maksimal 1 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateStudent(selected.id, { photoUrl: String(reader.result) });
      showToast('Foto kartu pelajar berhasil diperbarui.', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleVerify = () => {
    const raw = verifyInput.trim().toUpperCase();
    if (!raw) {
      setVerifyResult({ ok: false, msg: 'Masukkan kode identitas atau NIS siswa.' });
      return;
    }
    const found = students.find(
      s =>
        `SMPN1-SISWA:${s.nis}:${s.id}`.toUpperCase() === raw ||
        s.nis.toUpperCase() === raw
    );
    if (found) {
      setVerifyResult({
        ok: true,
        msg: `TERVERIFIKASI LOKAL: ${found.name} — NIS ${found.nis}, Kelas ${found.class} (Siswa Aktif SMP Negeri 1).`,
      });
    } else {
      setVerifyResult({
        ok: false,
        msg: `Kode "${verifyInput.trim()}" tidak ditemukan pada data siswa lokal.`,
      });
    }
  };

  if (!selected) {
    return (
      <ModuleWrapper>
        <div className={`${cardClass} p-8 text-center text-sm text-slate-500`}>
          Data siswa belum tersedia.
        </div>
      </ModuleWrapper>
    );
  }

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Kartu Pelajar Digital
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kartu identitas resmi SMP Negeri 1 dengan QR Code verifikasi lokal dan dukungan cetak langsung.
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className={btnPrimaryClass}>
          <Printer size={15} /> Cetak Kartu
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Controls & Local Verification */}
        <div className="lg:col-span-5 space-y-5 no-print">
          <div className={`${cardClass} p-5 space-y-4`}>
            <div>
              <label className={labelClass}>Pilih Siswa</label>
              <select
                value={selected.id}
                onChange={e => setSelectedId(e.target.value)}
                disabled={availableStudents.length <= 1}
                className={inputClass}
              >
                {availableStudents.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} — Kelas {s.class} (NIS {s.nis})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Unggah Foto Siswa (Opsional, maks. 1 MB)</label>
              <label className={`${btnSecondaryClass} w-full justify-center`}>
                <Upload size={15} /> Pilih Foto Profil
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              {selected.photoUrl && (
                <button
                  type="button"
                  onClick={() => updateStudent(selected.id, { photoUrl: undefined })}
                  className="mt-2 text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Hapus foto kustom
                </button>
              )}
            </div>
          </div>

          {/* Local QR Verification Panel */}
          <div className={`${cardClass} p-5 space-y-3`}>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <ShieldCheck size={17} className="text-emerald-500" />
              Verifikasi Kode Identitas Lokal
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Masukkan kode dari QR atau NIS untuk memeriksa keaktifan siswa secara lokal.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={verifyInput}
                onChange={e => setVerifyInput(e.target.value)}
                placeholder={qrCodeValue}
                className={`${inputClass} font-mono text-xs`}
              />
              <button type="button" onClick={handleVerify} className={btnSecondaryClass}>
                <Search size={14} /> Cek
              </button>
            </div>
            <button
              type="button"
              onClick={() => setVerifyInput(qrCodeValue)}
              className="text-[11px] font-medium text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
            >
              Isi dengan kode kartu saat ini
            </button>
            {verifyResult && (
              <div
                className={`p-3 rounded-xl text-xs leading-relaxed border ${
                  verifyResult.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                }`}
              >
                {verifyResult.msg}
              </div>
            )}
          </div>
        </div>

        {/* Printable ID Card Preview */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="print-area w-full max-w-[440px]">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-700 bg-white text-slate-900">
              {/* Top School Identity Header */}
              <div className="bg-accent-gradient text-white px-5 py-4 relative overflow-hidden">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 90"
                  className="absolute right-0 top-0 h-full opacity-20 pointer-events-none"
                  fill="none"
                >
                  <circle cx="185" cy="25" r="42" stroke="white" strokeWidth="1.5" />
                  <circle cx="155" cy="70" r="24" stroke="white" strokeWidth="1.2" strokeDasharray="4 4" />
                </svg>
                <div className="relative flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-slate-900 font-bold text-lg flex items-center justify-center shadow-xs shrink-0">
                    1
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] tracking-[0.14em] uppercase text-white/85 font-semibold">
                      Kartu Tanda Pelajar
                    </div>
                    <div className="text-base font-bold leading-tight truncate">
                      SMP NEGERI 1
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex gap-4 items-center">
                <div className="shrink-0">
                  {selected.photoUrl ? (
                    <img
                      src={selected.photoUrl}
                      alt={selected.name}
                      className="w-24 h-28 object-cover rounded-xl border-2 border-slate-200 shadow-xs"
                    />
                  ) : (
                    <div className="w-24 h-28 rounded-xl border-2 border-slate-200 bg-slate-100 flex items-center justify-center">
                      <Avatar name={selected.name} size="xl" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      Nama Lengkap
                    </div>
                    <div className="text-base font-bold text-slate-900 leading-tight truncate">
                      {selected.name}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                        NIS
                      </div>
                      <div className="text-xs font-mono font-bold text-slate-800 tabular-nums">
                        {selected.nis}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                        Kelas
                      </div>
                      <div className="text-xs font-bold text-primary-600">
                        Kelas {selected.class}
                      </div>
                    </div>
                  </div>

                  <div className="pt-1">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      Jenis Kelamin / Tahun Ajaran
                    </div>
                    <div className="text-xs text-slate-700">
                      {selected.gender === 'L' ? 'Laki-laki' : 'Perempuan'} · {activeAcademicYear.year}
                    </div>
                  </div>
                </div>
              </div>

              {/* QR & Footer */}
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Kode Verifikasi Lokal
                  </div>
                  <div className="text-[11px] font-mono font-semibold text-slate-700 break-all">
                    {qrCodeValue}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Berlaku selama tercatat sebagai siswa aktif SMP Negeri 1.
                  </div>
                </div>
                <div className="p-1.5 bg-white rounded-lg border border-slate-200 shrink-0 shadow-xs">
                  <QrCodeSvg value={qrCodeValue} size={74} />
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-3 no-print text-center">
            Pratinjau kartu identitas depan siap cetak. Gunakan tombol &ldquo;Cetak Kartu&rdquo; di kanan atas.
          </p>
        </div>
      </div>
    </ModuleWrapper>
  );
}
