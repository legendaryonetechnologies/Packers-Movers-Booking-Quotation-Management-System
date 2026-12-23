import { useLiveQuery } from 'dexie-react-hooks';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { exportTableExcel, exportTablePdf } from '@/utils/export';
import { formatINR } from '@/utils/format';

export function ReportsPage() {
  const enquiries = useLiveQuery(() => db.enquiries.toArray(), []) ?? [];
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const materials = useLiveQuery(() => db.materials.toArray(), []) ?? [];
  const claims = useLiveQuery(() => db.damageClaims.toArray(), []) ?? [];

  const cards = [
    {
      title: 'Enquiry Register',
      count: enquiries.length,
      desc: 'All customer enquiries with source, route, budget, and status.',
      headers: ['Enquiry #', 'Customer', 'Origin', 'Destination', 'Status'],
      rows: () => enquiries.map((e) => [e.enquiryNumber, e.customerName, e.originCity, e.destinationCity, e.status]),
    },
    {
      title: 'Moving Quotation Register',
      count: quotations.length,
      desc: 'Issued, revised, accepted, and converted relocation quotations.',
      headers: ['Quote #', 'Customer', 'Route', 'Subtotal', 'Total', 'Status'],
      rows: () => quotations.map((q) => [q.quotationNumber, q.customerName, `${q.originCity} -> ${q.destinationCity}`, formatINR(q.subtotalBeforeTaxPaise), formatINR(q.totalAmountPaise), q.status]),
    },
    {
      title: 'Booking & Operations Report',
      count: bookings.length,
      desc: 'Confirmed bookings, assigned crews, vehicles, and move stages.',
      headers: ['Booking #', 'Customer', 'Route', 'Move Date', 'Crew', 'Vehicle', 'Stage'],
      rows: () => bookings.map((b) => [b.bookingNumber, b.customerName, `${b.originCity} -> ${b.destinationCity}`, b.moveDate, b.assignedCrewCode ?? '-', b.assignedVehicleCode ?? '-', b.stage]),
    },
    {
      title: 'Invoice & Receivables Report',
      count: invoices.length,
      desc: 'Customer invoices, advance allocations, and outstanding balances.',
      headers: ['Invoice #', 'Booking #', 'Customer', 'Total', 'Outstanding', 'Status'],
      rows: () => invoices.map((i) => [i.invoiceNumber, i.bookingNumber, i.customerName, formatINR(i.totalPaise), formatINR(i.outstandingPaise), i.status]),
    },
    {
      title: 'Packing Material Stock Report',
      count: materials.length,
      desc: 'Physical stock, allocated qty, available balance, and reorder thresholds.',
      headers: ['Code', 'Material', 'Category', 'Physical', 'Allocated', 'Reorder'],
      rows: () => materials.map((m) => [m.code, m.name, m.category, m.physicalStock, m.allocatedQty, m.reorderLevel]),
    },
    {
      title: 'Damage & Claims Register',
      count: claims.length,
      desc: 'Reported damages, conditions, resolution status, and local adjustments.',
      headers: ['Claim #', 'Booking #', 'Customer', 'Item', 'Adjustment', 'Status'],
      rows: () => claims.map((c) => [c.claimNumber, c.bookingNumber, c.customerName, c.itemOrCarton, formatINR(c.compensationPaise), c.status]),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Report Centre" subtitle="Export live filtered IndexedDB business datasets directly to PDF (jsPDF) or Excel (ExcelJS)." />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.title} className="rounded-lg border border-border bg-card p-5 shadow-card flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-heading text-base font-bold text-foreground">{c.title}</h2>
                <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold tabular-nums">{c.count}</span>
              </div>
              <p className="text-xs text-muted-foreground">{c.desc}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  exportTablePdf(c.title, `${c.count} demonstration records`, c.headers, c.rows(), `${c.title.toLowerCase().replace(/\s+/g, '-')}.pdf`);
                  toast.success(`Exported ${c.title} PDF`);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-primary hover:bg-primary-hover text-white py-2 text-xs font-semibold"
              >
                <FileDown className="h-3.5 w-3.5" /> PDF
              </button>
              <button
                type="button"
                onClick={async () => {
                  await exportTableExcel(c.title, c.headers, c.rows(), `${c.title.toLowerCase().replace(/\s+/g, '-')}.xlsx`);
                  toast.success(`Exported ${c.title} Excel`);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-surface hover:bg-sand/50 py-2 text-xs font-semibold"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
