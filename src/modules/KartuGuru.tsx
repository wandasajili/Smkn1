import { ChangeEvent, useMemo, useState } from 'react';
import { Printer, ShieldCheck, Upload } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { Avatar, btnPrimaryClass, btnSecondaryClass, cardClass, inputClass, labelClass } from '../components/UI';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';

export default function KartuGuru() {
  const { currentUser, teachers, updateTeacher, activeAcademicYear } = useApp();
  const { showToast } = useToast();

  const availableTeachers = useMemo(() => {
    if (currentUser?.role === 'guru' && currentUser.linkedTeacherId) {
      const linked = teachers.filter(t => t.id === currentUser.linkedTeacherId);
      return linked.length > 0 ? linked : teachers;
    }
    return teachers;
  }, [currentUser, teachers]);

  const [selectedId, setSelectedId] = useState(availableTeachers[0]?.id || '');
  const selected = availableTeachers.find(t => t.id === selectedId) || availableTeachers[0];
  const qrCodeValue = selected ? `SMPN1-GURU:${selected.nip}:${selected.id}` : '';

  const positionLabel = selected?.homeroomClass
    ? `Guru Mapel & Wali Kelas ${selected.homeroomClass}`
    : 'Guru Mata Pelajaran';

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    if (file.size > 1024 * 1024) {
      showToast('Ukuran foto maksimal 1 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateTeacher(selected.id, { photoUrl: String(reader.result) });
      showToast('Foto kartu identitas guru berhasil diperbarui.', 'success');
    };
    reader.readAsDataURL(file);
  };

  if (!selected) {
    return (
      <ModuleWrapper>
        <div className={`${cardClass} p-8 text-center text-sm text-slate-500`}>
          Data guru belum tersedia.
        </div>
      </ModuleWrapper>
    );
  }

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Kartu Identitas Guru
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kartu identitas resmi pendidik dan tenaga kependidikan SMP Negeri 1 mengikuti identitas visual sekolah.
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className={btnPrimaryClass}>
          <Printer size={15} /> Cetak Kartu Guru
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5 no-print">
          <div className={`${cardClass} p-5 space-y-4`}>
            <div>
              <label className={labelClass}>Pilih Guru</label>
              <select
                value={selected.id}
                onChange={e => setSelectedId(e.target.value)}
                disabled={availableTeachers.length <= 1}
                className={inputClass}
              >
                {availableTeachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.subject}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Unggah Foto Guru (Opsional, maks. 1 MB)</label>
              <label className={`${btnSecondaryClass} w-full justify-center`}>
                <Upload size={15} /> Pilih Foto Guru
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              {selected.photoUrl && (
                <button
                  type="button"
                  onClick={() => updateTeacher(selected.id, { photoUrl: undefined })}
                  className="mt-2 text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Hapus foto kustom
                </button>
              )}
            </div>
          </div>

          <div className={`${cardClass} p-5 flex items-start gap-3`}>
            <ShieldCheck size={18} className="text-primary-500 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Setiap kartu memiliki kode identitas unik berbasis NIP dan ID lokal untuk mempermudah identifikasi internal sekolah.
            </div>
          </div>
        </div>

        {/* Printable Teacher ID Card Preview */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="print-area w-full max-w-[440px]">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-white text-slate-900">
              {/* Header */}
              <div className="bg-slate-900 text-white px-5 py-4 relative overflow-hidden">
                <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-accent-gradient opacity-80" style={{ clipPath: 'polygon(30% 0, 100% 0, 100% 100%, 0% 100%)' }} />
                <div className="relative flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-slate-900 font-bold text-lg flex items-center justify-center shadow-xs shrink-0">
                    1
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] tracking-[0.14em] uppercase text-slate-300 font-semibold">
                      Kartu Identitas Pendidik
                    </div>
                    <div className="text-base font-bold leading-tight truncate">
                      SMP NEGERI 1
                    </div>
                  </div>
                </div>
              </div>

              {/* Body */}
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
                      Nama Lengkap & Gelar
                    </div>
                    <div className="text-base font-bold text-slate-900 leading-tight">
                      {selected.name}
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      NIP / Kode Guru
                    </div>
                    <div className="text-xs font-mono font-bold text-slate-800 tabular-nums">
                      {selected.nip}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-1 pt-0.5">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                        Mata Pelajaran & Jabatan
                      </div>
                      <div className="text-xs font-semibold text-primary-600">
                        {selected.subject} · {positionLabel}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Kontak & Masa Berlaku
                  </div>
                  <div className="text-xs text-slate-700 font-medium truncate">
                    {selected.email || selected.phone || 'smpn1@sch.id'}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Tahun Ajaran Aktif {activeAcademicYear.year} · Dokumen Demo Lokal
                  </div>
                </div>
                <div className="p-1.5 bg-white rounded-lg border border-slate-200 shrink-0 shadow-xs">
                  <QrCodeSvg value={qrCodeValue} size={74} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
