import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Calculator, FileText, RotateCcw } from 'lucide-react';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { calculateQuotationTotals } from '@/domain/pricing/calculator';
import { daysFromNowIso, formatINR, generateId, rupeesToPaise } from '@/utils/format';

const FIXTURE = {
  customerName: 'Ravi Kumar',
  originCity: 'Erode',
  destinationCity: 'Chennai',
  propertyType: '2 BHK Apartment',
  volumeM3: 18,
  weightKg: 1250,
  cartons: 38,
  packing: 6500,
  transport: 12000,
  loadingUnloading: 4000,
  unpacking: 2000,
  disassembly: 0,
  accessSurcharge: 0,
  storage: 0,
  additional: 0,
  discount: 500,
  taxRatePct: 18,
  advance: 5000,
};

export function CostCalculatorPage() {
  const navigate = useNavigate();
  const { selectedBranchId, userName, roleId } = useAppStore();
  const [f, setF] = useState(FIXTURE);

  const totals = useMemo(
    () =>
      calculateQuotationTotals({
        baseMovingPaise: 0,
        packingPaise: rupeesToPaise(f.packing),
        transportPaise: rupeesToPaise(f.transport),
        loadingUnloadingPaise: rupeesToPaise(f.loadingUnloading),
        unpackingPaise: rupeesToPaise(f.unpacking),
        disassemblyAssemblyPaise: rupeesToPaise(f.disassembly),
        accessSurchargePaise: rupeesToPaise(f.accessSurcharge),
        storagePaise: rupeesToPaise(f.storage),
        additionalServicesPaise: rupeesToPaise(f.additional),
        discountPaise: rupeesToPaise(f.discount),
        taxRatePct: f.taxRatePct,
      }),
    [f]
  );

  const saveAsQuotation = async () => {
    const count = await db.quotations.count();
    const qNum = `LEO-QUO-${String(count + 101).padStart(4, '0')}`;
    const ts = new Date().toISOString();
    await db.quotations.add({
      id: generateId('quo'),
      quotationNumber: qNum,
      revisionNumber: 1,
      customerId: 'cust_1',
      customerName: f.customerName || 'Walk-in Customer',
      originCity: f.originCity,
      destinationCity: f.destinationCity,
      moveDate: daysFromNowIso(7),
      propertyType: f.propertyType,
      packageName: 'Complete Home Move',
      pricingMethod: 'Fixed Route',
      estimatedVolumeM3: f.volumeM3,
      estimatedWeightKg: f.weightKg,
      estimatedCartons: f.cartons,
      plannedCrewSize: 4,
      proposedVehicleCategory: 'Medium Moving Truck',
      charges: {
        baseMovingPaise: 0,
        packingPaise: rupeesToPaise(f.packing),
        transportPaise: rupeesToPaise(f.transport),
        loadingUnloadingPaise: rupeesToPaise(f.loadingUnloading),
        unpackingPaise: rupeesToPaise(f.unpacking),
        disassemblyAssemblyPaise: rupeesToPaise(f.disassembly),
        accessSurchargePaise: rupeesToPaise(f.accessSurcharge),
        storagePaise: rupeesToPaise(f.storage),
        additionalServicesPaise: rupeesToPaise(f.additional),
        discountPaise: rupeesToPaise(f.discount),
        taxRatePct: f.taxRatePct,
      },
      subtotalBeforeTaxPaise: totals.subtotalBeforeTaxPaise,
      taxAmountPaise: totals.taxAmountPaise,
      totalAmountPaise: totals.totalAmountPaise,
      advanceRequiredPaise: rupeesToPaise(f.advance),
      validityDate: daysFromNowIso(14),
      status: 'Draft',
      inclusions: ['Packing materials & labour', 'Loading & unloading', 'Door-to-door transport', 'Basic unpacking'],
      exclusions: ['Private insurance policy', 'Electrical fixture work'],
      terms: 'Demo quotation generated from Moving Cost Calculator.',
      branchId: selectedBranchId === 'all' ? 'br_erode' : selectedBranchId,
      assignedExecutiveName: userName,
      createdAt: ts,
      updatedAt: ts,
    });
    await logActivity(userName, roleId, 'Quotations', 'Created Draft Quotation', `Saved ${qNum} from cost calculator for ${f.customerName}`, qNum);
    toast.success(`Saved draft quotation ${qNum}`);
    navigate('/quotations');
  };

  const field = (label: string, key: keyof typeof FIXTURE) => (
    <div>
      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">{label}</label>
      <input
        type="number"
        min={0}
        value={f[key]}
        onChange={(e) => setF({ ...f, [key]: Number(e.target.value) || 0 })}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Moving Cost Calculator"
        subtitle="Deterministic quotation pricing engine storing monetary values in integer paise. Preloaded with LEO-MOVE-0042 sample fixture."
        actions={
          <button type="button" onClick={() => setF(FIXTURE)} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card hover:bg-surface px-3 py-2 text-xs font-semibold">
            <RotateCcw className="h-3.5 w-3.5" /> Reset to Sample Fixture
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-5 shadow-card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Customer Name</label>
              <input value={f.customerName} onChange={(e) => setF({ ...f, customerName: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Origin City</label>
              <input value={f.originCity} onChange={(e) => setF({ ...f, originCity: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Destination City</label>
              <input value={f.destinationCity} onChange={(e) => setF({ ...f, destinationCity: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="pt-3 border-t border-border">
            <h2 className="font-heading text-sm font-bold mb-3 flex items-center gap-2"><Calculator className="h-4 w-4 text-primary" /> Itemised Charges (₹)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {field('Packing Charges (₹)', 'packing')}
              {field('Transportation (₹)', 'transport')}
              {field('Loading & Unloading (₹)', 'loadingUnloading')}
              {field('Unpacking Service (₹)', 'unpacking')}
              {field('Disassembly / Assembly (₹)', 'disassembly')}
              {field('Property Access Surcharge (₹)', 'accessSurcharge')}
              {field('Temporary Storage (₹)', 'storage')}
              {field('Additional Services (₹)', 'additional')}
              {field('Approved Discount (₹)', 'discount')}
              {field('Demo Tax Rate (%)', 'taxRatePct')}
              {field('Booking Advance (₹)', 'advance')}
            </div>
          </div>
        </div>

        {/* Live Totals Summary */}
        <div className="rounded-lg border border-border bg-card p-5 shadow-card flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-foreground">Quotation Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Gross Service Charges</span><span className="tabular-nums font-medium">{formatINR(totals.grossChargesPaise)}</span></div>
              <div className="flex justify-between text-[#24814E]"><span>Approved Discount</span><span className="tabular-nums font-medium">− {formatINR(totals.discountPaise)}</span></div>
              <div className="border-t border-border pt-2 flex justify-between font-semibold"><span>Subtotal (Before Demo Tax)</span><span className="tabular-nums">{formatINR(totals.subtotalBeforeTaxPaise)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Demonstration Tax ({totals.taxRatePct}%)</span><span className="tabular-nums">{formatINR(totals.taxAmountPaise)}</span></div>
              <div className="border-t border-border pt-2.5 flex justify-between items-baseline">
                <span className="font-heading font-bold text-base">Estimated Total</span>
                <span className="font-heading text-2xl font-bold text-primary tabular-nums">{formatINR(totals.totalAmountPaise)}</span>
              </div>
              <div className="rounded-md bg-surface/70 p-3 mt-2 space-y-1 text-xs">
                <div className="flex justify-between"><span>Booking Advance</span><span className="font-semibold tabular-nums">{formatINR(rupeesToPaise(f.advance))}</span></div>
                <div className="flex justify-between"><span>Balance (Before Demo Tax)</span><span className="font-semibold tabular-nums">{formatINR(Math.max(0, totals.subtotalBeforeTaxPaise - rupeesToPaise(f.advance)))}</span></div>
                <div className="flex justify-between"><span>Balance (Incl. Demo Tax)</span><span className="font-semibold tabular-nums">{formatINR(totals.remainingAfterAdvance(rupeesToPaise(f.advance)))}</span></div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={saveAsQuotation}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary-hover text-white py-2.5 text-sm font-semibold shadow-sm transition-colors"
          >
            <FileText className="h-4 w-4" /> Save as Draft Quotation
          </button>
        </div>
      </div>
    </div>
  );
}
