import { FormEvent, useState } from 'react';
import { Award, Printer, Save, Trash2, Eye } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { btnPrimaryClass, btnSecondaryClass, cardClass, inputClass, labelClass } from '../components/UI';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import { formatDateID, todayISO } from '../utils/helpers';
import { CertificateRecord } from '../types';

const CERT_TYPES: CertificateRecord['type'][] = [
  'Prestasi Siswa',
  'Keikutsertaan Kegiatan',
  'Penghargaan',
];

export default function Sertifikat() {
  const { certificates, addCertificate, deleteCertificate, students } = useApp();
  const { showToast } = useToast();

  const [type, setType] = useState<CertificateRecord['type']>('Prestasi Siswa');
  const [recipientName, setRecipientName] = useState(students[0]?.name || 'Aditya Pratama');
  const [eventName, setEventName] = useState('Olimpiade Sains Nasional Tingkat Provinsi');
  const [date, setDate] = useState(todayISO());
  const [description, setDescription] = useState(
    'Atas dedikasi, partisipasi aktif, dan capaian membanggakan mewakili SMP Negeri 1.'
  );
  const [principalName, setPrincipalName] = useState('Drs. H. Ahmad Suryadi, M.Pd.');
  const [certNumber, setCertNumber] = useState(`421.3/0${certificates.length + 20}/SMPN1/2026`);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !eventName.trim()) {
      showToast('Nama penerima dan nama kegiatan wajib diisi.', 'error');
      return;
    }
    addCertificate({
      certNumber: certNumber.trim() || `421.3/${Date.now().toString().slice(-3)}/SMPN1/2026`,
      type,
      recipientName: recipientName.trim(),
      eventName: eventName.trim(),
      date,
      description: description.trim(),
      principalName: principalName.trim() || 'Drs. H. Ahmad Suryadi, M.Pd.',
    });
    showToast('Sertifikat berhasil disimpan ke riwayat.', 'success');
  };

  const loadFromHistory = (c: CertificateRecord) => {
    setCertNumber(c.certNumber);
    setType(c.type);
    setRecipientName(c.recipientName);
    setEventName(c.eventName);
    setDate(c.date);
    setDescription(c.description || '');
    setPrincipalName(c.principalName);
    showToast(`Memuat sertifikat ${c.recipientName}.`, 'info');
  };

  return (
    <ModuleWrapper>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Generator Sertifikat Digital
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Buat sertifikat prestasi, keikutsertaan kegiatan, atau penghargaan dengan pratinjau langsung siap cetak format A4.
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className={btnPrimaryClass}>
          <Printer size={15} /> Cetak Format A4
        </button>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Form Builder */}
        <form onSubmit={handleSave} className={`${cardClass} xl:col-span-4 p-5 space-y-4 no-print`}>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Award size={16} className="text-primary-500" />
            Data Sertifikat
          </h3>

          <div>
            <label className={labelClass}>Jenis Sertifikat</label>
            <select
              value={type}
              onChange={e => setType(e.target.value as CertificateRecord['type'])}
              className={inputClass}
            >
              {CERT_TYPES.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Nomor Sertifikat</label>
            <input
              type="text"
              value={certNumber}
              onChange={e => setCertNumber(e.target.value)}
              className={`${inputClass} font-mono text-xs`}
            />
          </div>

          <div>
            <label className={labelClass}>Nama Penerima</label>
            <input
              type="text"
              value={recipientName}
              onChange={e => setRecipientName(e.target.value)}
              list="student-cert-list"
              placeholder="Ketik nama penerima"
              className={inputClass}
            />
            <datalist id="student-cert-list">
              {students.map(s => (
                <option key={s.id} value={s.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label className={labelClass}>Nama Kegiatan / Prestasi</label>
            <input
              type="text"
              value={eventName}
              onChange={e => setEventName(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Tanggal Penerbitan</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Keterangan Singkat</label>
            <textarea
              rows={2}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Nama Kepala Sekolah</label>
            <input
              type="text"
              value={principalName}
              onChange={e => setPrincipalName(e.target.value)}
              className={inputClass}
            />
          </div>

          <button type="submit" className={`${btnPrimaryClass} w-full`}>
            <Save size={15} /> Simpan ke Riwayat
          </button>
        </form>

        {/* Live A4 Landscape Preview */}
        <div className="xl:col-span-8 space-y-6">
          <div className="print-area">
            <div className="relative aspect-[1.414/1] w-full bg-[#fffdf8] text-[#0f2242] rounded-2xl border-[6px] border-[#0f2242] shadow-xl p-6 sm:p-10 flex flex-col justify-between overflow-hidden">
              {/* Metallic gold inner frame & navy/gold corner ribbons */}
              <div className="absolute inset-2.5 border-2 border-[#c8a24a] rounded-lg pointer-events-none" />
              <div className="absolute top-0 left-0 w-28 h-28 bg-gradient-to-br from-[#0f2242] to-[#1e3a6e] -translate-x-14 -translate-y-14 rotate-45 pointer-events-none" />
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-[#c8a24a] to-[#e5cb85] translate-x-10 -translate-y-10 rotate-45 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-20 h-20 bg-gradient-to-tr from-[#c8a24a] to-[#e5cb85] -translate-x-10 translate-y-10 rotate-45 pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-28 h-28 bg-gradient-to-tl from-[#0f2242] to-[#1e3a6e] translate-x-14 translate-y-14 rotate-45 pointer-events-none" />

              {/* Top Heading */}
              <div className="relative text-center">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.26em] uppercase text-[#9e7c2e] mb-2">
                  <span>SMP Negeri 1</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-serif font-bold tracking-wider text-[#0f2242] uppercase">
                  Sertifikat {type}
                </h2>
                <div className="text-xs font-mono text-slate-500 mt-1.5">
                  Nomor: {certNumber}
                </div>
              </div>

              {/* Recipient Center */}
              <div className="relative text-center my-4">
                <p className="text-xs sm:text-sm text-slate-500 uppercase tracking-[0.2em] mb-2">
                  Diberikan dengan bangga kepada:
                </p>
                <div className="text-2xl sm:text-4xl font-serif font-bold text-[#0f2242] border-b-2 border-[#c8a24a] inline-block pb-1.5 px-8">
                  {recipientName || 'Nama Penerima'}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-4 max-w-xl mx-auto leading-relaxed">
                  {description}
                </p>
                <div className="text-sm sm:text-lg font-bold text-[#0f2242] mt-2">
                  &ldquo;{eventName || 'Nama Kegiatan'}&rdquo;
                </div>
              </div>

              {/* Signature Footer */}
              <div className="relative flex items-end justify-between text-xs pt-4">
                <div className="text-slate-500">
                  <div>Diterbitkan tanggal:</div>
                  <div className="font-semibold text-[#0f2242]">{formatDateID(date)}</div>
                </div>

                {/* Decorative gold emblem seal */}
                <div className="hidden sm:flex w-14 h-14 rounded-full bg-gradient-to-br from-[#e5cb85] via-[#c8a24a] to-[#9e7c2e] items-center justify-center shadow-md border-2 border-[#fffdf8]">
                  <Award size={26} className="text-[#0f2242]" />
                </div>

                <div className="text-center min-w-[200px]">
                  <div className="text-slate-500 mb-1">Mengetahui, Kepala Sekolah</div>
                  {/* Clean SVG signature placeholder */}
                  <svg
                    viewBox="0 0 180 48"
                    className="w-36 h-10 mx-auto text-[#0f2242]"
                    fill="none"
                  >
                    <path
                      d="M18 36 C 32 8, 46 42, 62 20 C 72 6, 84 36, 98 24 C 110 14, 126 32, 160 22"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="font-bold text-[#0f2242] border-t border-[#c8a24a] pt-1">
                    {principalName || 'Drs. H. Ahmad Suryadi, M.Pd.'}
                  </div>
                  <div className="text-[10px] text-slate-500">NIP. 196805121993031004 (Placeholder)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Saved History */}
          <div className={`${cardClass} p-5 no-print`}>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              Riwayat Sertifikat Tersimpan ({certificates.length})
            </h3>
            <div className="space-y-2">
              {certificates.map(c => (
                <div
                  key={c.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      {c.recipientName} — {c.type}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {c.eventName} · {c.certNumber} · {formatDateID(c.date)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadFromHistory(c)}
                      className={`${btnSecondaryClass} px-2.5 py-1.5 text-xs`}
                    >
                      <Eye size={13} /> Muat
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteCertificate(c.id);
                        showToast('Sertifikat dihapus dari riwayat.', 'info');
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                      aria-label="Hapus sertifikat"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
