import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

export interface PdfSummaryItem {
  label: string
  value: string | number
}

export interface GeneratePdfOptions {
  filename: string
  title: string
  subtitle?: string
  printedBy?: string
  summary?: PdfSummaryItem[]
  columns: string[]
  rows: Array<Array<string | number>>
}

export function generateGreenTrackPdf({
  filename,
  title,
  subtitle,
  printedBy,
  summary = [],
  columns,
  rows,
}: GeneratePdfOptions): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()

  // Top Header Banner (#14532D)
  doc.setFillColor(20, 83, 45)
  doc.rect(0, 0, pageWidth, 28, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('GreenTrack — Smart Waste Management Platform', 14, 12)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.text('Implementasi Kota Surabaya • Track Waste. Build a Greener Future.', 14, 19)

  const timestamp = new Date().toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  })
  doc.setFontSize(8.5)
  doc.text(`Dicetak: ${timestamp}`, pageWidth - 14, 19, { align: 'right' })

  // Report Title & Metadata
  let cursorY = 38
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text(title, 14, cursorY)

  if (subtitle) {
    cursorY += 6
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    doc.text(subtitle, 14, cursorY)
  }

  if (printedBy) {
    cursorY += 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(100, 116, 139)
    doc.text(`Dicetak oleh: ${printedBy}`, 14, cursorY)
  }

  // Optional Summary Table
  if (summary.length > 0) {
    cursorY += 6
    autoTable(doc, {
      startY: cursorY,
      head: [['Indikator Ringkasan', 'Nilai']],
      body: summary.map((s) => [s.label, String(s.value)]),
      theme: 'grid',
      headStyles: {
        fillColor: [22, 163, 74],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9.5,
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [15, 23, 42],
      },
      columnStyles: {
        0: { cellWidth: 95, fontStyle: 'bold' },
      },
      margin: { left: 14, right: 14 },
    })
    const lastY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY
    cursorY = (lastY ?? cursorY + 20) + 8
  } else {
    cursorY += 8
  }

  // Main Data Table
  autoTable(doc, {
    startY: cursorY,
    head: [columns],
    body: rows.length > 0 ? rows.map((r) => r.map((c) => String(c))) : [['Tidak ada data untuk ditampilkan']],
    theme: 'striped',
    headStyles: {
      fillColor: [20, 83, 45],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [15, 23, 42],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
  })

  // Footer on every page
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    const pageHeight = doc.internal.pageSize.getHeight()
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text(
      `GreenTrack Surabaya — Dokumen Laporan Resmi • Halaman ${i} dari ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    )
  }

  const cleanName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`
  doc.save(cleanName)
}
