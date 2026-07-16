/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import {
  History,
  Search,
  Download,
  Trash2,
  BookOpen,
  Calendar,
  FileSpreadsheet
} from "lucide-react";
import { AtpDocument } from "../types";
import { downloadAtpDocx } from "../utils/docxGenerator";

interface RiwayatAtpViewProps {
  atpDocuments: AtpDocument[];
  onDeleteAtp: (id: string) => void;
  onEditAtp: (atp: AtpDocument) => void;
}

export default function RiwayatAtpView({
  atpDocuments,
  onDeleteAtp,
  onEditAtp
}: RiwayatAtpViewProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDocs = atpDocuments.filter((doc) => {
    const text = `${doc.title} ${doc.subjectName} ${doc.kelas} ${doc.schoolName} ${doc.teacherName}`.toLowerCase();
    return text.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6 animate-fade-in" id="riwayat-atp-workspace">
      {/* Title */}
      <div className="border-b border-slate-100 pb-5">
        <h1 className="text-2xl font-extrabold text-slate-800" id="riwayat-atp-title">
          Riwayat Penyusunan ATP
        </h1>
        <p className="text-sm text-slate-500">
          Daftar dokumen Alur Tujuan Pembelajaran (ATP) yang telah Anda susun dan simpan.
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex items-center bg-white border border-slate-200 rounded-2xl p-2 shadow-sm max-w-md">
        <Search className="h-5 w-5 text-slate-400 ml-2" />
        <input
          type="text"
          placeholder="Cari mata pelajaran, kelas, atau sekolah..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-2 pr-4 py-2 text-xs bg-transparent border-none outline-none text-slate-700"
        />
      </div>

      {/* History List or Empty state */}
      {filteredDocs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-slate-400 shadow-sm">
            <History className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-700 text-sm">Tidak Ada Dokumen</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {searchQuery
                ? "Tidak menemukan dokumen ATP yang cocok dengan kata kunci pencarian Anda."
                : "Belum ada dokumen ATP yang dibuat. Silakan menuju menu 'Buat ATP Baru' untuk memulainya."}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="riwayat-grid">
          {filteredDocs.map((doc) => {
            const jpSum = doc.items.reduce((sum, item) => sum + (item.alokasiWaktu || 0), 0);
            return (
              <div
                key={doc.id}
                className="bg-white border border-slate-200/80 rounded-3xl p-5 hover:shadow-lg hover:border-blue-200 transition-all duration-200 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl shrink-0">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full">
                      <Calendar className="h-3 w-3" />
                      {new Date(doc.updatedAt).toLocaleDateString("id-ID")}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-extrabold text-slate-800 text-sm leading-tight hover:text-blue-600 transition cursor-pointer" onClick={() => onEditAtp(doc)}>
                      {doc.title}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-medium">
                      {doc.teacherName} • {doc.schoolName}
                    </p>
                  </div>

                  {/* Badges details */}
                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-bold">
                      {doc.jenjang} / {doc.kelas}
                    </span>
                    <span className="bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-lg font-bold">
                      Semester {doc.semester}
                    </span>
                    <span className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-lg font-bold">
                      {jpSum} JP Total
                    </span>
                  </div>
                </div>

                {/* Footer Action buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onEditAtp(doc)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100/60 px-3.5 py-2 rounded-xl transition"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    Sunting Visual
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => downloadAtpDocx(doc)}
                      className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-800 transition"
                      title="Download Word (.docx)"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDeleteAtp(doc.id)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 rounded-xl text-rose-500 hover:text-rose-700 transition"
                      title="Hapus Dokumen"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
