/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import {
  BookOpen,
  School,
  History,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Search,
  BookOpenCheck
} from "lucide-react";
import { AtpDocument, HistoryGenerate } from "../types";

interface DashboardViewProps {
  schools: any[];
  teachers: any[];
  atpDocuments: AtpDocument[];
  historyGenerate: HistoryGenerate[];
  bloomKko: Record<string, string[]>;
  setActiveView: (view: string) => void;
}

export default function DashboardView({
  schools,
  teachers,
  atpDocuments,
  historyGenerate,
  bloomKko,
  setActiveView
}: DashboardViewProps) {
  const [selectedBloomLevel, setSelectedBloomLevel] = useState<string>("C1_Mengingat");
  const [kkoSearch, setKkoSearch] = useState<string>("");

  const currentSchool = schools[0] || { name: "SD Negeri 04 Buntulia", npsn: "40501838" };
  const currentTeacher = teachers[0] || { name: "Nirwan Husain, S.Pd.", nip: "198908202024212050" };

  // Generate statistics
  const totalAtps = atpDocuments.length;
  const totalGenerations = historyGenerate.length;
  const recentHistory = historyGenerate.slice(0, 3);

  // KKO Dictionary list helper
  const levels = Object.keys(bloomKko);
  const selectedVerbs = bloomKko[selectedBloomLevel] || [];
  const filteredVerbs = selectedVerbs.filter((verb) =>
    verb.toLowerCase().includes(kkoSearch.toLowerCase())
  );

  // Example learning objective for the selected Bloom level
  const getBloomExample = (level: string) => {
    switch (level) {
      case "C1_Mengingat":
        return "Peserta didik mampu menyebutkan tokoh-tokoh utama dan latar cerita dalam teks narasi secara tepat.";
      case "C2_Memahami":
        return "Peserta didik mampu menjelaskan makna tersirat dan gagasan utama dari teks eksplanasi ilmiah.";
      case "C3_Menerapkan":
        return "Peserta didik mampu menggunakan rumus bangun datar untuk menghitung luas dan keliling objek konkret.";
      case "C4_Menganalisis":
        return "Peserta didik mampu membandingkan struktur kebahasaan antara teks eksposisi dan teks diskusi secara kritis.";
      case "C5_Mengevaluasi":
        return "Peserta didik mampu menilai efektivitas argumen yang disampaikan dalam sebuah artikel opini surat kabar.";
      case "C6_Menciptakan":
        return "Peserta didik mampu mendesain poster kampanye pelestarian lingkungan hidup berdasarkan data observasi.";
      default:
        return "Peserta didik mampu merumuskan kompetensi operasional.";
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-view">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 rounded-3xl p-8 text-white shadow-xl shadow-slate-950/20 relative overflow-hidden border border-slate-800">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 rounded-full bg-white/5 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-48 h-48 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />
        
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md text-blue-200 border border-white/10">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300 fill-yellow-300 animate-pulse" />
            Teknologi AI Generatif Terbaru
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white" id="welcome-header">
            SaHaJa - Penyusun ATP Kurikulum Merdeka AI
          </h1>
          <p className="text-slate-200 text-base leading-relaxed font-medium">
            Asisten cerdas pendidik Indonesia untuk merumuskan Tujuan Pembelajaran (TP) 
            dan Alur Tujuan Pembelajaran (ATP) serta **Indikator Pembelajaran** terukur secara otomatis, presisi, dan sesuai dengan struktur 
            kurikulum nasional dalam hitungan detik.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setActiveView("buat-atp")}
              id="dash-quick-generate-btn"
              className="bg-white text-slate-900 hover:bg-slate-100 font-bold px-6 py-3 rounded-xl inline-flex items-center gap-2.5 transition-all shadow-md active:scale-95"
            >
              Mulai Susun ATP Baru
              <ArrowRight className="h-4 w-4 stroke-[3px]" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6" id="kpi-grid">
        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex items-center gap-5">
          <div className="bg-blue-50 text-blue-700 p-3.5 rounded-xl border border-blue-100">
            <BookOpen className="h-6 w-6 stroke-[2.5px]" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Dokumen ATP</div>
            <div className="text-2xl font-black text-slate-900" id="stat-total-atps">{totalAtps}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex items-center gap-5">
          <div className="bg-green-50 text-green-700 p-3.5 rounded-xl border border-green-100">
            <History className="h-6 w-6 stroke-[2.5px]" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Riwayat Generasi</div>
            <div className="text-2xl font-black text-slate-900" id="stat-total-generations">{totalGenerations}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex items-center gap-5">
          <div className="bg-amber-50 text-amber-700 p-3.5 rounded-xl border border-amber-100">
            <School className="h-6 w-6 stroke-[2.5px]" />
          </div>
          <div className="truncate">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sekolah Terpilih</div>
            <div className="text-base font-black text-slate-900 truncate" id="stat-school-name" title={currentSchool.name}>
              {currentSchool.name}
            </div>
            <div className="text-xs font-semibold text-slate-500">NPSN: {currentSchool.npsn}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex items-center gap-5">
          <div className="bg-indigo-50 text-indigo-700 p-3.5 rounded-xl border border-indigo-100">
            <GraduationCap className="h-6 w-6 stroke-[2.5px]" />
          </div>
          <div className="truncate">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Pendidik</div>
            <div className="text-base font-black text-slate-900 truncate" id="stat-teacher-name" title={currentTeacher.name}>
              {currentTeacher.name}
            </div>
            <div className="text-xs font-semibold text-slate-500">NIP: {currentTeacher.nip || "-"}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Step-by-Step Guideline Flowchart */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-5.5 w-5.5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-800">Alur Panduan Penyusunan ATP</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
            <div className="border border-slate-100 p-5 rounded-2xl bg-slate-50/50 space-y-2 relative">
              <span className="absolute -top-3 -left-3 bg-blue-600 text-white w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shadow-md">
                1
              </span>
              <h3 className="font-bold text-slate-800 text-sm pt-1">Isi Identitas & Pilih Mata Pelajaran</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                Tentukan Jenjang, Fase, Kelas, dan Mata Pelajaran di form pembuatan. Sistem akan otomatis memuat acuan Struktur Kurikulum Nasional.
              </p>
            </div>

            <div className="border border-slate-100 p-5 rounded-2xl bg-slate-50/50 space-y-2 relative">
              <span className="absolute -top-3 -left-3 bg-blue-600 text-white w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shadow-md">
                2
              </span>
              <h3 className="font-bold text-slate-800 text-sm pt-1">Input Capaian Pembelajaran (CP)</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                Tempel salinan teks CP resmi Kemendikdasmen atau unggah dokumen pendukung (PDF/Word/TXT). Sistem akan langsung mengunggah dokumen Anda secara mandiri.
              </p>
            </div>

            <div className="border border-slate-100 p-5 rounded-2xl bg-slate-50/50 space-y-2 relative">
              <span className="absolute -top-3 -left-3 bg-blue-600 text-white w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shadow-md">
                3
              </span>
              <h3 className="font-bold text-slate-800 text-sm pt-1">Analisis Elemen, TP & Indikator (AI)</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                AI membersihkan teks CP, membagi elemen, merumuskan TP, menyusun indikator pembelajaran ganda per TP berdasarkan kompleksitas materi, dan membagi porsi Alokasi JP.
              </p>
            </div>

            <div className="border border-slate-100 p-5 rounded-2xl bg-slate-50/50 space-y-2 relative">
              <span className="absolute -top-3 -left-3 bg-blue-600 text-white w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shadow-md">
                4
              </span>
              <h3 className="font-bold text-slate-800 text-sm pt-1">Ulas, Sunting, & Download</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                Sempurnakan tabel ATP Anda langsung di editor visual (ubah urutan, edit teks, tambah/hapus TP, perbaiki indikator) dan dokumen Word (.docx) resmi diunduh secara instan!
              </p>
            </div>
          </div>

          {/* Quick Info Box */}
          <div className="bg-blue-50/50 border border-blue-100/80 rounded-2xl p-4 text-xs text-blue-700 leading-relaxed flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong>Informasi Kebijakan Kurikulum Merdeka:</strong> Penyusunan ATP ditekankan harus logis, bergradasi dari kompetensi mudah ke kompleks, serta tidak memuat pengulangan kompetensi yang sama. KKO Taksonomi Bloom (terutama C2 - C6) direkomendasikan untuk menunjukkan tingkat kedalaman pemahaman murid.
            </div>
          </div>
        </div>

        {/* Recent Generations list */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-800">Generasi Terbaru</h2>
          
          {recentHistory.length === 0 ? (
            <div className="text-center py-8 text-slate-400 space-y-2">
              <History className="h-10 w-10 mx-auto text-slate-300 stroke-1" />
              <p className="text-xs font-medium">Belum ada riwayat pembuatan ATP.</p>
            </div>
          ) : (
            <div className="space-y-3" id="recent-generations-list">
              {recentHistory.map((hist) => (
                <div
                  key={hist.id}
                  className="p-3.5 border border-slate-100 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition flex items-center justify-between"
                >
                  <div className="space-y-1 truncate pr-2">
                    <div className="text-xs font-bold text-slate-700 truncate">{hist.subjectName}</div>
                    <div className="text-[10px] text-slate-500 font-bold flex items-center gap-2">
                      <span>{hist.kelas}</span>
                      <span>•</span>
                      <span>{new Date(hist.timestamp).toLocaleDateString("id-ID")}</span>
                    </div>
                  </div>
                  <div className="text-[10px] font-semibold text-green-700 bg-green-50 border border-green-100 px-2 py-1 rounded-full shrink-0">
                    Berhasil
                  </div>
                </div>
              ))}
              <button
                onClick={() => setActiveView("riwayat-atp")}
                id="dash-view-all-history-btn"
                className="w-full text-center py-2 text-xs font-bold text-blue-600 hover:text-blue-700 transition"
              >
                Lihat Semua Riwayat
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Bloom's KKO Dictionary */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-800">Kamus Kata Kerja Operasional (KKO) Bloom</h2>
            <p className="text-xs text-slate-600 font-medium">Rujukan resmi penyusunan kalimat Tujuan Pembelajaran (TP) yang terukur.</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Cari kata kerja (misal: Menjelaskan)..."
              value={kkoSearch}
              onChange={(e) => setKkoSearch(e.target.value)}
              id="kko-search-input"
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 font-medium placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
            />
          </div>
        </div>

        {/* Bloom Levels Selectors */}
        <div className="flex flex-wrap gap-2" id="kko-tabs">
          {levels.map((level) => {
            const isActive = selectedBloomLevel === level;
            const displayLabel = level.replace("_", " - ");
            return (
              <button
                key={level}
                onClick={() => {
                  setSelectedBloomLevel(level);
                  setKkoSearch("");
                }}
                className={`px-3 py-2 text-xs font-bold rounded-xl transition-all duration-200 border ${
                  isActive
                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/25"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                {displayLabel}
              </button>
            );
          })}
        </div>

        {/* Verbs List and Example Display Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="kko-grid">
          {/* Verbs Container */}
          <div className="md:col-span-2 bg-slate-50/50 rounded-2xl p-5 border border-slate-200 min-h-[160px]">
            {filteredVerbs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-600 font-medium">
                Tidak ada kata kerja yang cocok dengan pencarian Anda.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {filteredVerbs.map((verb, idx) => (
                  <span
                    key={idx}
                    className="bg-white border border-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-800 shadow-sm"
                  >
                    {verb}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Example Box */}
          <div className="bg-gradient-to-br from-indigo-50/50 to-blue-50/50 border border-indigo-200 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="text-[10px] font-bold text-indigo-800 uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-indigo-700" />
                Contoh Kalimat TP
              </div>
              <p className="text-xs font-extrabold text-slate-900 leading-relaxed italic">
                "{getBloomExample(selectedBloomLevel)}"
              </p>
            </div>
            <div className="text-[10px] text-slate-600 font-medium leading-relaxed">
              * Kalimat Tujuan Pembelajaran harus tersusun secara operasional menggunakan satu kata kerja aktif berlingkup materi spesifik.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
