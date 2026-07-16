/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import {
  User,
  School,
  Save,
  CheckCircle2,
  Lock,
  GraduationCap
} from "lucide-react";

interface ProfilViewProps {
  schools: any[];
  teachers: any[];
  onSaveProfile: (school: any, teacher: any) => void;
}

export default function ProfilView({
  schools,
  teachers,
  onSaveProfile
}: ProfilViewProps) {
  const currentSchool = schools[0] || { id: "school-1", name: "SD Negeri 04 Buntulia", npsn: "40501838", address: "" };
  const currentTeacher = teachers[0] || { id: "teacher-1", name: "Nirwan Husain, S.Pd.", nip: "198908202024212050", email: "nirwanh52@gmail.com" };

  const [schoolName, setSchoolName] = useState(currentSchool.name);
  const [npsn, setNpsn] = useState(currentSchool.npsn);
  const [address, setAddress] = useState(currentSchool.address || "");
  
  const [teacherName, setTeacherName] = useState(currentTeacher.name);
  const [nip, setNip] = useState(currentTeacher.nip || "");
  const [email, setEmail] = useState(currentTeacher.email);

  const [showStatus, setShowStatus] = useState(false);

  const handleSave = () => {
    const updatedSchool = {
      ...currentSchool,
      name: schoolName,
      npsn,
      address,
    };
    const updatedTeacher = {
      ...currentTeacher,
      name: teacherName,
      nip,
      email,
    };
    onSaveProfile(updatedSchool, updatedTeacher);
    setShowStatus(true);
    setTimeout(() => setShowStatus(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in" id="profile-workspace">
      {/* Title */}
      <div className="border-b border-slate-100 pb-5">
        <h1 className="text-2xl font-extrabold text-slate-800" id="profile-title">
          Profil Pendidik & Sekolah
        </h1>
        <p className="text-sm text-slate-500">
          Kelola informasi identitas pribadi dan lembaga pendidikan Anda untuk penandatanganan dokumen ATP resmi.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Teacher Profile Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-blue-600" />
            Identitas Guru Pengampu
          </h2>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-600">Nama Lengkap & Gelar</label>
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-600">NIP (Nomor Induk Pegawai)</label>
              <input
                type="text"
                value={nip}
                onChange={(e) => setNip(e.target.value)}
                placeholder="e.g. 19920815 201804 1 002"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-600">Alamat Email Aktif</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full p-3 pl-10 bg-slate-100 border border-slate-200 rounded-xl outline-none text-slate-400 cursor-not-allowed"
                />
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
              <p className="text-[10px] text-slate-400">
                Email akun bersifat unik untuk integrasi data cloud lokal.
              </p>
            </div>
          </div>
        </div>

        {/* School Profile Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <School className="h-5 w-5 text-indigo-600" />
            Profil Lembaga / Sekolah
          </h2>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-600">Nama Sekolah / Instansi</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-600">NPSN (Nomor Pokok Sekolah Nasional)</label>
              <input
                type="text"
                value={npsn}
                onChange={(e) => setNpsn(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-600">Alamat Lembaga</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Jl. Pendidikan No. 45, Jakarta"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition h-20 resize-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl shrink-0">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div className="space-y-0.5 text-xs">
            <h4 className="font-bold text-slate-700">Penandatanganan Dokumen Resmi</h4>
            <p className="text-[10px] text-slate-400">
              Setiap perubahan profil akan otomatis tercetak di footer lembar tanda tangan Kepala Sekolah & Guru Mata Pelajaran.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end md:self-center">
          {showStatus && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              Profil diperbarui!
            </span>
          )}

          <button
            onClick={handleSave}
            id="save-profile-btn"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition active:scale-95"
          >
            <Save className="h-4 w-4" />
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
}
