import { useState, useMemo } from 'react';
import { HelpCircle, Search, ChevronDown, ShieldCheck, KeyRound } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { NAV_ITEMS } from '../config/navigation';
import { cardClass, inputClass } from '../components/UI';

const FAQS = [
  {
    q: 'Bagaimana cara mengisi absensi harian siswa?',
    a: 'Buka menu Absensi Siswa, pilih kelas dan tanggal, tentukan status Hadir/Izin/Sakit/Alpa untuk setiap siswa, lalu klik Simpan Absensi. Data langsung tersinkron ke Dashboard dan Portal Orang Tua.',
  },
  {
    q: 'Bagaimana cara melihat dan mencetak rapor berdasarkan tahun ajaran?',
    a: 'Masuk ke modul Nilai & Rapor, buka tab Lihat Rapor, lalu pilih Tahun Ajaran dan Semester (Ganjil/Genap). Klik tombol Cetak Rapor untuk mencetak tampilan rapor beserta grafik capaian.',
  },
  {
    q: 'Bagaimana cara meminjam dan mengembalikan buku perpustakaan?',
    a: 'Pada modul Perpustakaan, klik tombol Pinjam pada buku yang stoknya tersedia, pilih nama siswa peminjam dan durasi. Untuk pengembalian, buka tab Riwayat Peminjaman lalu klik Kembalikan.',
  },
  {
    q: 'Apakah data pembayaran SPP dan login terhubung ke server sungguhan?',
    a: 'Tidak. Aplikasi ini berjalan 100% di peramban sebagai simulasi demo menggunakan localStorage. Pembayaran SPP, unggah dokumen PPDB, dan autentikasi tidak digunakan untuk transaksi atau keamanan produksi.',
  },
  {
    q: 'Siapa yang dapat melihat catatan sensitif di Bimbingan Konseling (BK)?',
    a: 'Akses ke catatan sensitif BK dibatasi hanya untuk akun dengan peran Administrator dan Guru. Siswa dan Orang Tua tidak dapat melihat catatan konseling internal tersebut.',
  },
  {
    q: 'Bagaimana cara mencadangkan (backup) dan memulihkan data?',
    a: 'Login sebagai Admin, buka menu Aktivitas & Data, lalu gunakan tombol Ekspor Backup JSON untuk mengunduh seluruh data sekolah. Anda dapat memulihkannya kembali kapan saja melalui tombol Impor JSON.',
  },
];

const DEMO_ACCOUNTS = [
  { role: 'Administrator', user: 'admin', pass: 'password123', access: 'Akses penuh seluruh modul & manajemen akun' },
  { role: 'Guru', user: 'guru', pass: 'password123', access: 'Jadwal, absensi, nilai, tugas, ujian, prestasi, BK, berita' },
  { role: 'Siswa', user: 'siswa', pass: 'password123', access: 'Jadwal, nilai, tugas, ekskul, perpus, kuis, surat, saran' },
  { role: 'Orang Tua', user: 'ortu', pass: 'password123', access: 'Portal anak, nilai, kedisiplinan, SPP, surat, pesan wali kelas' },
];

export default function Bantuan() {
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter(
      n => n.label.toLowerCase().includes(q) || n.helpSummary.toLowerCase().includes(q) || n.group.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <ModuleWrapper
      title="Pusat Bantuan & Panduan Pengguna"
      subtitle="Panduan penggunaan setiap modul, FAQ, dan informasi akun demo untuk pengujian sistem"
    >
      {/* Demo Accounts Info */}
      <div className={`${cardClass} p-6`}>
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <KeyRound size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Informasi Akun Demo</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Gunakan akun berikut untuk mencoba simulasi multi-role</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[560px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Peran</th>
                <th className="px-4 py-2.5 font-semibold">Username</th>
                <th className="px-4 py-2.5 font-semibold">Password</th>
                <th className="px-4 py-2.5 font-semibold">Hak Akses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {DEMO_ACCOUNTS.map(acc => (
                <tr key={acc.user}>
                  <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100">{acc.role}</td>
                  <td className="px-4 py-2.5 font-mono text-primary-600 dark:text-primary-400 font-semibold">{acc.user}</td>
                  <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-300">{acc.pass}</td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{acc.access}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ */}
      <div className={`${cardClass} p-6`}>
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <HelpCircle size={18} className="text-primary-500" /> Pertanyaan Umum (FAQ)
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown size={16} className={`text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed pr-6">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Guide per Module */}
      <div className={`${cardClass} p-6 space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Panduan Ringkas per Modul ({filteredModules.length})
          </h3>
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Cari panduan modul..."
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModules.map(m => {
            const Icon = m.icon;
            return (
              <div key={m.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5 mb-2">
                  <Icon size={16} className="text-primary-500 shrink-0" />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{m.label}</span>
                  <span className="ml-auto text-[10px] text-slate-400">{m.group}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {m.helpSummary}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
        <ShieldCheck size={16} className="text-primary-500 shrink-0 mt-0.5" />
        <div>
          <strong>Catatan Keamanan Demo:</strong> Seluruh data, autentikasi, kata sandi, dokumen PPDB, dan transaksi SPP dalam aplikasi ini disimpan secara lokal di <code className="font-mono">localStorage</code> untuk kebutuhan demonstrasi. Jangan gunakan kata sandi pribadi atau data rahasia sungguhan.
        </div>
      </div>
    </ModuleWrapper>
  );
}
