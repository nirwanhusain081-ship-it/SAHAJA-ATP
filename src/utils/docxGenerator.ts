/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  AlignmentType,
  WidthType,
  BorderStyle,
} from "docx";
import { AtpDocument } from "../types";

/**
 * Generates and triggers download of a professional Microsoft Word (.docx) document
 * matching the official Kurikulum Merdeka ATP standards.
 */
export async function downloadAtpDocx(atp: AtpDocument) {
  try {
    // 1. Set up document formatting and page properties (A4 with 1-inch margins)
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                width: "210mm",
                height: "297mm",
              },
              margin: {
                top: 1440,    // 1 inch in twips
                right: 1440,
                bottom: 1440,
                left: 1440,
              },
            },
          },
          children: [
            // Title Paragraph
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 120 },
              children: [
                new TextRun({
                  text: "ALUR TUJUAN PEMBELAJARAN (ATP)",
                  bold: true,
                  size: 26, // 13pt
                  font: "Calibri",
                  color: "1E40AF", // Navy Blue
                }),
              ],
            }),

            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 360 },
              children: [
                new TextRun({
                  text: `MATA PELAJARAN: ${atp.subjectName.toUpperCase()}`,
                  bold: true,
                  size: 22, // 11pt
                  font: "Calibri",
                  color: "1E40AF",
                }),
              ],
            }),

            // Grid for Metadata
            new Table({
              width: {
                size: 100,
                type: WidthType.PERCENTAGE,
              },
              borders: {
                top: { style: BorderStyle.NONE, size: 0, color: "auto" },
                bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
                left: { style: BorderStyle.NONE, size: 0, color: "auto" },
                right: { style: BorderStyle.NONE, size: 0, color: "auto" },
                insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
                insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" },
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: "Nama Sekolah : ", bold: true, size: 18 }),
                            new TextRun({ text: atp.schoolName, size: 18 }),
                          ],
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({ text: "NPSN : ", bold: true, size: 18 }),
                            new TextRun({ text: atp.npsn || "-", size: 18 }),
                          ],
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({ text: "Nama Guru : ", bold: true, size: 18 }),
                            new TextRun({ text: atp.teacherName, size: 18 }),
                          ],
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({ text: "NIP : ", bold: true, size: 18 }),
                            new TextRun({ text: atp.nip || "-", size: 18 }),
                          ],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: "Jenjang/Kelas : ", bold: true, size: 18 }),
                            new TextRun({ text: `${atp.jenjang} / ${atp.kelas}`, size: 18 }),
                          ],
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({ text: "Fase : ", bold: true, size: 18 }),
                            new TextRun({ text: atp.fase, size: 18 }),
                          ],
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({ text: "Semester : ", bold: true, size: 18 }),
                            new TextRun({ text: `Semester ${atp.semester}`, size: 18 }),
                          ],
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({ text: "Tahun Pelajaran : ", bold: true, size: 18 }),
                            new TextRun({ text: atp.schoolYear, size: 18 }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),

            // Section Header
            new Paragraph({
              spacing: { before: 240, after: 120 },
              children: [
                new TextRun({
                  text: "TABEL ALUR TUJUAN PEMBELAJARAN (ATP)",
                  bold: true,
                  size: 20,
                  color: "1E40AF",
                }),
              ],
            }),

            // Table for ATP
            new Table({
              width: {
                size: 100,
                type: WidthType.PERCENTAGE,
              },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
                bottom: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
                left: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
                right: { style: BorderStyle.SINGLE, size: 8, color: "CBD5E1" },
                insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" },
                insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0" },
              },
              rows: [
                // Header Row
                new TableRow({
                  tableHeader: true,
                  children: [
                    new TableCell({
                      width: { size: 5, type: WidthType.PERCENTAGE },
                      shading: { fill: "1E40AF" }, // Navy blue heading
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: "No", bold: true, color: "FFFFFF", size: 18 })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 15, type: WidthType.PERCENTAGE },
                      shading: { fill: "1E40AF" },
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "Elemen", bold: true, color: "FFFFFF", size: 18 })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 25, type: WidthType.PERCENTAGE },
                      shading: { fill: "1E40AF" },
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "Capaian Pembelajaran (CP)", bold: true, color: "FFFFFF", size: 18 })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 25, type: WidthType.PERCENTAGE },
                      shading: { fill: "1E40AF" },
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "Tujuan Pembelajaran (TP)", bold: true, color: "FFFFFF", size: 18 })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 22, type: WidthType.PERCENTAGE },
                      shading: { fill: "1E40AF" },
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "Indikator Pembelajaran", bold: true, color: "FFFFFF", size: 18 })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 8, type: WidthType.PERCENTAGE },
                      shading: { fill: "1E40AF" },
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [new TextRun({ text: "JP", bold: true, color: "FFFFFF", size: 18 })],
                        }),
                      ],
                    }),
                  ],
                }),

                // Data Rows
                ...atp.items.map((item, idx) => {
                  // Format multi-line indicators nicely by creating multiple paragraphs
                  const indicatorLines = (item.indikatorPembelajaran || "")
                    .split("\n")
                    .filter(line => line.trim().length > 0)
                    .map(line => new Paragraph({
                      children: [new TextRun({ text: line.trim(), size: 18 })],
                      spacing: { after: 40 },
                    }));

                  // If empty, supply a fallback paragraph
                  if (indicatorLines.length === 0) {
                    indicatorLines.push(new Paragraph({
                      children: [new TextRun({ text: "-", size: 18 })],
                    }));
                  }

                  return new TableRow({
                    children: [
                      new TableCell({
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: String(idx + 1), size: 18 })],
                          }),
                        ],
                      }),
                      new TableCell({
                        children: [
                          new Paragraph({
                            children: [new TextRun({ text: item.elemen, bold: true, size: 18 })],
                          }),
                        ],
                      }),
                      new TableCell({
                        children: [
                          new Paragraph({
                            children: [new TextRun({ text: item.capaianPembelajaran, size: 18 })],
                          }),
                        ],
                      }),
                      new TableCell({
                        children: [
                          new Paragraph({
                            children: [new TextRun({ text: item.tujuanPembelajaran, size: 18 })],
                          }),
                        ],
                      }),
                      new TableCell({
                        children: indicatorLines,
                      }),
                      new TableCell({
                        children: [
                          new Paragraph({
                            alignment: AlignmentType.CENTER,
                            children: [
                              new TextRun({
                                text: atp.jenjang === "PAUD" ? "Tematik" : `${item.alokasiWaktu}`,
                                size: 18,
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  });
                }),
              ],
            }),

            // Footer Signature section
            new Paragraph({
              spacing: { before: 480 },
              children: [new TextRun({ text: "" })], // empty spacer
            }),

            new Table({
              width: {
                size: 100,
                type: WidthType.PERCENTAGE,
              },
              borders: {
                top: { style: BorderStyle.NONE, size: 0, color: "auto" },
                bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
                left: { style: BorderStyle.NONE, size: 0, color: "auto" },
                right: { style: BorderStyle.NONE, size: 0, color: "auto" },
                insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
                insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" },
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "Mengetahui,", size: 18 })],
                        }),
                        new Paragraph({
                          spacing: { after: 720 }, // Gap for signature
                          children: [new TextRun({ text: "Kepala Sekolah", size: 18 })],
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({ text: `(${atp.schoolName})`, bold: true, size: 18 })
                          ],
                        }),
                        new Paragraph({
                          children: [
                            new TextRun({ text: "NIP. _________________________ ", size: 16 })
                          ],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "Jakarta, _____________________ 2026", size: 18 })],
                        }),
                        new Paragraph({
                          spacing: { after: 720 },
                          children: [new TextRun({ text: "Guru Mata Pelajaran", size: 18 })],
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: atp.teacherName, bold: true, size: 18 })],
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: atp.nip ? `NIP. ${atp.nip}` : "NIP. _________________________", size: 16 })],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });

    // 2. Generate blob and download in browser
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ATP_${atp.subjectName.replace(/\s+/g, "_")}_${atp.kelas.replace(/\s+/g, "_")}_${atp.schoolYear.replace(/\//g, "-")}.docx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to generate and download Word document:", error);
    alert("Gagal membuat dokumen Word. Silakan periksa log browser.");
  }
}
