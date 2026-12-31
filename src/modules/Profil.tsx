import { MapPin, Phone, Mail, BookOpen, Trophy, Users } from 'lucide-react';
import { ModuleWrapper } from '../components/ModuleWrapper';
import { useApp } from '../context/AppContext';
import { Avatar, cardClass } from '../components/UI';

export default function ProfilSekolah() {
  const { teachers, students, navigate, allowedModules } = useApp();

  return (
    <ModuleWrapper
      title="Profil Sekolah"
      subtitle="Identitas, visi misi, dan tenaga pendidik SMP Negeri 1 Cerdas Bangsa"
    >
      {/* Hero Campus Card */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#1a73e8] to-[#0d47a1] text-white">
        <div className="grid md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-8 flex flex-col justify-center">
            <div className="text-xs font-medium text-blue-100 mb-2">
              Terakreditasi A · NPSN 20101234
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">
              SMP Negeri 1 Cerdas Bangsa
            </h1>
            <p className="text-sm text-blue-100 mt-3 max-w-lg leading-relaxed">
              &ldquo;Membangun Prestasi, Berakar pada Budi Pekerti.&rdquo; Menghadirkan layanan pendidikan bermutu tinggi berbasis teknologi digital dan kolaborasi erat antara sekolah, siswa, dan orang tua.
            </p>
            <div className="mt-6 flex flex-wrap gap-6 text-xs">
              <div>
                <div className="text-2xl font-bold tabular-nums">{students.length}</div>
                <div className="text-blue-100">Siswa Terdaftar</div>
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums">{teachers.length}</div>
                <div className="text-blue-100">Tenaga Pendidik</div>
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums">6</div>
                <div className="text-blue-100">Rombongan Belajar</div>
              </div>
            </div>
          </div>
          <div className="md:col-span-5 relative min-h-[220px]">
            <img
              src="/src/assets/images/school_campus_hero_1798692110334.jpg"
              alt="Kampus SMP Negeri 1"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Sambutan & Visi Misi */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className={`${cardClass} p-6`}>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
            Sambutan Kepala Sekolah
          </h3>
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <img
              src="/src/assets/images/principal_portrait_1798692110279.jpg"
              alt="Kepala Sekolah Dr. H. Suharjo, M.Pd"
              referrerPolicy="no-referrer"
              className="w-28 h-36 object-cover object-top rounded-xl border border-slate-200 dark:border-slate-800 shrink-0"
            />
            <div>
              <h4 className="font-bold text-base text-slate-900 dark:text-slate-100">
                Dr. H. Suharjo, M.Pd
              </h4>
              <p className="text-xs text-primary-600 dark:text-primary-400 font-medium mb-2">
                Kepala SMP Negeri 1
              </p>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                Selamat datang di sistem informasi terpadu SMP Negeri 1. Kami berkomitmen menghadirkan pembelajaran aktif, menumbuhkan karakter mulia, dan membuka transparansi informasi akademik bagi orang tua, guru, serta seluruh peserta didik.
              </p>
            </div>
          </div>
        </div>

        <div className={`${cardClass} p-6`}>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
            Visi & Misi
          </h3>
          <div className="mb-5">
            <h4 className="text-xs font-semibold text-primary-600 dark:text-primary-400 mb-1">Visi</h4>
            <p className="text-slate-700 dark:text-slate-200 text-sm italic leading-relaxed">
              &ldquo;Menjadi institusi pendidikan unggulan yang menghasilkan generasi cerdas, berkarakter luhur, literat digital, dan berdaya saing global.&rdquo;
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-primary-600 dark:text-primary-400 mb-2">Misi</h4>
            <ul className="space-y-2 text-slate-600 dark:text-slate-300 text-sm list-disc list-inside">
              <li>Menyelenggarakan pembelajaran aktif, inovatif, dan berbasis karakter.</li>
              <li>Mengoptimalkan literasi digital serta layanan perpustakaan sekolah.</li>
              <li>Mendorong prestasi akademik maupun ekstrakurikuler tingkat daerah hingga nasional.</li>
              <li>Membangun komunikasi terbuka dan sinergis antara wali kelas dan orang tua.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Tenaga Pendidik (Live Synced with DataGuru) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Tenaga Pendidik ({teachers.length})
          </h3>
          {allowedModules.includes('guru') && (
            <button
              type="button"
              onClick={() => navigate('guru')}
              className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
            >
              Kelola Data Guru
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {teachers.map(teacher => (
            <div
              key={teacher.id}
              className={`${cardClass} p-5 flex flex-col items-center text-center hover:border-primary-300 dark:hover:border-primary-700 transition-colors`}
            >
              <Avatar name={teacher.name} size="lg" className="mb-3" />
              <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                {teacher.name}
              </h4>
              <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mt-1">
                {teacher.subject}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {teacher.homeroomClass ? `Wali Kelas ${teacher.homeroomClass}` : `Mengajar ${teacher.classesTaught.length} kelas`}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Fasilitas & Kontak */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className={`${cardClass} overflow-hidden`}>
          <img
            src="/src/assets/images/school_library_scene_1798692110456.jpg"
            alt="Perpustakaan Modern SMPN 1"
            referrerPolicy="no-referrer"
            className="w-full h-48 object-cover"
          />
          <div className="p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
              Fasilitas & Program Unggulan
            </h3>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium">
                <BookOpen size={15} className="text-primary-500 shrink-0" /> Perpustakaan Digital
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium">
                <Trophy size={15} className="text-amber-500 shrink-0" /> Klub Olimpiade
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium">
                <Users size={15} className="text-emerald-500 shrink-0" /> Bimbingan Konseling
              </div>
            </div>
          </div>
        </div>

        <div className={`${cardClass} p-6 flex flex-col justify-between`}>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
              Kontak & Lokasi
            </h3>
            <div className="space-y-3.5 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin size={17} className="text-primary-500 shrink-0 mt-0.5" />
                <span>Jl. Pendidikan No. 123, Kecamatan Cerdas, Kota Mandiri 12345</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={17} className="text-primary-500 shrink-0" />
                <span className="font-mono tabular-nums">(021) 1234-5678</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={17} className="text-primary-500 shrink-0" />
                <span>info@smpn1.sch.id</span>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Jam layanan tata usaha: Senin – Jumat, 07:00 – 15:00 WIB · Sabtu, 07:30 – 12:00 WIB
          </div>
        </div>
      </div>
    </ModuleWrapper>
  );
}
