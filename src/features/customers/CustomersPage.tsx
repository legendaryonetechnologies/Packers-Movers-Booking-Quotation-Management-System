import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/utils/format';
import type { Customer } from '@/types';

export function CustomersPage() {
  const { selectedBranchId } = useAppStore();
  const [selected, setSelected] = useState<Customer | null>(null);
  const customers = useLiveQuery(() => db.customers.toArray(), []) ?? [];
  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];

  const filtered = selectedBranchId === 'all' ? customers : customers.filter((c) => c.branchId === selectedBranchId);

  return (
    <div className="space-y-5">
      <PageHeader title="Customer Directory" subtitle="Residential, corporate, and repeat relocation accounts with linked move history." />
      <DataTable
        data={filtered}
        searchKeys={['code', 'name', 'city', 'phone', 'category']}
        statusFilterKey="category"
        statusOptions={['Residential Customer', 'Corporate Customer', 'Office Relocation Customer', 'Regular Customer', 'Referral Customer']}
        exportFilename="leo-customers.csv"
        onRowClick={setSelected}
        columns={[
          { key: 'code', header: 'Code', sortValue: (r) => r.code, exportValue: (r) => r.code, render: (r) => <span className="font-semibold text-primary">{r.code}</span> },
          { key: 'name', header: 'Customer Name', sortValue: (r) => r.name, exportValue: (r) => r.name, render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'cat', header: 'Category', exportValue: (r) => r.category, render: (r) => <span className="text-xs text-muted-foreground">{r.category}</span> },
          { key: 'city', header: 'City', sortValue: (r) => r.city, exportValue: (r) => r.city, render: (r) => r.city },
          { key: 'phone', header: 'Demo Phone', exportValue: (r) => r.phone, render: (r) => r.phone },
          { key: 'terms', header: 'Payment Terms', render: (r) => <span className="text-xs">{r.paymentTerms}</span> },
          { key: 'active', header: 'Status', render: (r) => <StatusBadge status={r.active ? 'Confirmed' : 'Inactive'} /> },
        ]}
      />

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ''} subtitle={`${selected?.code} · ${selected?.category}`} size="lg">
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-md bg-surface/60 p-3">
              <div><p className="text-muted-foreground">City</p><p className="font-semibold">{selected.city}</p></div>
              <div><p className="text-muted-foreground">Demo Phone</p><p className="font-semibold">{selected.phone}</p></div>
              <div><p className="text-muted-foreground">Terms</p><p className="font-semibold">{selected.paymentTerms}</p></div>
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold mb-2">Relocation Bookings</h3>
              <div className="space-y-2">
                {bookings.filter((b) => b.customerId === selected.id).map((b) => (
                  <div key={b.id} className="rounded border border-border p-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-primary">{b.bookingNumber}</p>
                      <p className="text-muted-foreground">{b.originCity} → {b.destinationCity} · {formatDate(b.moveDate)}</p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={b.stage} />
                      <p className="font-semibold tabular-nums mt-0.5">{formatINR(b.totalWithTaxPaise)}</p>
                    </div>
                  </div>
                ))}
                {bookings.filter((b) => b.customerId === selected.id).length === 0 && (
                  <p className="text-muted-foreground">No bookings linked yet.</p>
                )}
              </div>
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold mb-2">Invoices</h3>
              <div className="space-y-2">
                {invoices.filter((i) => i.customerId === selected.id).map((inv) => (
                  <div key={inv.id} className="rounded border border-border p-2.5 flex items-center justify-between">
                    <span className="font-semibold">{inv.invoiceNumber}</span>
                    <span className="tabular-nums">Total: {formatINR(inv.totalPaise)} · Due: {formatINR(inv.outstandingPaise)}</span>
                    <StatusBadge status={inv.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
