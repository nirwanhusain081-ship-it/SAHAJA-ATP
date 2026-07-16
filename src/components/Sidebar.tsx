/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  LayoutDashboard,
  FilePlus2,
  History,
  Settings,
  User,
  ChevronLeft,
  ChevronRight,
  GraduationCap
} from "lucide-react";

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  userEmail: string;
}

export default function Sidebar({
  activeView,
  setActiveView,
  collapsed,
  setCollapsed,
  userEmail
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "buat-atp", label: "Buat ATP Baru", icon: FilePlus2 },
    { id: "riwayat-atp", label: "Riwayat ATP", icon: History },
    { id: "pengaturan", label: "Pengaturan", icon: Settings },
    { id: "profil", label: "Profil Pengguna", icon: User },
  ];

  return (
    <aside
      id="sidebar"
      className={`bg-white border-r border-slate-200 min-h-screen flex flex-col justify-between transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <div>
        {/* Logo and App Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="bg-blue-600 text-white p-2.5 rounded-xl flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5" id="logo-icon" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-800 text-base tracking-tight leading-none">
                  SaHaJa
                </span>
                <span className="text-[10px] text-blue-600 font-bold tracking-wider uppercase mt-0.5">
                  Penyusun ATP
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            id="sidebar-toggle-btn"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 hidden md:block"
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Menu Navigation */}
        <nav className="p-3 space-y-1" id="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-link-${item.id}`}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                  isActive
                    ? "bg-blue-50 text-blue-700 shadow-sm shadow-blue-100/50"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Session Info */}
      <div className="p-3 border-t border-slate-100 space-y-1">
        {!collapsed && (
          <div className="px-3 py-2 text-[10px] text-slate-400 truncate font-mono">
            Pendidik: {userEmail}
          </div>
        )}
      </div>
    </aside>
  );
}
