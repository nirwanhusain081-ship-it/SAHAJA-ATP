/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Ensure data folder exists for persistent storage
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, "db.json");

// Default initial mock database filled with real Indonesian Kurikulum Merdeka references, KKO Bloom, and default records.
const getInitialDb = () => {
  return {
    users: [
      {
        id: "user-1",
        email: "sabrunjafar01@gmail.com",
        name: "Sabrun Jafar, S.Pd.",
        nip: "19920815 201804 1 002",
        role: "Guru",
        schoolId: "school-1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    schools: [
      {
        id: "school-1",
        npsn: "20103241",
        name: "SMP Negeri 1 Nusantara",
        address: "Jl. Pendidikan No. 45, Jakarta",
        principalName: "Drs. Mulyadi, M.Pd.",
        principalNip: "19680512 199403 1 005",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    teachers: [
      {
        id: "teacher-1",
        nip: "19920815 201804 1 002",
        name: "Sabrun Jafar, S.Pd.",
        schoolId: "school-1",
        email: "sabrunjafar01@gmail.com",
        phone: "081234567890",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    subjects: [
      { id: "sub-1", name: "Bahasa Indonesia", code: "BIN", jenjang: "SMP", fase: "Fase D", kelas: ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-2", name: "Matematika", code: "MAT", jenjang: "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-3", name: "IPAS (IPA & IPS)", code: "IPS", jenjang: "SD", fase: "Fase B, C", kelas: ["Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-4", name: "Bahasa Indonesia", code: "BIN-SD", jenjang: "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-5", name: "Bahasa Inggris", code: "BIG", jenjang: "SMP", fase: "Fase D", kelas: ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-6", name: "Pendidikan Pancasila", code: "PPN", jenjang: "SMP", fase: "Fase D", kelas: ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-7", name: "Pendidikan Anak Usia Dini (Fondasi)", code: "PAUD-FON", jenjang: "PAUD", fase: "Fondasi", kelas: ["Kelompok Bermain", "TK A", "TK B"] },
      { id: "sub-8", name: "Matematika", code: "MAT-SMP", jenjang: "SMP", fase: "Fase D", kelas: ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-9", name: "IPA", code: "IPA-SMP", jenjang: "SMP", fase: "Fase D", kelas: ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-paud-1", name: "Nilai Agama dan Budi Pekerti", code: "PAUD-NABP", jenjang: "PAUD", fase: "Fondasi", kelas: ["Kelompok Bermain", "TK A", "TK B"] },
      { id: "sub-paud-2", name: "Jati Diri", code: "PAUD-JD", jenjang: "PAUD", fase: "Fondasi", kelas: ["Kelompok Bermain", "TK A", "TK B"] },
      { id: "sub-paud-3", name: "Dasar-dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni (STEAM)", code: "PAUD-STEAM", jenjang: "PAUD", fase: "Fondasi", kelas: ["Kelompok Bermain", "TK A", "TK B"] },
      { id: "sub-paud-ml", name: "Muatan Lokal", code: "PAUD-MULOK", jenjang: "PAUD", fase: "Fondasi", kelas: ["Kelompok Bermain", "TK A", "TK B"] },
      { id: "sub-paud-kka", name: "Kokurikuler / KKA (Projek Penguatan Profil Pelajar Pancasila)", code: "PAUD-KKA", jenjang: "PAUD", fase: "Fondasi", kelas: ["Kelompok Bermain", "TK A", "TK B"] },
      { id: "sub-sd-pabp-islam", name: "Pendidikan Agama Islam dan Budi Pekerti", code: "SD-PAI", jenjang: "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-pabp-kristen", name: "Pendidikan Agama Kristen dan Budi Pekerti", code: "SD-PAK", jenjang: "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-pabp-katolik", name: "Pendidikan Agama Katolik dan Budi Pekerti", code: "SD-PAKat", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-pabp-hindu", name: "Pendidikan Agama Hindu dan Budi Pekerti", code: "SD-PAH", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-pabp-buddha", name: "Pendidikan Agama Buddha dan Budi Pekerti", code: "SD-PAB", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-pabp-khonghucu", name: "Pendidikan Agama Khonghucu dan Budi Pekerti", code: "SD-PAKh", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-pabp-kepercayaan", name: "Pendidikan Kepercayaan terhadap Tuhan YME dan Budi Pekerti", code: "SD-PK", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-pancasila", name: "Pendidikan Pancasila", code: "SD-PPN", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-pjok", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)", code: "SD-PJOK", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-seni-musik", name: "Seni Musik", code: "SD-SM", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-seni-rupa", name: "Seni Rupa", code: "SD-SR", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-seni-teater", name: "Seni Teater", code: "SD-ST", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-seni-tari", name: "Seni Tari", code: "SD-STari", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-bahasa-inggris", name: "Bahasa Inggris", code: "SD-BIG", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-mulok", name: "Muatan Lokal (Bahasa Daerah / Potensi Daerah)", code: "SD-MULOK", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-sd-kka", name: "Kokurikuler / KKA (Projek Penguatan Profil Pelajar Pancasila)", code: "SD-KKA", "jenjang": "SD", fase: "Fase A, B, C", kelas: ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"] },
      { id: "sub-smp-pabp-islam", name: "Pendidikan Agama Islam dan Budi Pekerti", code: "SMP-PAI", "jenjang": "SMP", fase: "Fase D", kelas: ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-pabp-kristen", name: "Pendidikan Agama Kristen dan Budi Pekerti", code: "SMP-PAK", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-pabp-katolik", name: "Pendidikan Agama Katolik dan Budi Pekerti", code: "SMP-PAKat", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-pabp-hindu", name: "Pendidikan Agama Hindu dan Budi Pekerti", code: "SMP-PAH", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-pabp-buddha", name: "Pendidikan Agama Buddha dan Budi Pekerti", code: "SMP-PAB", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-pabp-khonghucu", "name": "Pendidikan Agama Khonghucu dan Budi Pekerti", code: "SMP-PAKh", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-pabp-kepercayaan", "name": "Pendidikan Kepercayaan terhadap Tuhan YME dan Budi Pekerti", code: "SMP-PK", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-ips", name: "Ilmu Pengetahuan Sosial (IPS)", code: "SMP-IPS", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-pjok", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)", code: "SMP-PJOK", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-informatika", name: "Informatika", code: "SMP-INF", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { id: "sub-smp-seni-musik", name: "Seni Musik", code: "SMP-SM", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { "id": "sub-smp-seni-rupa", "name": "Seni Rupa", "code": "SMP-SR", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { "id": "sub-smp-seni-teater", "name": "Seni Teater", "code": "SMP-ST", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { "id": "sub-smp-seni-tari", "name": "Seni Tari", "code": "SMP-STari", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { "id": "sub-smp-prakarya", "name": "Prakarya (Budi Daya/Kerajinan/Rekayasa/Pengolahan)", "code": "SMP-PRAK", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { "id": "sub-smp-mulok", "name": "Muatan Lokal (Bahasa Daerah / Potensi Daerah)", "code": "SMP-MULOK", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] },
      { "id": "sub-smp-kka", "name": "Kokurikuler / KKA (Projek Penguatan Profil Pelajar Pancasila)", "code": "SMP-KKA", "jenjang": "SMP", "fase": "Fase D", "kelas": ["Kelas 7", "Kelas 8", "Kelas 9"] }
    ],
    curriculum: [
      { id: "cur-1", jenjang: "SD", fase: "Fase A", subjectId: "sub-4", subjectName: "Bahasa Indonesia", totalJpYear: 252, jpPerWeek: 7, jpSemester1: 126, jpSemester2: 126 },
      { id: "cur-2", jenjang: "SD", fase: "Fase B", subjectId: "sub-2", subjectName: "Matematika", totalJpYear: 180, jpPerWeek: 5, jpSemester1: 90, jpSemester2: 90 },
      { id: "cur-3", jenjang: "SMP", fase: "Fase D", subjectId: "sub-1", subjectName: "Bahasa Indonesia", totalJpYear: 216, jpPerWeek: 6, jpSemester1: 108, jpSemester2: 108 },
      { id: "cur-4", jenjang: "SMP", fase: "Fase D", subjectId: "sub-5", subjectName: "Bahasa Inggris", totalJpYear: 144, jpPerWeek: 4, jpSemester1: 72, jpSemester2: 72 },
      { id: "cur-5", jenjang: "SMP", fase: "Fase D", subjectId: "sub-6", subjectName: "Pendidikan Pancasila", totalJpYear: 108, jpPerWeek: 3, jpSemester1: 54, jpSemester2: 54 },
      { id: "cur-6", jenjang: "PAUD", fase: "Fondasi", subjectId: "sub-7", subjectName: "Pendidikan Anak Usia Dini (Fondasi)", totalJpYear: 0, jpPerWeek: 0, jpSemester1: 0, jpSemester2: 0, description: "PAUD menggunakan pendekatan tematik terintegrasi tanpa JP kaku (±900 menit/minggu)." },
    ],
    cp_documents: [
      {
        id: "cp-sample-1",
        title: "CP Bahasa Indonesia SMP Fase D (Terbaru)",
        content: `Peserta didik memiliki kemampuan berbahasa untuk berkomunikasi dan bernalar sesuai dengan tujuan, konteks sosial, dan akademis. Peserta didik mampu memahami, mengolah, dan menginterpretasi informasi paparan tentang topik yang beragam dan karya sastra. Peserta didik mampu berpartisipasi aktif dalam diskusi, mempresentasikan gagasan secara lisan dan tertulis secara logis dan runtut.

Elemen: Menyimak
Peserta didik mampu menganalisis dan mengevaluasi informasi berupa gagasan, pikiran, perasaan, pandangan, arahan atau pesan yang akurat dari berbagai tipe teks (nonfiksi dan fiksi) lisan, audiovisual, dan aural dalam bentuk monolog, dialog, dan gelar wicara.

Elemen: Membaca dan Memirsa
Peserta didik memahami informasi berupa gagasan, pikiran, pandangan, arahan atau pesan dari berbagai jenis teks misalnya teks deskripsi, narasi, puisi, eksplanasi dan eksposisi dari sumber visual dan audiovisual untuk menemukan makna yang tersurat dan tersirat.

Elemen: Berbicara dan Mempresentasikan
Peserta didik mampu menyampaikan gagasan, pikiran, pandangan, arahan atau pesan dengan santun secara logis dan runtut, menggunakan kosakata baru yang memiliki makna denotatif, konnotatif, dan kiasan untuk tujuan komunikasi secara kreatif.

Elemen: Menulis
Peserta didik mampu menulis gagasan, pikiran, pandangan, arahan atau pesan tertulis untuk berbagai tujuan secara logis, kritis, dan kreatif dengan menggunakan ejaan yang disempurnakan (EYD).`,
        subjectName: "Bahasa Indonesia",
        jenjang: "SMP",
        fase: "Fase D",
        kelas: "Kelas 7",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "cp-sample-2",
        title: "CP Matematika SD Fase B Kelas 4",
        content: `Pada akhir Fase B, peserta didik dapat menunjukkan pemahaman dan intuisi bilangan pada bilangan cacah sampai 10.000. Mereka dapat melakukan operasi penjumlahan dan pengurangan bilangan cacah sampai 1.000, serta melakukan perkalian dan pembagian sederhana.

Elemen: Bilangan
Peserta didik menunjukkan pemahaman dan intuisi bilangan (number sense) pada bilangan cacah sampai 10.000. Mereka dapat membaca, menulis, menentukan nilai tempat, membandingkan, dan mengurutkan bilangan cacah tersebut.

Elemen: Aljabar
Peserta didik dapat mengidentifikasi, menduplikasi, dan mengembangkan pola gambar atau pola bilangan membesar dan mengecil yang melibatkan operasi penjumlahan, pengurangan, perkalian, dan pembagian.

Elemen: Pengukuran
Peserta didik dapat mengukur panjang dan berat benda menggunakan satuan baku, serta memperkirakan durasi waktu secara tepat.

Elemen: Geometri
Peserta didik dapat mendeskripsikan ciri-ciri berbagai bentuk bangun datar (segiempat, segitiga, lingkaran) dan bangun ruang sederhana.`,
        subjectName: "Matematika",
        jenjang: "SD",
        fase: "Fase B",
        kelas: "Kelas 4",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ],
    atp_documents: [] as any[],
    history_generate: [] as any[],
    downloads: [] as any[],
    bloomKko: {
      C1_Mengingat: ["Menyebutkan", "Menghafal", "Mengidentifikasi", "Menunjukkan", "Membaca", "Menuliskan", "Menandai", "Mengingat kembali", "Mencatat"],
      C2_Memahami: ["Menjelaskan", "Merangkum", "Menyimpulkan", "Membedakan", "Mengklasifikasikan", "Menggambarkan", "Menerjemahkan", "Menginterpretasi"],
      C3_Menerapkan: ["Menggunakan", "Menghitung", "Melaksanakan", "Menyusun", "Mempraktikkan", "Mendemonstrasikan", "Memecahkan", "Mengoperasikan"],
      C4_Menganalisis: ["Menelaah", "Membandingkan", "Mengaitkan", "Memilih", "Mendiagnosis", "Menguji", "Menganalisis", "Mengoreksi"],
      C5_Mengevaluasi: ["Menilai", "Memvalidasi", "Mengkritik", "Membandingkan", "Rekomendasi", "Menimbang", "Mempertahankan", "Memutuskan"],
      C6_Menciptakan: ["Menyusun", "Mendesain", "Merancang", "Mengembangkan", "Membuat", "Memformulasikan", "Menciptakan", "Mengonstruksi"]
    },
    settings: [
      { id: "set-1", key: "app_title", value: "SaHaJa - Penyusun ATP Kurikulum Merdeka AI", description: "Nama aplikasi di header" },
      { id: "set-2", key: "auto_save_interval_seconds", value: "3", description: "Interval auto save di frontend" },
    ]
  };
};

// Database state
let dbData = getInitialDb();

// Load from disk if available
const loadDb = () => {
  try {
    if (fs.existsSync(DB_PATH)) {
      const content = fs.readFileSync(DB_PATH, "utf-8");
      dbData = JSON.parse(content);
    } else {
      saveDb();
    }
  } catch (error) {
    console.error("Failed to load local DB, using defaults:", error);
  }
};

const saveDb = () => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(dbData, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save local DB:", error);
  }
};

loadDb();

// Express JSON body parser
app.use(express.json({ limit: "20mb" }));

// GET endpoint to retrieve complete DB state (for frontend sync)
app.get("/api/db", (req, res) => {
  res.json(dbData);
});

// POST endpoint to sync DB state from frontend
app.post("/api/db/sync", (req, res) => {
  try {
    const incoming = req.body;
    if (incoming) {
      if (incoming.atp_documents) dbData.atp_documents = incoming.atp_documents;
      if (incoming.history_generate) dbData.history_generate = incoming.history_generate;
      if (incoming.downloads) dbData.downloads = incoming.downloads;
      if (incoming.cp_documents) dbData.cp_documents = incoming.cp_documents;
      if (incoming.users) dbData.users = incoming.users;
      if (incoming.schools) dbData.schools = incoming.schools;
      if (incoming.teachers) dbData.teachers = incoming.teachers;
      if (incoming.settings) dbData.settings = incoming.settings;
      saveDb();
      res.json({ success: true, message: "Database synchronized successfully." });
    } else {
      res.status(400).json({ error: "Missing sync payload" });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// AI ATP GENERATION ENDPOINT with Indikator Pembelajaran
app.post("/api/gemini/generate-atp", async (req, res) => {
  const startTime = Date.now();
  try {
    const {
      jenjang,
      fase,
      kelas,
      subjectName,
      semester,
      cpText,
      teacherName
    } = req.body;

    // Validation
    if (!jenjang || !fase || !kelas || !subjectName || !semester || !cpText) {
      return res.status(400).json({
        error: "Input validation failed. Harap isi semua field wajib (Jenjang, Fase, Kelas, Mata Pelajaran, Semester, dan CP)."
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not defined. Harap konfigurasi Secrets di panel AI Studio."
      });
    }

    // Initialize Gemini Client
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    // We fetch curriculum matching this request to guide the AI with correct standard hours
    const curriculumMatch = dbData.curriculum.find(
      c => c.jenjang === jenjang && c.subjectName.toLowerCase().includes(subjectName.toLowerCase())
    );
    const standardJpPerWeek = curriculumMatch ? curriculumMatch.jpPerWeek : 4;
    const totalSemesterJp = curriculumMatch ? (semester === "1 & 2" ? curriculumMatch.totalJpYear : curriculumMatch.jpSemester1) : 72;
    const systemInstruction = `Anda adalah pakar Kurikulum Merdeka (Kurikulum Nasional Indonesia), perancang pendidikan, dan ahli evaluasi Taksonomi Bloom senior.
Tugas Anda adalah menganalisis teks Capaian Pembelajaran (CP) yang diinput pengguna dan menyusun Alur Tujuan Pembelajaran (ATP) yang logis, berurutan, dan terstruktur secara rapi, KHUSUS untuk ${jenjang} ${fase} ${kelas} pada Mata Pelajaran ${subjectName} Semester ${semester}.

ATURAN UTAMA PENYUSUNAN ATP:
1. Bersihkan teks CP dari noise dan identifikasi seluruh Elemen Pembelajaran yang terkandung di dalamnya (misal: Menyimak, Membaca dan Memirsa, Berbicara dan Mempresentasikan, Menulis untuk Mapel Bahasa; atau Bilangan, Aljabar, Geometri, dll untuk Mapel Matematika). Jika CP tidak secara eksplisit membagi elemen, identifikasilah elemen-elemen standar Kurikulum Merdeka untuk mata pelajaran tersebut.
2. Untuk setiap Elemen, rumuskan serangkaian "Tujuan Pembelajaran" (TP) yang mencakup kompetensi (menggunakan Kata Kerja Operasional / KKO Taksonomi Bloom tingkat C1 sampai C6 yang sesuai perkembangan usia peserta didik) dan lingkup materi. Sesuaikan tingkat kesulitan dan kedalaman materi secara spesifik dengan karakteristik dan kemampuan kognitif peserta didik pada ${kelas} (${fase}).
3. URUTKAN Tujuan Pembelajaran secara logis-pedagogis (dari konkret ke abstrak, mudah ke sulit, atau runutan prasyarat).
4. Buatlah INDIKATOR PEMBELAJARAN (kriteria ketercapaian tujuan pembelajaran) untuk setiap TP. Anda WAJIB membuat tepat 1 indikator pembelajaran untuk setiap 2 JP alokasi waktu (alokasiWaktu) pada TP tersebut. Sebagai contoh, jika alokasiWaktu adalah 12 JP, Anda WAJIB membuat tepat 6 indikator pembelajaran. Jika alokasiWaktu adalah 8 JP, wajib ada tepat 4 indikator. Jika alokasiWaktu adalah 6 JP, wajib ada tepat 3 indikator. Jika alokasiWaktu adalah 4 JP, wajib ada tepat 2 indikator. Jika alokasiWaktu adalah 0 JP (seperti PAUD), buat minimal 2 indikator. Tuliskan indikator tersebut dalam bentuk poin-poin bernomor berurutan (misal: "1. Mengidentifikasi ...\\n2. Membedakan ...") dengan jumlah poin yang tepat setara dengan alokasiWaktu dibagi 2. Jangan pernah melanggar rasio 1 indikator per 2 JP ini!
5. Alokasikan JP (Jam Pelajaran) secara realistis dan proporsional untuk setiap Tujuan Pembelajaran sehingga akumulasi total JP-nya pas dengan Struktur Kurikulum Nasional!
   - Untuk Jenjang ${jenjang}, Mata Pelajaran "${subjectName}" Semester "${semester}", Alokasi JP standar per minggu adalah sekitar ${standardJpPerWeek} JP, dengan total per semester berkisar ${totalSemesterJp} JP.
   - Bagikan total JP ini ke seluruh Tujuan Pembelajaran yang Anda rumuskan.
   - Total JP dari seluruh TP gabungan harus mendekati atau tepat setara dengan total JP semester/tahun: ${totalSemesterJp} JP (kecuali jika PAUD yang bernilai 0 JP kaku).
6. Jangan buat TP atau indikator yang keluar dari materi CP. Tampilkan kutipan CP asal yang lengkap dan relevan untuk setiap Elemen.
7. Seluruh output harus dalam Bahasa Indonesia formal baku yang profesional dan berwibawa.

Anda harus mengembalikan data eksklusif dalam format JSON yang valid, terstruktur sesuai skema berikut tanpa teks penjelasan tambahan di luar JSON:
{
  "items": [
    {
      "elemen": "Nama Elemen (contoh: Menyimak)",
      "capaianPembelajaran": "Kutipan teks Capaian Pembelajaran lengkap yang sesuai dengan elemen ini",
      "tujuanPembelajaran": "Tujuan Pembelajaran yang menggunakan Kata Kerja Operasional (KKO) Bloom yang operasional (contoh: 'Peserta didik mampu mengidentifikasi ide pokok dari teks lisan...')",
      "indikatorPembelajaran": "1. Menyebutkan ide pokok dengan benar dari audio yang didengarkan.\\n2. Merangkum isi rekaman dialog dalam bahasa sendiri.", // Beberapa indikator terukur (minimal 2-3 poin sesuai kompleksitas & JP)
      "alokasiWaktu": 12, // Angka integer JP, misal 12. Harus proporsional. Bagi PAUD gunakan 0.
      "semester": 1 // Nilai integer semester (1 atau 2). Bagi semester yang dipilih ${semester}.
    }
  ]
}`;

    const userPrompt = `DRAFT ATP REQUISITION:
- Jenjang: ${jenjang}
- Fase: ${fase}
- Kelas: ${kelas}
- Mata Pelajaran: ${subjectName}
- Semester: ${semester}
- Kutipan CP:
${cpText}`;

    // Call Gemini with a robust retry wrapper and fallback models to handle 503/429/overload gracefully
    const generateWithRetry = async (prompt: string, instruction: string) => {
      const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
      let lastError: any = null;

      for (const model of modelsToTry) {
        let attempts = 3;
        let delay = 1000; // ms

        for (let attempt = 1; attempt <= attempts; attempt++) {
          try {
            console.log(`Menghubungi Gemini model ${model} (Percobaan ${attempt}/${attempts})...`);
            const res = await ai.models.generateContent({
              model: model,
              contents: prompt,
              config: {
                systemInstruction: instruction,
                responseMimeType: "application/json",
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    items: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          elemen: { type: Type.STRING },
                          capaianPembelajaran: { type: Type.STRING },
                          tujuanPembelajaran: { type: Type.STRING },
                          indikatorPembelajaran: { type: Type.STRING },
                          alokasiWaktu: { type: Type.INTEGER },
                          semester: { type: Type.INTEGER }
                        },
                        required: ["elemen", "capaianPembelajaran", "tujuanPembelajaran", "indikatorPembelajaran", "alokasiWaktu", "semester"]
                      }
                    }
                  },
                  required: ["items"]
                }
              }
            });
            if (res && res.text) {
              return { response: res, usedModel: model };
            }
          } catch (err: any) {
            lastError = err;
            const errMsg = err.message || String(err);
            console.warn(`Gagal memproses dengan model ${model} pada percobaan ${attempt}: ${errMsg}`);
            
            // If the model is not found/deprecated, immediately skip to the next model
            if (errMsg.includes("404") || errMsg.includes("NOT_FOUND") || errMsg.includes("no longer available")) {
              console.log(`Model ${model} tidak tersedia (404/NOT_FOUND). Melewati ke model berikutnya.`);
              break;
            }
            
            if (attempt < attempts) {
              await new Promise(resolve => setTimeout(resolve, delay));
              delay *= 2; // exponential backoff
            }
          }
        }
      }
      throw lastError || new Error("Semua percobaan dengan semua model gagal.");
    };

    const { response, usedModel } = await generateWithRetry(userPrompt, systemInstruction);

    const textOutput = response.text || "{}";
    const parsed = JSON.parse(textOutput.trim());

    // Post-process response to add numerical sequential auto-IDs and serial order numbering
    const items = (parsed.items || []).map((item: any, idx: number) => ({
      ...item,
      id: `item-${Date.now()}-${idx}`,
      no: idx + 1,
      urutan: idx + 1
    }));

    const durationMs = Date.now() - startTime;

    // Save generate history
    const historyItem = {
      id: `hist-${Date.now()}`,
      userId: "user-1",
      userName: teacherName || "Nirwan Husain, S.Pd.",
      subjectName,
      kelas,
      timestamp: new Date().toISOString(),
      modelName: usedModel,
      status: "Success" as const,
      durationMs,
    };

    dbData.history_generate.unshift(historyItem);
    saveDb();

    res.json({
      success: true,
      items,
      historyId: historyItem.id
    });

  } catch (err: any) {
    console.error("AI Generation failed:", err);
    res.status(500).json({
      error: "Pembuatan ATP AI Gagal: " + (err.message || String(err))
    });
  }
});

// START EXPRESS SERVER & MOUNT VITE MIDDLEWARE
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
