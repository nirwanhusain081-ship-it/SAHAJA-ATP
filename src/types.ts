/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  name: string;
  nip?: string;
  role: 'Guru' | 'Kepala Sekolah' | 'Pengawas Sekolah' | 'Dinas Pendidikan';
  schoolId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface School {
  id: string;
  npsn: string;
  name: string;
  address?: string;
  principalName?: string;
  principalNip?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Teacher {
  id: string;
  nip: string;
  name: string;
  schoolId: string;
  email: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  jenjang: 'PAUD' | 'SD' | 'SMP';
  fase: 'Fondasi' | 'Fase A' | 'Fase B' | 'Fase C' | 'Fase D';
  kelas: string[]; // ['Kelas 1', 'Kelas 2'] etc
  createdAt: string;
  updatedAt: string;
}

export interface Curriculum {
  id: string;
  jenjang: 'PAUD' | 'SD' | 'SMP';
  fase: string;
  subjectId: string;
  subjectName: string;
  totalJpYear: number;
  jpPerWeek: number;
  jpSemester1: number;
  jpSemester2: number;
  description?: string;
}

export interface CpDocument {
  id: string;
  title: string;
  content: string;
  teacherId?: string;
  subjectId?: string;
  subjectName: string;
  jenjang: 'PAUD' | 'SD' | 'SMP';
  fase: string;
  kelas: string;
  createdAt: string;
  updatedAt: string;
}

export interface AtpItem {
  id: string;
  no: number;
  elemen: string;
  capaianPembelajaran: string;
  tujuanPembelajaran: string;
  indikatorPembelajaran: string; // Indikator pembelajaran ganda berdasarkan kompleksitas & JP
  alokasiWaktu: number; // in JP (Jam Pelajaran)
  semester: 1 | 2;
  urutan: number;
}

export interface AtpDocument {
  id: string;
  title: string;
  cpDocumentId?: string;
  teacherId: string;
  teacherName: string;
  nip?: string;
  schoolId: string;
  schoolName: string;
  npsn?: string;
  subjectId: string;
  subjectName: string;
  jenjang: 'PAUD' | 'SD' | 'SMP';
  fase: string;
  kelas: string;
  semester: string; // "1", "2", "1 & 2"
  schoolYear: string; // "2026/2027" etc
  items: AtpItem[];
  createdAt: string;
  updatedAt: string;
}

export interface HistoryGenerate {
  id: string;
  userId: string;
  userName: string;
  subjectName: string;
  kelas: string;
  timestamp: string;
  modelName: string;
  status: 'Success' | 'Failed';
  durationMs: number;
  atpDocumentId?: string;
}

export interface Download {
  id: string;
  atpDocumentId: string;
  atpTitle: string;
  fileType: 'Word' | 'PDF';
  fileName: string;
  timestamp: string;
  status: 'Success' | 'Failed';
}

export interface Setting {
  id: string;
  key: string;
  value: string;
  description: string;
}
