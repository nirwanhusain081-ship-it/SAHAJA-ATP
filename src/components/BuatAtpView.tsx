/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Upload,
  Brain,
  Sparkles,
  Download,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { AtpDocument, AtpItem } from "../types";
import { downloadAtpDocx } from "../utils/docxGenerator";

interface BuatAtpViewProps {
  schools: any[];
  teachers: any[];
  subjects: any[];
  cpDocuments: any[];
  onSaveAtp: (atp: AtpDocument) => void;
  onSaveCp: (cp: any) => void;
}

export default function BuatAtpView({
  schools,
  teachers,
  subjects,
  cpDocuments,
  onSaveAtp,
  onSaveCp
}: BuatAtpViewProps) {
  // 1. Initial State Setup
  const defaultSchool = schools[0] || { name: "SD Negeri 04 Buntulia", npsn: "40501838" };
  const defaultTeacher = teachers[0] || { name: "Nirwan Husain, S.Pd.", nip: "198908202024212050" };

  const [schoolName, setSchoolName] = useState(defaultSchool.name);
  const [npsn, setNpsn] = useState(defaultSchool.npsn);
  const [teacherName, setTeacherName] = useState(defaultTeacher.name);
  const [nip, setNip] = useState(defaultTeacher.nip || "");
  
  const [jenjang, setJenjang] = useState<"PAUD" | "SD" | "SMP">("SMP");
  const [fase, setFase] = useState<string>("Fase D");
  const [kelas, setKelas] = useState<string>("Kelas 7");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [subjectName, setSubjectName] = useState<string>("Bahasa Indonesia");
  const [semester, setSemester] = useState<string>("1");
  const [schoolYear, setSchoolYear] = useState<string>("2026/2027");

  // CP Input
  const [cpInputMethod, setCpInputMethod] = useState<"paste" | "upload">("paste");
  const [cpText, setCpText] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");

  // Generation status
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [progressStatus, setProgressStatus] = useState<string>("");

  // Editor State
  const [generatedAtp, setGeneratedAtp] = useState<AtpDocument | null>(null);
  const [editingItems, setEditingItems] = useState<AtpItem[]>([]);
  const [saveStatus, setSaveStatus] = useState<"Saved" | "Saving" | "Error" | "">("");

  // For Textarea Auto-Resize
  const cpTextareaRef = useRef<HTMLTextAreaElement>(null);

  // 2. Adaptive Option Adjustments based on Jenjang
  useEffect(() => {
    if (jenjang === "PAUD") {
      setFase("Fondasi");
      setKelas("TK A");
      setSubjectName("Pendidikan Anak Usia Dini (Fondasi)");
    } else if (jenjang === "SD") {
      setFase("Fase A");
      setKelas("Kelas 1");
      const sdSubjects = subjects.filter(s => s.jenjang === "SD");
      if (sdSubjects.length > 0) {
        setSubjectName(sdSubjects[0].name);
        setSelectedSubjectId(sdSubjects[0].id);
      }
    } else if (jenjang === "SMP") {
      setFase("Fase D");
      setKelas("Kelas 7");
      const smpSubjects = subjects.filter(s => s.jenjang === "SMP");
      if (smpSubjects.length > 0) {
        setSubjectName(smpSubjects[0].name);
        setSelectedSubjectId(smpSubjects[0].id);
      }
    }
  }, [jenjang]);

  // Handle preset CPs auto-fill if user selects a subject
  useEffect(() => {
    // If there is pre-populated CP that matches this jenjang and subject, fill it
    const matchedCp = cpDocuments.find(
      (cp) =>
        cp.jenjang === jenjang &&
        cp.subjectName.toLowerCase() === subjectName.toLowerCase() &&
        (jenjang === "PAUD" || cp.fase === fase)
    );
    if (matchedCp) {
      setCpText(matchedCp.content);
    } else {
      setCpText("");
    }
  }, [jenjang, fase, subjectName]);

  // Auto-resize textarea
  useEffect(() => {
    if (cpTextareaRef.current) {
      cpTextareaRef.current.style.height = "auto";
      cpTextareaRef.current.style.height = `${Math.max(300, cpTextareaRef.current.scrollHeight)}px`;
    }
  }, [cpText, cpInputMethod]);

  // CP Autosave every 3 seconds during text edits
  useEffect(() => {
    if (cpText.trim().length > 50) {
      const timer = setTimeout(() => {
        const cpDoc = {
          id: `cp-usr-${Date.now()}`,
          title: `CP ${subjectName} ${fase} - Auto Save`,
          content: cpText,
          subjectName,
          jenjang,
          fase,
          kelas,
          updatedAt: new Date().toISOString(),
        };
        onSaveCp(cpDoc);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [cpText]);

  // ATP Editor Autosave every 3 seconds when ATP items change
  useEffect(() => {
    if (generatedAtp && editingItems.length > 0) {
      setSaveStatus("Saving");
      const timer = setTimeout(() => {
        const updatedAtp: AtpDocument = {
          ...generatedAtp,
          items: editingItems,
          updatedAt: new Date().toISOString(),
        };
        setGeneratedAtp(updatedAtp);
        onSaveAtp(updatedAtp);
        setSaveStatus("Saved");
        setTimeout(() => setSaveStatus(""), 2000);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [editingItems]);

  // 3. Handle File Upload (TXT parsing directly)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setUploadError("");

    if (file.type !== "text/plain" && !file.name.endsWith(".txt")) {
      setUploadError("Dalam iFrame sandbox ini, harap gunakan file berformat Teks (.txt) untuk hasil penguraian dokumen instan yang paling stabil.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        setCpText(text);
        setCpInputMethod("paste");
      } else {
        setUploadError("Gagal membaca isi dokumen atau file kosong.");
      }
    };
    reader.onerror = () => {
      setUploadError("Gagal membaca dokumen.");
    };
    reader.readAsText(file);
  };

  // 4. Trigger AI Generation Action
  const handleGenerateAtp = async () => {
    // Validations
    if (!schoolName.trim()) return alert("Nama Sekolah wajib diisi.");
    if (!teacherName.trim()) return alert("Nama Guru wajib diisi.");
    if (!cpText.trim() || cpText.trim().length < 30) {
      return alert("Capaian Pembelajaran (CP) tidak boleh kosong dan harus berisi teks analisis minimal 30 karakter.");
    }

    setIsGenerating(true);
    setProgressPercent(10);
    setProgressStatus("Menghubungkan ke API Gemini...");

    // Staggered visualization animation
    const progressInterval = setInterval(() => {
      setProgressPercent((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        if (prev < 40) {
          setProgressStatus("Mengurai elemen Capaian Pembelajaran...");
          return prev + 10;
        } else if (prev < 70) {
          setProgressStatus("Merumuskan Tujuan Pembelajaran (TP) berbasis KKO Bloom...");
          return prev + 5;
        } else {
          setProgressStatus("Menyusun indikator pembelajaran ganda per TP & membagi JP...");
          return prev + 2;
        }
      });
    }, 450);

    try {
      const response = await fetch("/api/gemini/generate-atp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenjang,
          fase,
          kelas,
          subjectName,
          semester,
          cpText,
          teacherName,
        }),
      });

      const data = await response.json();
      clearInterval(progressInterval);

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Gagal menghubungi Gemini AI.");
      }

      setProgressPercent(100);
      setProgressStatus("Dokumen ATP & Indikator Sukses Disusun!");

      const newAtpDoc: AtpDocument = {
        id: `atp-${Date.now()}`,
        title: `ATP ${subjectName} ${kelas} - ${schoolYear}`,
        teacherId: "teacher-1",
        teacherName,
        nip,
        schoolId: "school-1",
        schoolName,
        npsn,
        subjectId: selectedSubjectId || "sub-custom",
        subjectName,
        jenjang,
        fase,
        kelas,
        semester,
        schoolYear,
        items: data.items,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Set state
      setGeneratedAtp(newAtpDoc);
      setEditingItems(data.items);
      onSaveAtp(newAtpDoc);

      // AUTOMATIC WORD DOWNLOAD IMMEDIATELY!
      setTimeout(async () => {
        setIsGenerating(false);
        // Automatic download
        await downloadAtpDocx(newAtpDoc);
      }, 800);

    } catch (err: any) {
      clearInterval(progressInterval);
      setIsGenerating(false);
      alert(err.message || "Terjadi kesalahan koneksi saat mengurai dokumen.");
    }
  };

  // 5. EDITOR TABLE ACTIONS
  const handleItemChange = (itemId: string, field: keyof AtpItem, value: any) => {
    setEditingItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, [field]: value } : item))
    );
  };

  const handleAddRow = (index: number) => {
    const baseItem = editingItems[index];
    const newItem: AtpItem = {
      id: `item-${Date.now()}`,
      no: editingItems.length + 1,
      elemen: baseItem ? baseItem.elemen : "Elemen Baru",
      capaianPembelajaran: baseItem ? baseItem.capaianPembelajaran : cpText.slice(0, 100) + "...",
      tujuanPembelajaran: "Peserta didik mampu [KKO Bloom] [Lingkup Materi] secara mandiri.",
      indikatorPembelajaran: "1. Menyebutkan langkah awal kompetensi.\n2. Mendemonstrasikan kompetensi utama secara terukur.",
      alokasiWaktu: jenjang === "PAUD" ? 0 : 4,
      semester: semester === "1 & 2" ? 1 : Number(semester) as 1 | 2,
      urutan: index + 1.5,
    };

    const updated = [...editingItems, newItem]
      .sort((a, b) => a.urutan - b.urutan)
      .map((item, idx) => ({ ...item, no: idx + 1, urutan: idx + 1 }));

    setEditingItems(updated);
  };

  const handleDeleteRow = (itemId: string) => {
    if (editingItems.length <= 1) {
      alert("Tabel ATP harus menyisakan minimal satu Tujuan Pembelajaran.");
      return;
    }
    const updated = editingItems
      .filter((item) => item.id !== itemId)
      .map((item, idx) => ({ ...item, no: idx + 1, urutan: idx + 1 }));
    setEditingItems(updated);
  };

  const handleMoveRow = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === editingItems.length - 1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const updated = [...editingItems];
    
    // Swap
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    // Reset sequences
    const reordered = updated.map((item, idx) => ({
      ...item,
      no: idx + 1,
      urutan: idx + 1,
    }));

    setEditingItems(reordered);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="buat-atp-workspace">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800" id="buat-atp-title">
            Susun Alur Tujuan Pembelajaran (ATP)
          </h1>
          <p className="text-sm text-slate-500">
            Formulir perancangan dokumen kurikulum otomatis dengan Indikator Pembelajaran terstruktur.
          </p>
        </div>
        {generatedAtp && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-400">
              {saveStatus === "Saving" && "Menyimpan perubahan..."}
              {saveStatus === "Saved" && "Perubahan disimpan otomatis!"}
            </span>
            <button
              onClick={() => downloadAtpDocx(generatedAtp)}
              id="editor-manual-download-btn"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-md transition animate-pulse-once"
            >
              <Download className="h-4 w-4" />
              Download Word (.docx)
            </button>
          </div>
        )}
      </div>

      {/* Editor Screen vs Form Intake */}
      {generatedAtp ? (
        /* ================= ATP EDITOR WORKSPACE ================= */
        <div className="space-y-6" id="visual-atp-editor">
          {/* Header Metadata Info */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800">Pratinjau & Penyuntingan Tabel ATP + Indikator</h2>
              <button
                onClick={() => setGeneratedAtp(null)}
                id="back-to-intake-btn"
                className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 hover:bg-slate-100 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Buat Ulang / Ganti CP
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>
                <span className="text-slate-400 block font-medium">Sekolah / NPSN</span>
                <span className="font-bold text-slate-700">{schoolName} ({npsn})</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Guru Pengampu</span>
                <span className="font-bold text-slate-700">{teacherName}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Fase / Kelas / Mapel</span>
                <span className="font-bold text-slate-700">{fase} - {kelas} / {subjectName}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Semester / Tahun Pelajaran</span>
                <span className="font-bold text-slate-700">Semester {semester} / TP {schoolYear}</span>
              </div>
            </div>
          </div>

          {/* Interactive ATP Table */}
          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse" id="atp-edit-table">
                <thead>
                  <tr className="bg-blue-600 text-white text-[11px] font-semibold uppercase tracking-wider">
                    <th className="py-4 px-3 text-center w-10">No</th>
                    <th className="py-4 px-4 w-40">Elemen</th>
                    <th className="py-4 px-4 w-60">Capaian Pembelajaran (CP)</th>
                    <th className="py-4 px-4 w-72">Tujuan Pembelajaran (TP)</th>
                    <th className="py-4 px-4">Indikator Pembelajaran (Ganda per TP)</th>
                    <th className="py-4 px-4 w-24 text-center">Alokasi</th>
                    <th className="py-4 px-3 text-center w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {editingItems.map((item, index) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition">
                      {/* No */}
                      <td className="py-3 px-3 text-center font-bold text-slate-400">{index + 1}</td>

                      {/* Elemen */}
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={item.elemen}
                          onChange={(e) => handleItemChange(item.id, "elemen", e.target.value)}
                          className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white focus:ring-1 focus:ring-blue-500 border border-slate-200/60 rounded-xl p-2 font-bold text-slate-700 outline-none transition"
                        />
                      </td>

                      {/* Capaian Pembelajaran */}
                      <td className="py-3 px-4">
                        <textarea
                          value={item.capaianPembelajaran}
                          onChange={(e) => handleItemChange(item.id, "capaianPembelajaran", e.target.value)}
                          className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white focus:ring-1 focus:ring-blue-500 border border-slate-200/60 rounded-xl p-2 text-slate-600 leading-relaxed outline-none transition resize-none h-24 font-mono text-[10px]"
                        />
                      </td>

                      {/* Tujuan Pembelajaran */}
                      <td className="py-3 px-4">
                        <textarea
                          value={item.tujuanPembelajaran}
                          onChange={(e) => handleItemChange(item.id, "tujuanPembelajaran", e.target.value)}
                          className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white focus:ring-1 focus:ring-blue-500 border border-slate-200/60 rounded-xl p-2 text-slate-700 leading-relaxed outline-none transition resize-none h-24"
                        />
                      </td>

                      {/* Indikator Pembelajaran */}
                      <td className="py-3 px-4">
                        <textarea
                          value={item.indikatorPembelajaran}
                          onChange={(e) => handleItemChange(item.id, "indikatorPembelajaran", e.target.value)}
                          placeholder="Contoh:\n1. Menyebutkan...\n2. Menjelaskan..."
                          className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white focus:ring-1 focus:ring-indigo-500 border border-slate-200/60 rounded-xl p-2 text-slate-700 leading-relaxed outline-none transition resize-none h-24 font-medium"
                        />
                      </td>

                      {/* Alokasi Waktu */}
                      <td className="py-3 px-4 text-center">
                        {jenjang === "PAUD" ? (
                          <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-1.5 rounded-lg font-bold block">
                            Tematik
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1 justify-center w-20">
                            <input
                              type="number"
                              value={item.alokasiWaktu}
                              onChange={(e) => handleItemChange(item.id, "alokasiWaktu", parseInt(e.target.value) || 0)}
                              className="w-8 text-center bg-transparent font-bold text-slate-700 outline-none border-none text-xs"
                              min="0"
                            />
                            <span className="text-[10px] font-bold text-slate-400">JP</span>
                          </div>
                        )}
                      </td>

                      {/* Reorder Arrows & Delete Button */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleMoveRow(index, "up")}
                            disabled={index === 0}
                            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30 disabled:pointer-events-none transition"
                            title="Pindahkan Ke Atas"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleMoveRow(index, "down")}
                            disabled={index === editingItems.length - 1}
                            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30 disabled:pointer-events-none transition"
                            title="Pindahkan Ke Bawah"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleAddRow(index)}
                            className="p-1 rounded-lg text-blue-500 hover:bg-blue-50 transition"
                            title="Sisipkan Baris Baru"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRow(item.id)}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                            title="Hapus Baris"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ================= ATP INTAKE FORM ================= */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="intake-form-grid">
          {/* Form Fields: School & Teacher Metadata */}
          <div className="lg:col-span-1 bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-6">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sparkles className="h-4 w-4 text-blue-600" />
              Identitas & Penugasan
            </h2>

            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-600">Nama Sekolah</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="e.g. SD Negeri 04 Buntulia"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600">NPSN Sekolah</label>
                <input
                  type="text"
                  value={npsn}
                  onChange={(e) => setNpsn(e.target.value)}
                  placeholder="e.g. 40501838"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600">Nama Guru Pengampu</label>
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="e.g. Nirwan Husain, S.Pd."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600">NIP Guru</label>
                <input
                  type="text"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  placeholder="e.g. 198908202024212050"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>

              {/* Grid selectors */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600">Jenjang</label>
                  <select
                    value={jenjang}
                    onChange={(e) => setJenjang(e.target.value as any)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  >
                    <option value="PAUD">PAUD</option>
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  >
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                    <option value="1 & 2">Semester 1 & 2</option>
                  </select>
                </div>
              </div>

              {/* Fase Adjusting Selector */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600">Pilihan Fase</label>
                  {jenjang === "PAUD" ? (
                    <select
                      value={fase}
                      disabled
                      className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl outline-none text-slate-500"
                    >
                      <option value="Fondasi">Fondasi</option>
                    </select>
                  ) : jenjang === "SD" ? (
                    <select
                      value={fase}
                      onChange={(e) => {
                        const newFase = e.target.value;
                        setFase(newFase);
                        if (newFase === "Fase A") setKelas("Kelas 1");
                        if (newFase === "Fase B") setKelas("Kelas 3");
                        if (newFase === "Fase C") setKelas("Kelas 5");
                      }}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                    >
                      <option value="Fase A">Fase A (Kelas 1-2)</option>
                      <option value="Fase B">Fase B (Kelas 3-4)</option>
                      <option value="Fase C">Fase C (Kelas 5-6)</option>
                    </select>
                  ) : (
                    <select
                      value={fase}
                      disabled
                      className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl outline-none text-slate-500"
                    >
                      <option value="Fase D">Fase D (Kelas 7-9)</option>
                    </select>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600">Pilihan Kelas</label>
                  {jenjang === "PAUD" ? (
                    <select
                      value={kelas}
                      onChange={(e) => setKelas(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                    >
                      <option value="Kelompok Bermain">Kelompok Bermain</option>
                      <option value="TK A">TK A</option>
                      <option value="TK B">TK B</option>
                    </select>
                  ) : jenjang === "SD" ? (
                    <select
                      value={kelas}
                      onChange={(e) => setKelas(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                    >
                      {fase === "Fase A" && (
                        <>
                          <option value="Kelas 1">Kelas 1</option>
                          <option value="Kelas 2">Kelas 2</option>
                        </>
                      )}
                      {fase === "Fase B" && (
                        <>
                          <option value="Kelas 3">Kelas 3</option>
                          <option value="Kelas 4">Kelas 4</option>
                        </>
                      )}
                      {fase === "Fase C" && (
                        <>
                          <option value="Kelas 5">Kelas 5</option>
                          <option value="Kelas 6">Kelas 6</option>
                        </>
                      )}
                    </select>
                  ) : (
                    <select
                      value={kelas}
                      onChange={(e) => setKelas(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                    >
                      <option value="Kelas 7">Kelas 7</option>
                      <option value="Kelas 8">Kelas 8</option>
                      <option value="Kelas 9">Kelas 9</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600">Mata Pelajaran</label>
                  <select
                    value={subjectName}
                    onChange={(e) => {
                      setSubjectName(e.target.value);
                      const subjObj = subjects.find(s => s.name === e.target.value);
                      if (subjObj) setSelectedSubjectId(subjObj.id);
                    }}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  >
                    {subjects
                      .filter((s) => s.jenjang === jenjang)
                      .map((sub) => (
                        <option key={sub.id} value={sub.name}>
                          {sub.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-600">Tahun Pelajaran</label>
                  <input
                    type="text"
                    value={schoolYear}
                    onChange={(e) => setSchoolYear(e.target.value)}
                    placeholder="e.g. 2026/2027"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CP Input Area (Method Tabs) */}
          <div className="lg:col-span-2 bg-white border border-slate-200 p-6 rounded-3xl shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-5 flex-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  Isi Capaian Pembelajaran (CP)
                </h2>

                <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                  <button
                    onClick={() => setCpInputMethod("paste")}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      cpInputMethod === "paste" ? "bg-white text-slate-800 shadow" : "text-slate-500"
                    }`}
                  >
                    Tempel Teks CP
                  </button>
                  <button
                    onClick={() => setCpInputMethod("upload")}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      cpInputMethod === "upload" ? "bg-white text-slate-800 shadow" : "text-slate-500"
                    }`}
                  >
                    Unggah Dokumen (.txt)
                  </button>
                </div>
              </div>

              {cpInputMethod === "paste" ? (
                /* Method 1: Textarea Paste CP */
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400">
                    * Tempel teks Capaian Pembelajaran (CP) resmi. Sistem akan menganalisis kompleksitas materi untuk menyusun TP serta indikator ganda per TP secara instan.
                  </p>
                  <textarea
                    ref={cpTextareaRef}
                    value={cpText}
                    onChange={(e) => setCpText(e.target.value)}
                    placeholder="Masukkan teks Capaian Pembelajaran (CP) di sini secara lengkap..."
                    id="cp-textarea-input"
                    className="w-full p-4 bg-slate-50 hover:bg-slate-50/70 border border-slate-200 rounded-2xl text-xs text-slate-700 font-mono leading-relaxed outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition h-96 overflow-y-auto"
                  />
                </div>
              ) : (
                /* Method 2: File Upload */
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 hover:border-blue-400/80 transition flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="bg-slate-50 text-slate-500 p-4 rounded-full border border-slate-100 shadow-sm">
                    <Upload className="h-6 w-6 text-slate-400" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-700">Pilih dokumen Capaian Pembelajaran</h3>
                    <p className="text-[10px] text-slate-400 max-w-sm">
                      Mendukung dokumen berbasis teks (.txt). File yang dipilih akan dibaca dan disalin langsung ke draf draf visual Anda secara instan.
                    </p>
                  </div>

                  <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md inline-flex items-center gap-2 transition active:scale-95">
                    Pilih File
                    <input
                      type="file"
                      accept=".txt"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {fileName && (
                    <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                      {fileName}
                    </div>
                  )}

                  {uploadError && (
                    <div className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-start gap-1.5 max-w-md text-left">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      {uploadError}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Trigger Buttons */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-mono italic">
                {cpText.trim().length > 0 ? "✓ CP tersimpan" : "Aplikasi Auto Save setiap 3 detik"}
              </span>

              <button
                onClick={handleGenerateAtp}
                id="generate-atp-ai-btn"
                disabled={isGenerating}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold px-6 py-3.5 rounded-xl text-xs inline-flex items-center gap-2.5 shadow-lg shadow-blue-500/20 active:scale-95 transition"
              >
                <Brain className="h-4 w-4" />
                Analisis & Susun ATP (AI)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Loader & Progress Bar Dialog Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100 text-center space-y-6 animate-scale-up">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Brain className="h-8 w-8 text-blue-600 animate-pulse" />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-800 text-base">Sedang Menyusun ATP</h3>
              <p className="text-xs text-slate-500">{progressStatus}</p>
            </div>

            {/* Progress line */}
            <div className="space-y-2">
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-400 font-mono text-right">{progressPercent}%</div>
            </div>

            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
              Harap tunggu. Begitu proses selesai, draf visual ATP Anda akan muncul di layar dan dokumen Word (.docx) resmi akan diunduh secara otomatis.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
