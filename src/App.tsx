/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import BuatAtpView from "./components/BuatAtpView";
import RiwayatAtpView from "./components/RiwayatAtpView";
import PengaturanView from "./components/PengaturanView";
import ProfilView from "./components/ProfilView";
import { AtpDocument, HistoryGenerate, Subject } from "./types";
import { BookOpenCheck, Settings as SettingsIcon, LogOut } from "lucide-react";
import LoginView from "./components/LoginView";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("sahaja_auth_session") === "true";
  });
  const [activeView, setActiveView] = useState<string>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  // DB Sync States
  const [users, setUsers] = useState<any[]>([]);
  const [schools, setSchools] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [cpDocuments, setCpDocuments] = useState<any[]>([]);
  const [atpDocuments, setAtpDocuments] = useState<AtpDocument[]>([]);
  const [historyGenerate, setHistoryGenerate] = useState<HistoryGenerate[]>([]);
  const [downloads, setDownloads] = useState<any[]>([]);
  const [bloomKko, setBloomKko] = useState<Record<string, string[]>>({});
  const [settings, setSettings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load complete DB on mount
  useEffect(() => {
    fetchDb();
  }, []);

  const fetchDb = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/db");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setSchools(data.schools || []);
        setTeachers(data.teachers || []);
        setSubjects(data.subjects || []);
        setCpDocuments(data.cp_documents || []);
        setAtpDocuments(data.atp_documents || []);
        setHistoryGenerate(data.history_generate || []);
        setDownloads(data.downloads || []);
        setBloomKko(data.bloomKko || {});
        setSettings(data.settings || []);
      }
    } catch (err) {
      console.error("Gagal memuat database dari server:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Synchronize state changes to server-side db.json
  const syncWithServer = async (updatedData: {
    users?: any[];
    schools?: any[];
    teachers?: any[];
    cp_documents?: any[];
    atp_documents?: AtpDocument[];
    history_generate?: HistoryGenerate[];
    downloads?: any[];
    settings?: any[];
  }) => {
    try {
      await fetch("/api/db/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });
    } catch (err) {
      console.error("Gagal sinkronisasi data ke server:", err);
    }
  };

  // 1. Save or Update ATP document
  const handleSaveAtp = (atp: AtpDocument) => {
    setAtpDocuments((prev) => {
      const exists = prev.find((doc) => doc.id === atp.id);
      let updated;
      if (exists) {
        updated = prev.map((doc) => (doc.id === atp.id ? atp : doc));
      } else {
        updated = [atp, ...prev];
      }
      syncWithServer({ atp_documents: updated });
      return updated;
    });

    // Also reload history generation to show latest statistics
    fetchDb();
  };

  // 2. Delete ATP document
  const handleDeleteAtp = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus dokumen ATP ini secara permanen?")) {
      setAtpDocuments((prev) => {
        const updated = prev.filter((doc) => doc.id !== id);
        syncWithServer({ atp_documents: updated });
        return updated;
      });
    }
  };

  // 3. Edit ATP (redirects to editor with pre-filled document)
  const [selectedAtpToEdit, setSelectedAtpToEdit] = useState<AtpDocument | null>(null);
  const handleEditAtp = (atp: AtpDocument) => {
    // We can't directly load editor unless we put state in BuatAtpView.
    // Instead, let's navigate to buat-atp view and we'll handle setting the initial editor state.
    // Let's implement a clean redirection by updating the activeView and carrying over state
    setSelectedAtpToEdit(atp);
    setActiveView("buat-atp");
  };

  // 4. Save CP draft
  const handleSaveCp = (cp: any) => {
    setCpDocuments((prev) => {
      const exists = prev.find((doc) => doc.id === cp.id);
      let updated;
      if (exists) {
        updated = prev.map((doc) => (doc.id === cp.id ? cp : doc));
      } else {
        updated = [cp, ...prev];
      }
      syncWithServer({ cp_documents: updated });
      return updated;
    });
  };

  // 5. Save Settings
  const handleSaveSettings = (updatedSettings: any[]) => {
    setSettings(updatedSettings);
    syncWithServer({ settings: updatedSettings });
  };

  // 6. Save Profile
  const handleSaveProfile = (school: any, teacher: any) => {
    const updatedSchools = [school];
    const updatedTeachers = [teacher];
    setSchools(updatedSchools);
    setTeachers(updatedTeachers);
    syncWithServer({ schools: updatedSchools, teachers: updatedTeachers });
  };

  // Get current app title from settings
  const appTitleSetting = settings.find((s) => s.key === "app_title");
  const appTitle = appTitleSetting ? appTitleSetting.value : "SaHaJa - Penyusun ATP Kurikulum Merdeka AI";

  const userEmail = users[0]?.email || "nirwanh52@gmail.com";

  const handleLogout = () => {
    localStorage.removeItem("sahaja_auth_session");
    setIsAuthenticated(false);
  };

  const getInitials = (name: string) => {
    if (!name) return "NH";
    const parts = name.split(" ");
    const initials = parts
      .filter(p => p && !p.includes(".") && !p.includes(","))
      .map(p => p[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
    return initials || "NH";
  };

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex bg-slate-50 min-h-screen font-sans text-slate-800" id="app-root">
      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-white/80 z-50 flex items-center justify-center">
          <div className="text-center space-y-3">
            <BookOpenCheck className="h-10 w-10 text-blue-600 animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-500">Memuat Sistem Kurikulum Merdeka...</p>
          </div>
        </div>
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        activeView={activeView}
        setActiveView={(view) => {
          setActiveView(view);
          setSelectedAtpToEdit(null); // Clear active editing document when toggling tabs
        }}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        userEmail={userEmail}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Header Bar */}
        <header className="bg-white border-b border-slate-200/80 h-16 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <BookOpenCheck className="h-5 w-5 text-blue-600 md:hidden" />
            <h1 className="text-sm font-extrabold text-slate-700 tracking-tight" id="header-app-title">
              {appTitle}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8.5 h-8.5 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center font-bold text-xs text-blue-700">
                {getInitials(teachers[0]?.name || "Nirwan Husain, S.Pd.")}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-[11px] font-extrabold text-slate-700 leading-none">
                  {teachers[0]?.name || "Nirwan Husain, S.Pd."}
                </span>
                <span className="text-[9px] text-slate-400 font-medium">
                  {schools[0]?.name || "SD Negeri 04 Buntulia"}
                </span>
              </div>
            </div>
            <button
              onClick={() => setActiveView("pengaturan")}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              title="Pengaturan Aplikasi"
            >
              <SettingsIcon className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 transition"
              title="Keluar / Logout"
              id="logout-btn"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </header>

        {/* Dynamic Scrollable Body View */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {activeView === "dashboard" && (
              <DashboardView
                schools={schools}
                teachers={teachers}
                atpDocuments={atpDocuments}
                historyGenerate={historyGenerate}
                bloomKko={bloomKko}
                setActiveView={setActiveView}
              />
            )}

            {activeView === "buat-atp" && (
              <BuatAtpView
                schools={schools}
                teachers={teachers}
                subjects={subjects}
                cpDocuments={cpDocuments}
                onSaveAtp={handleSaveAtp}
                onSaveCp={handleSaveCp}
              />
            )}

            {activeView === "riwayat-atp" && (
              <RiwayatAtpView
                atpDocuments={atpDocuments}
                onDeleteAtp={handleDeleteAtp}
                onEditAtp={handleEditAtp}
              />
            )}

            {activeView === "pengaturan" && (
              <PengaturanView
                settings={settings}
                onSaveSettings={handleSaveSettings}
              />
            )}

            {activeView === "profil" && (
              <ProfilView
                schools={schools}
                teachers={teachers}
                onSaveProfile={handleSaveProfile}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
