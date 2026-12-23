import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Check, X } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/utils/format';

export function ServicePackagesPage() {
  const packages = useLiveQuery(() => db.servicePackages.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Service Packages" subtitle="Configurable relocation packages with clear inclusions, exclusions, and pricing basis." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {packages.map((p) => (
          <div key={p.id} className="rounded-lg border border-border bg-card p-5 shadow-card space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-primary">{p.code} · {p.pricingMethod}</span>
                <h2 className="font-heading text-lg font-bold text-foreground">{p.name}</h2>
              </div>
              <span className="font-heading text-xl font-bold text-primary tabular-nums">{formatINR(p.basePricePaise)}</span>
            </div>
            <p className="text-xs text-muted-foreground">{p.description}</p>
            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-border/60">
              <div>
                <p className="font-semibold text-[#24814E] mb-1">Included</p>
                <ul className="space-y-0.5 text-muted-foreground">{p.includedServices.map((s) => <li key={s}>• {s}</li>)}</ul>
              </div>
              <div>
                <p className="font-semibold text-[#BF4448] mb-1">Excluded</p>
                <ul className="space-y-0.5 text-muted-foreground">{p.excludedServices.map((s) => <li key={s}>• {s}</li>)}</ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RateCardsPage() {
  const rates = useLiveQuery(() => db.rateCards.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Rate Cards" subtitle="Local, intercity, vehicle hire, labour, material, and storage rates." />
      <DataTable
        data={rates}
        searchKeys={['code', 'name', 'category', 'zone']}
        statusFilterKey="category"
        statusOptions={['Local Relocation', 'Intercity Relocation', 'Vehicle Hire', 'Packing Labour', 'Packing Materials', 'Unpacking', 'Storage', 'Additional']}
        exportFilename="leo-rate-cards.csv"
        columns={[
          { key: 'code', header: 'Code', exportValue: (r) => r.code, render: (r) => <span className="font-semibold text-primary">{r.code}</span> },
          { key: 'name', header: 'Rate Name', exportValue: (r) => r.name, render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'cat', header: 'Category', render: (r) => r.category },
          { key: 'basis', header: 'Basis', render: (r) => r.pricingBasis },
          { key: 'rate', header: 'Unit Rate', exportValue: (r) => r.unitRatePaise / 100, render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.unitRatePaise)}</span> },
          { key: 'min', header: 'Minimum', render: (r) => <span className="tabular-nums">{formatINR(r.minimumChargePaise)}</span> },
          { key: 'band', header: 'Property / Distance', render: (r) => <span className="text-xs text-muted-foreground">{r.propertySizeBand} · {r.distanceBand}</span> },
        ]}
      />
    </div>
  );
}

export function ApprovalsPage() {
  const approvals = useLiveQuery(() => db.discountApprovals.toArray(), []) ?? [];
  const decide = async (id: string, status: 'Approved' | 'Rejected') => {
    await db.discountApprovals.update(id, { status, approverName: 'Senthil Nathan', decisionDate: new Date().toISOString().slice(0, 10), updatedAt: new Date().toISOString() });
    toast.success(`Request ${status.toLowerCase()}.`);
  };
  return (
    <div className="space-y-5">
      <PageHeader title="Discount & Rate Approvals" subtitle="Review requested quotation discounts, corporate rates, and margin impact." />
      <DataTable
        data={approvals}
        searchKeys={['quotationNumber', 'customerName', 'approvalType']}
        statusFilterKey="status"
        statusOptions={['Pending', 'Approved', 'Rejected']}
        columns={[
          { key: 'q', header: 'Quotation #', render: (r) => <span className="font-semibold text-primary">{r.quotationNumber}</span> },
          { key: 'c', header: 'Customer', render: (r) => r.customerName },
          { key: 't', header: 'Approval Type', render: (r) => r.approvalType },
          { key: 'adj', header: 'Adjustment', render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.requestedAdjustmentPaise)}</span> },
          { key: 'm', header: 'Margin Impact', render: (r) => <span className="text-[#BF4448] font-medium">−{r.marginImpactPct.toFixed(1)}%</span> },
          { key: 's', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'act',
            header: 'Decision',
            render: (r) =>
              r.status === 'Pending' ? (
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => decide(r.id, 'Approved')} className="inline-flex items-center gap-1 rounded bg-[#24814E] text-white px-2 py-1 text-[11px] font-semibold"><Check className="h-3 w-3" /> Approve</button>
                  <button type="button" onClick={() => decide(r.id, 'Rejected')} className="inline-flex items-center gap-1 rounded bg-[#BF4448] text-white px-2 py-1 text-[11px] font-semibold"><X className="h-3 w-3" /> Reject</button>
                </div>
              ) : (
                <span className="text-[11px] text-muted-foreground">{r.approverName ?? '—'}</span>
              ),
          },
        ]}
      />
    </div>
  );
}
