import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BRAND } from '@/config/brand';

export function exportTablePdf(
  title: string,
  subtitle: string,
  headers: string[],
  rows: (string | number)[][],
  filename: string
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setFontSize(16);
  doc.setTextColor(77, 52, 76); // Deep Plum #4D344C
  doc.text(`${BRAND.shortName} — ${title}`, 14, 16);

  doc.setFontSize(9);
  doc.setTextColor(107, 96, 103);
  doc.text(`${subtitle} | Generated: ${new Date().toLocaleString('en-IN')}`, 14, 22);
  doc.text('DEMONSTRATION DATA — Powered by Legendary One (https://www.legendaryone.in/)', 14, 27);

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 32,
    styles: { fontSize: 8, cellPadding: 2.2 },
    headStyles: { fillColor: [77, 52, 76], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 245, 241] },
  });

  doc.save(filename);
}

export async function exportTableExcel(
  sheetName: string,
  headers: string[],
  rows: (string | number)[][],
  filename: string
): Promise<void> {
  const ExcelJS = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  wb.creator = `${BRAND.shortName} (${BRAND.company})`;
  const ws = wb.addWorksheet(sheetName.slice(0, 31));
  ws.addRow(headers);
  const headerRow = ws.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4D344C' } };
  rows.forEach((r) => ws.addRow(r));
  ws.columns.forEach((col) => {
    col.width = 18;
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
