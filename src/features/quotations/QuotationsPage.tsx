import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Printer, CheckCircle2 } from 'lucide-react';
import { db, logActivity } from '@/database/db';
import { BRAND } from '@/config/brand';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { DeveloperCredit } from '@/components/branding/DeveloperCredit';
import { formatDate, formatINR, generateId, nextRef } from '@/utils/format';
import type { MovingQuotation } from '@/types';

export function QuotationsPage() {
  const { selectedBranchId, userName, roleId } = useAppStore();
  const [selected, setSelected] = useState<MovingQuotation | null>(null);
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const filtered = (selectedBranchId === 'all' ? quotations : quotations.filter((q) => q.branchId === selectedBranchId))
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const convertToBooking = async (q: MovingQuotation) => {
    if (q.status === 'Converted to Booking') return toast.info('Already converted to a booking.');
    const count = await db.bookings.count();
    const bkNum = nextRef('LEO-MOVE', count + 200);
    const ts = new Date().toISOString();
    await db.transaction('rw', [db.quotations, db.bookings], async () => {
      await db.quotations.update(q.id, { status: 'Converted to Booking', updatedAt: ts });
      await db.bookings.add({
        id: generateId('bk'),
        bookingNumber: bkNum,
        customerId: q.customerId,
        customerName: q.customerName,
        quotationId: q.id,
        quotationNumber: q.quotationNumber,
        surveyId: q.surveyId,
        moveType: q.originCity === q.destinationCity ? 'Local Household Shifting' : 'Intercity Household Relocation',
        originCity: q.originCity,
        destinationCity: q.destinationCity,
        originAddress: `${q.originCity} (Demo Address)`,
        destinationAddress: `${q.destinationCity} (Demo Address)`,
        propertyType: q.propertyType,
        moveDate: q.moveDate,
        packingStartDate: q.moveDate,
        expectedDeliveryDate: q.moveDate,
        packageName: q.packageName,
        estimatedVolumeM3: q.estimatedVolumeM3,
        estimatedWeightKg: q.estimatedWeightKg,
        estimatedCartons: q.estimatedCartons,
        approvedAmountPaise: q.subtotalBeforeTaxPaise,
        taxAmountPaise: q.taxAmountPaise,
        totalWithTaxPaise: q.totalAmountPaise,
        advanceRequiredPaise: q.advanceRequiredPaise,
        advancePaidPaise: 0,
        paymentTerms: '20% Advance, 80% on Delivery',
        coordinatorName: userName,
        status: 'Advance Pending',
        stage: 'Confirmed Booking',
        branchId: q.branchId,
        createdAt: ts,
        updatedAt: ts,
      });
    });
    await logActivity(userName, roleId, 'Bookings', 'Converted Quotation', `Created ${bkNum} from ${q.quotationNumber}`, bkNum);
    toast.success(`Converted ${q.quotationNumber} into booking ${bkNum}`);
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Moving Quotations" subtitle="Click any quotation to open the premium printable A4 preview with Legendary One branding." />

      <DataTable
        data={filtered}
        searchKeys={['quotationNumber', 'customerName', 'originCity', 'destinationCity', 'packageName']}
        statusFilterKey="status"
        statusOptions={['Draft', 'Issued', 'Revised', 'Under Negotiation', 'Accepted', 'Converted to Booking', 'Expired']}
        exportFilename="leo-quotations.csv"
        onRowClick={setSelected}
        columns={[
          { key: 'num', header: 'Quote #', sortValue: (r) => r.quotationNumber, exportValue: (r) => r.quotationNumber, render: (r) => <span className="font-semibold text-primary">{r.quotationNumber} {r.revisionNumber > 1 && <span className="text-[10px] text-muted-foreground">v{r.revisionNumber}</span>}</span> },
          { key: 'cust', header: 'Customer', sortValue: (r) => r.customerName, exportValue: (r) => r.customerName, render: (r) => r.customerName },
          { key: 'route', header: 'Route', exportValue: (r) => `${r.originCity} -> ${r.destinationCity}`, render: (r) => `${r.originCity} → ${r.destinationCity}` },
          { key: 'pkg', header: 'Package', render: (r) => <span className="text-xs">{r.packageName}</span> },
          { key: 'vol', header: 'Est. Vol.', render: (r) => `${r.estimatedVolumeM3} m³` },
          { key: 'sub', header: 'Subtotal', sortValue: (r) => r.subtotalBeforeTaxPaise, exportValue: (r) => r.subtotalBeforeTaxPaise / 100, render: (r) => <span className="tabular-nums">{formatINR(r.subtotalBeforeTaxPaise)}</span> },
          { key: 'tot', header: 'Total', sortValue: (r) => r.totalAmountPaise, exportValue: (r) => r.totalAmountPaise / 100, render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.totalAmountPaise)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />

      {/* Premium Printable A4 Quotation Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `Quotation Preview — ${selected.quotationNumber}` : ''} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2 no-print">
              {selected.status !== 'Converted to Booking' && (
                <button
                  type="button"
                  onClick={() => convertToBooking(selected)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#397E71] hover:opacity-90 text-white px-3.5 py-2 text-xs font-semibold"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Convert to Booking
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary hover:bg-primary-hover text-white px-3.5 py-2 text-xs font-semibold"
              >
                <Printer className="h-3.5 w-3.5" /> Print A4 Quotation
              </button>
            </div>

            <div className="print-page rounded-lg border border-border bg-white text-[#30282F] p-8 space-y-6 font-serif">
              <div className="flex items-start justify-between border-b-2 border-[#4D344C] pb-4">
                <BrandLogo size="print" showText={false} />
                <div className="text-right font-sans">
                  <h2 className="font-heading text-xl font-bold text-[#4D344C]">MOVING QUOTATION</h2>
                  <p className="text-xs font-semibold text-[#B45435]">{selected.quotationNumber} (Rev {selected.revisionNumber})</p>
                  <p className="text-[11px] text-[#6B6067]">Valid until: {formatDate(selected.validityDate)}</p>
                </div>
              </div>

              <div className="rounded bg-[#F8F5F1] border border-[#E6DED6] p-2.5 text-center font-sans text-[10px] font-bold tracking-wider text-[#B45435]">
                {BRAND.quotationWatermark}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-sans">
                <div><p className="text-[#80757C] uppercase text-[10px] font-semibold">Customer</p><p className="font-bold">{selected.customerName}</p></div>
                <div><p className="text-[#80757C] uppercase text-[10px] font-semibold">Route</p><p className="font-bold">{selected.originCity} → {selected.destinationCity}</p></div>
                <div><p className="text-[#80757C] uppercase text-[10px] font-semibold">Move Date</p><p className="font-bold">{formatDate(selected.moveDate)}</p></div>
                <div><p className="text-[#80757C] uppercase text-[10px] font-semibold">Est. Volume / Weight</p><p className="font-bold">{selected.estimatedVolumeM3} m³ · {selected.estimatedWeightKg} kg ({selected.estimatedCartons} ctns)</p></div>
              </div>

              <table className="w-full text-xs font-sans border-collapse">
                <thead>
                  <tr className="bg-[#4D344C] text-white">
                    <th className="px-3 py-2 text-left">Relocation Service Component</th>
                    <th className="px-3 py-2 text-right">Amount (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DED6]">
                  {selected.charges.packingPaise > 0 && <tr><td className="px-3 py-2">Packing Materials &amp; Labour</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.charges.packingPaise)}</td></tr>}
                  {selected.charges.transportPaise > 0 && <tr><td className="px-3 py-2">Transportation Charges ({selected.pricingMethod})</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.charges.transportPaise)}</td></tr>}
                  {selected.charges.loadingUnloadingPaise > 0 && <tr><td className="px-3 py-2">Loading &amp; Unloading Charges</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.charges.loadingUnloadingPaise)}</td></tr>}
                  {selected.charges.unpackingPaise > 0 && <tr><td className="px-3 py-2">Unpacking Service</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.charges.unpackingPaise)}</td></tr>}
                  {selected.charges.discountPaise > 0 && <tr className="text-[#24814E]"><td className="px-3 py-2">Approved Discount</td><td className="px-3 py-2 text-right tabular-nums">− {formatINR(selected.charges.discountPaise)}</td></tr>}
                  <tr className="font-semibold bg-[#F8F5F1]"><td className="px-3 py-2">Subtotal Before Demonstration Tax</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.subtotalBeforeTaxPaise)}</td></tr>
                  <tr><td className="px-3 py-2">Demonstration Tax ({selected.charges.taxRatePct}%)</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.taxAmountPaise)}</td></tr>
                  <tr className="font-bold text-sm bg-[#E7D6C2]/50"><td className="px-3 py-2.5">Total Quotation Amount</td><td className="px-3 py-2.5 text-right tabular-nums text-[#B45435]">{formatINR(selected.totalAmountPaise)}</td></tr>
                </tbody>
              </table>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] font-sans">
                <div>
                  <p className="font-bold text-[#4D344C] mb-1">Inclusions</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#6B6067]">
                    {selected.inclusions.map((inc) => <li key={inc}>{inc}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-[#4D344C] mb-1">Exclusions</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#6B6067]">
                    {selected.exclusions.map((exc) => <li key={exc}>{exc}</li>)}
                  </ul>
                </div>
              </div>

              <div className="border-t border-[#E6DED6] pt-3 flex items-center justify-between font-sans text-[11px]">
                <span className="text-[#6B6067]">Booking Advance: <strong>{formatINR(selected.advanceRequiredPaise)}</strong></span>
                <DeveloperCredit />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
