/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import {
  Settings,
  Save,
  CheckCircle2,
  Info,
  ShieldCheck
} from "lucide-react";

interface PengaturanViewProps {
  settings: any[];
  onSaveSettings: (settings: any[]) => void;
}

export default function PengaturanView({
  settings,
  onSaveSettings
}: PengaturanViewProps) {
  const [appTitle, setAppTitle] = useState(
    settings.find((s) => s.key === "app_title")?.value || "SaHaJa - Penyusun ATP Kurikulum Merdeka AI"
  );
  const [autoSave, setAutoSave] = useState(
    settings.find((s) => s.key === "auto_save_interval_seconds")?.value || "3"
  );
  const [showStatus, setShowStatus] = useState(false);

  const handleSave = () => {
    const updated = [
      { id: "set-1", key: "app_title", value: appTitle, description: "Nama aplikasi di header" },
      { id: "set-2", key: "auto_save_interval_seconds", value: autoSave, description: "Interval auto save di frontend" },
    ];
    onSaveSettings(updated);
    setShowStatus(true);
    setTimeout(() => setShowStatus(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl animate-fade-in" id="settings-workspace">
      {/* Title */}
      <div className="border-b border-slate-100 pb-5">
        <h1 className="text-2xl font-extrabold text-slate-800" id="settings-title">
          Pengaturan Aplikasi
        </h1>
        <p className="text-sm text-slate-500">
          Konfigurasi preferensi global dan sinkronisasi data sistem.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Settings className="h-5 w-5 text-blue-600" />
          Konfigurasi Umum
        </h2>

        <div className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-bold text-slate-600">Judul Aplikasi Utama</label>
            <input
              type="text"
              value={appTitle}
              onChange={(e) => setAppTitle(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            />
            <p className="text-[10px] text-slate-400">
              Judul utama yang akan ditampilkan pada bilah atas workspace pendidik Anda.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-600">Interval Simpan Otomatis (Detik)</label>
            <select
              value={autoSave}
              onChange={(e) => setAutoSave(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            >
              <option value="1">1 Detik</option>
              <option value="3">3 Detik (Rekomendasi)</option>
              <option value="5">5 Detik</option>
              <option value="10">10 Detik</option>
            </select>
            <p className="text-[10px] text-slate-400">
              Durasi tunggu perubahan pada editor teks CP dan tabel ATP sebelum dikirim ke database cloud lokal.
            </p>
          </div>
        </div>

        <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-[11px] text-blue-700 leading-relaxed">
            <strong>Informasi Sinkronisasi Instan:</strong> Perubahan di atas disimpan secara lokal di sandbox runtime container, memastikan privasi data Anda terjamin sepenuhnya tanpa kebocoran ke server luar selain Google Gemini.
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          {showStatus ? (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              Pengaturan berhasil disimpan!
            </span>
          ) : (
            <span />
          )}

          <button
            onClick={handleSave}
            id="save-settings-btn"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition active:scale-95"
          >
            <Save className="h-4 w-4" />
            Simpan Pengaturan
          </button>
        </div>
      </div>

      {/* API Key Status Guard card */}
      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          Kredensial & Keamanan API
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Kunci API Google Gemini Anda dilindungi sepenuhnya di server-side backend. Browser klien Anda tidak dapat melihat kunci rahasia tersebut, memenuhi standar keamanan data OWASP.
        </p>
      </div>
    </div>
  );
}
