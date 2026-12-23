import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Printer } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { BarcodeLabel } from '@/components/printing/BarcodeLabel';
import { BrandLogo } from '@/components/branding/BrandLogo';
import type { PackedCarton } from '@/types';

export function PackingWorkOrdersPage({ title = 'Packing Work Orders' }: { title?: string }) {
  const orders = useLiveQuery(() => db.packingWorkOrders.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title={title} subtitle="Room-wise packing progress, supervisor assignments, and loading readiness verification." />
      <DataTable
        data={orders}
        searchKeys={['workOrderNumber', 'bookingNumber', 'customerName', 'crewCode']}
        statusFilterKey="status"
        statusOptions={['Planned', 'Crew Assigned', 'Materials Issued', 'Packing Started', 'Packing Completed', 'Ready for Loading']}
        exportFilename="leo-packing-work-orders.csv"
        columns={[
          { key: 'wo', header: 'Work Order #', exportValue: (r) => r.workOrderNumber, render: (r) => <span className="font-semibold text-primary">{r.workOrderNumber}</span> },
          { key: 'bk', header: 'Booking #', exportValue: (r) => r.bookingNumber, render: (r) => r.bookingNumber },
          { key: 'cust', header: 'Customer', exportValue: (r) => r.customerName, render: (r) => r.customerName },
          { key: 'crew', header: 'Crew / Supervisor', render: (r) => <div className="text-xs"><p className="font-semibold">{r.crewCode}</p><p className="text-muted-foreground">{r.supervisorName}</p></div> },
          { key: 'prog', header: 'Progress', render: (r) => {
            const pct = r.totalItems > 0 ? Math.round((r.packedItems / r.totalItems) * 100) : 0;
            return (
              <div className="w-28">
                <div className="flex justify-between text-[10px] mb-0.5 tabular-nums"><span>{r.packedItems}/{r.totalItems}</span><span>{pct}%</span></div>
                <div className="h-1.5 rounded-full bg-surface overflow-hidden"><div className="h-full bg-[#397E71]" style={{ width: `${pct}%` }} /></div>
              </div>
            );
          }},
          { key: 'ctn', header: 'Cartons', render: (r) => r.totalCartons },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
}

export function CartonsPage() {
  const cartons = useLiveQuery(() => db.cartons.toArray(), []) ?? [];
  const [selected, setSelected] = useState<PackedCarton | null>(null);

  return (
    <div className="space-y-5">
      <PageHeader title="Carton Registry & Barcode Labels" subtitle="Unique Code128 carton barcodes generated locally via JsBarcode. Click any row to print its label." />
      <DataTable
        data={cartons}
        searchKeys={['barcode', 'bookingNumber', 'sourceRoom', 'contentsSummary']}
        statusFilterKey="status"
        statusOptions={['Created', 'Packed', 'Ready for Loading', 'Loaded', 'In Transit', 'Delivered', 'Unpacked', 'Damaged']}
        exportFilename="leo-carton-registry.csv"
        onRowClick={setSelected}
        columns={[
          { key: 'bc', header: 'Carton Barcode', exportValue: (r) => r.barcode, render: (r) => <span className="font-mono text-xs font-bold text-primary">{r.barcode}</span> },
          { key: 'bk', header: 'Booking #', exportValue: (r) => r.bookingNumber, render: (r) => r.bookingNumber },
          { key: 'rm', header: 'Room', exportValue: (r) => r.sourceRoom, render: (r) => r.sourceRoom },
          { key: 'cnt', header: 'Contents', exportValue: (r) => r.contentsSummary, render: (r) => r.contentsSummary },
          { key: 'wt', header: 'Wt (kg)', render: (r) => <span className="tabular-nums">{r.weightKg} kg</span> },
          { key: 'frag', header: 'Flag', render: (r) => r.fragile ? <span className="rounded bg-[#BF4448]/12 text-[#BF4448] px-1.5 py-0.5 text-[10px] font-semibold">Fragile</span> : <span className="text-[11px] text-muted-foreground">Standard</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Carton Label — ${selected?.barcode ?? ''}`} size="sm">
        {selected && (
          <div className="space-y-4">
            <div className="print-page rounded-lg border-2 border-[#30282F] bg-white text-[#30282F] p-5 space-y-3 text-center">
              <div className="flex items-center justify-between border-b border-[#E6DED6] pb-2">
                <BrandLogo size="sm" showText={false} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45435]">{selected.fragile ? 'FRAGILE — HANDLE WITH CARE' : 'STANDARD CARTON'}</span>
              </div>
              <div className="flex justify-center py-2">
                <BarcodeLabel value={selected.barcode} height={54} width={1.6} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-left text-xs border-t border-[#E6DED6] pt-2">
                <div><p className="text-[10px] text-[#80757C] uppercase">Booking</p><p className="font-bold">{selected.bookingNumber}</p></div>
                <div><p className="text-[10px] text-[#80757C] uppercase">Destination Room</p><p className="font-bold">{selected.destinationRoom}</p></div>
                <div className="col-span-2"><p className="text-[10px] text-[#80757C] uppercase">Contents</p><p className="font-semibold">{selected.contentsSummary} ({selected.weightKg} kg)</p></div>
              </div>
            </div>
            <button type="button" onClick={() => window.print()} className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary-hover text-white py-2 text-xs font-semibold no-print">
              <Printer className="h-3.5 w-3.5" /> Print Carton Label
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function TrackingPage() {
  const [search, setSearch] = useState('LEO-MOVE-0042');
  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const events = useLiveQuery(() => db.trackingEvents.toArray(), []) ?? [];

  const matched = bookings.find(
    (b) =>
      b.bookingNumber.toLowerCase() === search.trim().toLowerCase() ||
      b.customerName.toLowerCase().includes(search.trim().toLowerCase())
  ) ?? bookings[0];

  const moveEvents = matched ? events.filter((e) => e.bookingId === matched.id).sort((a, b) => a.eventTime.localeCompare(b.eventTime)) : [];

  return (
    <div className="space-y-5">
      <PageHeader title="Move Tracking Timeline" subtitle="Manually recorded operational milestones — no simulated or fabricated live GPS tracking." />
      <div className="rounded-lg border border-border bg-card p-4 shadow-card flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search booking number (e.g. LEO-MOVE-0042) or customer…"
          className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <span className="text-[11px] font-medium px-2.5 py-1.5 rounded bg-sand/60 dark:bg-surface text-foreground">
          Manual Demo Events Only
        </span>
      </div>

      {matched && (
        <div className="rounded-lg border border-border bg-card p-5 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <p className="text-xs font-bold text-primary">{matched.bookingNumber}</p>
              <h2 className="font-heading text-xl font-bold">{matched.customerName} — {matched.originCity} → {matched.destinationCity}</h2>
              <p className="text-xs text-muted-foreground">Crew: {matched.assignedCrewCode ?? '—'} · Vehicle: {matched.assignedVehicleCode ?? '—'} · Driver: {matched.assignedDriverName ?? '—'}</p>
            </div>
            <StatusBadge status={matched.stage} />
          </div>

          <div className="space-y-3 pl-3 border-l-2 border-primary/30">
            {moveEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground pl-2">No manual milestones recorded yet for this booking.</p>
            ) : (
              moveEvents.map((ev) => (
                <div key={ev.id} className="relative pl-4">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-card" />
                  <p className="text-xs font-bold text-foreground">{ev.stage} <span className="font-normal text-muted-foreground">· {ev.location}</span></p>
                  <p className="text-xs text-muted-foreground mt-0.5">{ev.description}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Recorded by {ev.recordedBy} · {new Date(ev.eventTime).toLocaleString('en-IN')}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
