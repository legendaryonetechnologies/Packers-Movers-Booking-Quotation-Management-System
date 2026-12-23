import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/utils/format';

export function StorageUnitsPage() {
  const units = useLiveQuery(() => db.storageUnits.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Storage Units & Custody" subtitle="Customer goods stored in dedicated units are tracked as third-party custody, not business-owned stock." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {units.map((u) => (
          <div key={u.id} className="rounded-lg border border-border bg-card p-4 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-heading text-base font-bold text-primary">{u.code}</span>
              <StatusBadge status={u.availability === 'Occupied' ? 'Active Storage' : u.availability} />
            </div>
            <p className="text-xs font-medium">{u.category} · {u.capacityM3} m³</p>
            <p className="text-[11px] text-muted-foreground">{u.warehouse}</p>
            <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{u.activeCustomerName ?? 'Vacant'}</span>
              <span className="font-bold tabular-nums">{formatINR(u.monthlyRatePaise)}/mo</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StorageRequestsPage({ title = 'Storage Requests & Custody' }: { title?: string }) {
  const requests = useLiveQuery(() => db.storageRequests.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title={title} subtitle="Check-in, custody tracking, partial release, and billing for temporary household goods storage." />
      <DataTable
        data={requests}
        searchKeys={['requestNumber', 'customerName', 'storageUnitCode', 'bookingNumber']}
        statusFilterKey="status"
        statusOptions={['Requested', 'Reserved', 'Active Storage', 'Released', 'Closed']}
        exportFilename="leo-storage-requests.csv"
        columns={[
          { key: 'num', header: 'Request #', render: (r) => <span className="font-semibold text-primary">{r.requestNumber}</span> },
          { key: 'cust', header: 'Customer', render: (r) => <div><p className="font-medium">{r.customerName}</p><p className="text-[11px] text-muted-foreground">{r.bookingNumber ?? '—'}</p></div> },
          { key: 'unit', header: 'Unit', render: (r) => r.storageUnitCode ?? '—' },
          { key: 'cap', header: 'Volume / Ctns', render: (r) => `${r.requiredCapacityM3} m³ · ${r.cartonCount} ctns` },
          { key: 'period', header: 'Period', render: (r) => <span className="text-xs">{formatDate(r.startDate)} → {formatDate(r.expectedEndDate)}</span> },
          { key: 'rate', header: 'Billed', render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.billedPaise)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
}
