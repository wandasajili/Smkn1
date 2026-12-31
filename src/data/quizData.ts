import { QuizQuestion, Difficulty } from '../types';

// Let's generate 75 quiz questions programmatically to keep the file size reasonable
// 5 Subjects x 3 Difficulties x 5 Questions = 75 Questions

const quizSubjects = ['Matematika', 'IPA', 'IPS', 'Bahasa Indonesia', 'Bahasa Inggris'];
const difficulties: Difficulty[] = ['Mudah', 'Sedang', 'Sulit'];

const templates: Record<string, Record<Difficulty, (id: number) => QuizQuestion>> = {
  'Matematika': {
    'Mudah': (id) => ({
      id, subject: 'Matematika', difficulty: 'Mudah',
      question: `Berapakah hasil dari ${id + 2} x ${id + 3}?`,
      options: [`${(id+2)*(id+3)}`, `${(id+2)*(id+3) + 1}`, `${(id+2)*(id+3) - 2}`, `${(id+2)*(id+3) + 3}`],
      correctAnswer: 0,
      explanation: `Perkalian dasar: ${id+2} dikali ${id+3} sama dengan ${(id+2)*(id+3)}.`
    }),
    'Sedang': (id) => ({
      id, subject: 'Matematika', difficulty: 'Sedang',
      question: `Luas persegi panjang dengan panjang ${id*2} dan lebar ${id*3} adalah?`,
      options: [`${id*2*id*3}`, `${id*2+id*3}`, `${(id*2+id*3)*2}`, `${id*id*5}`],
      correctAnswer: 0,
      explanation: `Luas = panjang x lebar = ${id*2} x ${id*3} = ${id*2*id*3}.`
    }),
    'Sulit': (id) => ({
      id, subject: 'Matematika', difficulty: 'Sulit',
      question: `Jika 2x + ${id} = 15, berapakah nilai x?`,
      options: [`${(15-id)/2}`, `${15-id}`, `${(15+id)/2}`, `Tidak ada solusi bulat`],
      correctAnswer: 0,
      explanation: `2x = 15 - ${id}, maka x = (15 - ${id}) / 2.`
    })
  },
  'IPA': {
    'Mudah': (id) => ({
      id, subject: 'IPA', difficulty: 'Mudah',
      question: `Sebutkan organ pernafasan utama pada manusia! (Variasi ${id})`,
      options: ['Paru-paru', 'Insang', 'Trakea', 'Kulit'],
      correctAnswer: 0,
      explanation: `Manusia bernapas utamanya menggunakan paru-paru.`
    }),
    'Sedang': (id) => ({
      id, subject: 'IPA', difficulty: 'Sedang',
      question: `Apa fungsi sel darah merah? (Soal ${id})`,
      options: ['Mengangkut oksigen', 'Membunuh kuman', 'Membekukan darah', 'Menghasilkan antibodi'],
      correctAnswer: 0,
      explanation: `Sel darah merah mengandung hemoglobin yang berfungsi mengangkut oksigen.`
    }),
    'Sulit': (id) => ({
      id, subject: 'IPA', difficulty: 'Sulit',
      question: `Hukum Newton ke-${(id%3)+1} menyatakan bahwa...`,
      options: ['Aksi sama dengan reaksi', 'Benda diam tetap diam', 'F = m.a', 'Energi tidak dapat dihancurkan'],
      correctAnswer: (id%3) === 2 ? 0 : (id%3) === 0 ? 1 : 2,
      explanation: `Sesuai dengan definisi hukum Newton.`
    })
  },
  'IPS': {
    'Mudah': (id) => ({
      id, subject: 'IPS', difficulty: 'Mudah',
      question: `Ibukota negara Indonesia adalah... (Soal ${id})`,
      options: ['Jakarta', 'Surabaya', 'Bandung', 'Medan'],
      correctAnswer: 0, explanation: `Ibukota Indonesia adalah Jakarta.`
    }),
    'Sedang': (id) => ({
      id, subject: 'IPS', difficulty: 'Sedang',
      question: `Proklamasi kemerdekaan RI dibacakan pada tanggal...`,
      options: ['17 Agustus 1945', '1 Juni 1945', '28 Oktober 1928', '10 November 1945'],
      correctAnswer: 0, explanation: `Dibacakan oleh Soekarno-Hatta pada 17 Agustus 1945.`
    }),
    'Sulit': (id) => ({
      id, subject: 'IPS', difficulty: 'Sulit',
      question: `Penyebab utama Perang Dunia I yang dipicu pada tahun 1914 adalah terbunuhnya...`,
      options: ['Franz Ferdinand', 'Adolf Hitler', 'Musolini', 'Tsar Nicholas II'],
      correctAnswer: 0, explanation: `Terbunuhnya Archduke Franz Ferdinand dari Austria di Sarajevo.`
    })
  },
  'Bahasa Indonesia': {
    'Mudah': (id) => ({
      id, subject: 'Bahasa Indonesia', difficulty: 'Mudah',
      question: `Lawan kata dari 'Panjang' adalah... (Variasi ${id})`,
      options: ['Pendek', 'Tinggi', 'Besar', 'Luas'],
      correctAnswer: 0, explanation: `Antonim siang adalah malam, panjang adalah pendek.`
    }),
    'Sedang': (id) => ({
      id, subject: 'Bahasa Indonesia', difficulty: 'Sedang',
      question: `Majas yang melebih-lebihkan kenyataan disebut majas...`,
      options: ['Hiperbola', 'Personifikasi', 'Metafora', 'Litotes'],
      correctAnswer: 0, explanation: `Hiperbola digunakan untuk melebih-lebihkan sesuatu.`
    }),
    'Sulit': (id) => ({
      id, subject: 'Bahasa Indonesia', difficulty: 'Sulit',
      question: `Berikut ini yang termasuk karya sastra angkatan Balai Pustaka adalah...`,
      options: ['Siti Nurbaya', 'Laskar Pelangi', 'Bumi Manusia', 'Aku'],
      correctAnswer: 0, explanation: `Siti Nurbaya dikarang oleh Marah Roesli di era Balai Pustaka.`
    })
  },
  'Bahasa Inggris': {
    'Mudah': (id) => ({
      id, subject: 'Bahasa Inggris', difficulty: 'Mudah',
      question: `I ... a student. (Version ${id})`,
      options: ['am', 'is', 'are', 'were'],
      correctAnswer: 0, explanation: `Subjek 'I' selalu diikuti to be 'am' untuk present tense.`
    }),
    'Sedang': (id) => ({
      id, subject: 'Bahasa Inggris', difficulty: 'Sedang',
      question: `Find the synonym of 'Happy'.`,
      options: ['Glad', 'Sad', 'Angry', 'Tired'],
      correctAnswer: 0, explanation: `Glad adalah sinonim yang tepat untuk Happy.`
    }),
    'Sulit': (id) => ({
      id, subject: 'Bahasa Inggris', difficulty: 'Sulit',
      question: `If I had known you were coming, I ... a cake.`,
      options: ['would have baked', 'will bake', 'baked', 'bake'],
      correctAnswer: 0, explanation: `Ini adalah Conditional Sentence Type 3 (Past Perfect -> would have + V3).`
    })
  }
};

export const generateQuizDB = () => {
  const db: QuizQuestion[] = [];
  let id = 1;
  quizSubjects.forEach(sub => {
    difficulties.forEach(diff => {
      for(let i=1; i<=5; i++){
        db.push(templates[sub][diff](id++));
      }
    });
  });
  return db;
};

export const QUIZ_DB = generateQuizDB();
