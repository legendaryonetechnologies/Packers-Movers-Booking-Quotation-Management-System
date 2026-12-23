import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/utils/format';

export function MaterialsPage() {
  const materials = useLiveQuery(() => db.materials.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Packing Material Stock" subtitle="Cartons, bubble wrap, stretch film, tape, blankets, and labels with live reorder alerts." />
      <DataTable
        data={materials}
        searchKeys={['code', 'name', 'category', 'warehouse']}
        statusFilterKey="classification"
        statusOptions={['Consumable', 'Reusable']}
        exportFilename="leo-packing-materials.csv"
        columns={[
          { key: 'code', header: 'Code', exportValue: (r) => r.code, render: (r) => <span className="font-semibold text-primary">{r.code}</span> },
          { key: 'name', header: 'Material Name', exportValue: (r) => r.name, render: (r) => <div><p className="font-medium">{r.name}</p><p className="text-[11px] text-muted-foreground">{r.warehouse}</p></div> },
          { key: 'cls', header: 'Type', render: (r) => <span className="text-xs">{r.classification}</span> },
          { key: 'stk', header: 'Physical', exportValue: (r) => r.physicalStock, render: (r) => <span className="tabular-nums">{r.physicalStock} {r.unit}</span> },
          { key: 'alc', header: 'Allocated', render: (r) => <span className="tabular-nums text-muted-foreground">{r.allocatedQty}</span> },
          { key: 'avl', header: 'Available', sortValue: (r) => r.physicalStock - r.allocatedQty, render: (r) => {
            const avail = r.physicalStock - r.allocatedQty;
            return <span className={`tabular-nums font-bold ${avail <= r.reorderLevel ? 'text-[#BF4448]' : 'text-[#24814E]'}`}>{avail}</span>;
          }},
          { key: 'cost', header: 'Unit Cost', render: (r) => <span className="tabular-nums">{formatINR(r.unitCostPaise)}</span> },
          { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.physicalStock - r.allocatedQty <= r.reorderLevel ? 'Low Stock' : 'Available'} /> },
        ]}
      />
    </div>
  );
}

export function MaterialIssuesPage() {
  const movements = useLiveQuery(() => db.materialMovements.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Material Movements & Issues" subtitle="Track purchase receipts, crew issues, consumption reconciliation, and unused material returns." />
      <DataTable
        data={movements}
        searchKeys={['refNumber', 'materialName', 'bookingNumber', 'crewCode']}
        statusFilterKey="type"
        statusOptions={['Purchase Receipt', 'Allocation', 'Issue', 'Consumption', 'Return']}
        exportFilename="leo-material-movements.csv"
        columns={[
          { key: 'ref', header: 'Ref #', render: (r) => <span className="font-semibold text-primary">{r.refNumber}</span> },
          { key: 'type', header: 'Type', render: (r) => r.type },
          { key: 'mat', header: 'Material', render: (r) => r.materialName },
          { key: 'qty', header: 'Qty', render: (r) => <span className="tabular-nums font-semibold">{r.quantity}</span> },
          { key: 'bk', header: 'Booking / Crew', render: (r) => <span className="text-xs">{r.bookingNumber ?? '—'} · {r.crewCode ?? '—'}</span> },
          { key: 'tot', header: 'Value', render: (r) => <span className="tabular-nums">{formatINR(r.totalCostPaise)}</span> },
          { key: 'dt', header: 'Date', render: (r) => formatDate(r.date) },
        ]}
      />
    </div>
  );
}

export function SuppliersPage() {
  const suppliers = useLiveQuery(() => db.suppliers.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Packing Material Suppliers" subtitle="Corrugated box, film, wrap, and protective equipment vendors." />
      <DataTable
        data={suppliers}
        searchKeys={['code', 'name', 'city']}
        columns={[
          { key: 'code', header: 'Code', render: (r) => <span className="font-semibold text-primary">{r.code}</span> },
          { key: 'name', header: 'Supplier Name', render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'cat', header: 'Categories', render: (r) => r.categories.join(', ') },
          { key: 'city', header: 'City', render: (r) => r.city },
          { key: 'terms', header: 'Terms', render: (r) => r.paymentTerms },
          { key: 'ph', header: 'Demo Contact', render: (r) => r.phone },
        ]}
      />
    </div>
  );
}
