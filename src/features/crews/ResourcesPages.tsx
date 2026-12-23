import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/utils/format';

export function CrewsPage() {
  const crews = useLiveQuery(() => db.crews.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Packing Crews & Workforce" subtitle="Branch packing teams, supervisors, daily labour costs, and live availability." />
      <DataTable
        data={crews}
        searchKeys={['code', 'name', 'supervisorName']}
        statusFilterKey="availability"
        statusOptions={['Available', 'Assigned', 'On Leave']}
        exportFilename="leo-crews.csv"
        columns={[
          { key: 'code', header: 'Crew Code', exportValue: (r) => r.code, render: (r) => <span className="font-semibold text-primary">{r.code}</span> },
          { key: 'name', header: 'Team Name', exportValue: (r) => r.name, render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'sup', header: 'Supervisor', exportValue: (r) => r.supervisorName, render: (r) => r.supervisorName },
          { key: 'cnt', header: 'Size', render: (r) => `${r.memberCount} members` },
          { key: 'cost', header: 'Daily Cost', exportValue: (r) => r.dailyCostPaise / 100, render: (r) => <span className="tabular-nums">{formatINR(r.dailyCostPaise)}</span> },
          { key: 'avail', header: 'Availability', render: (r) => <StatusBadge status={r.availability} /> },
        ]}
      />
    </div>
  );
}

export function VehiclesPage({ title = 'Vehicle Fleet' }: { title?: string }) {
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title={title} subtitle="Moving trucks, vans, and containers with illustrative cargo volume & payload capacity." />
      <DataTable
        data={vehicles}
        searchKeys={['code', 'brand', 'model', 'registrationRef', 'category']}
        statusFilterKey="status"
        statusOptions={['Available', 'Reserved', 'Loading', 'In Transit', 'Under Maintenance']}
        exportFilename="leo-vehicles.csv"
        columns={[
          { key: 'code', header: 'Vehicle ID', exportValue: (r) => r.code, render: (r) => <span className="font-semibold text-primary">{r.code}</span> },
          { key: 'model', header: 'Vehicle', exportValue: (r) => `${r.brand} ${r.model}`, render: (r) => <div><p className="font-medium">{r.brand} {r.model}</p><p className="text-[11px] text-muted-foreground font-mono">{r.registrationRef}</p></div> },
          { key: 'cat', header: 'Category', render: (r) => r.category },
          { key: 'cap', header: 'Est. Capacity', render: (r) => <span className="tabular-nums text-xs">{r.cargoVolumeM3} m³ · {r.payloadKg} kg</span> },
          { key: 'own', header: 'Ownership', render: (r) => r.ownership },
          { key: 'drv', header: 'Default Driver', render: (r) => r.defaultDriverName ?? '—' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
}

export function DriversPage() {
  const drivers = useLiveQuery(() => db.drivers.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Drivers & Trip Assignments" subtitle="Fictional driver profiles with assigned vehicles and non-sensitive demo document references." />
      <DataTable
        data={drivers}
        searchKeys={['code', 'name', 'assignedVehicleCode', 'phone']}
        statusFilterKey="availability"
        statusOptions={['Available', 'On Trip', 'Off Duty']}
        columns={[
          { key: 'code', header: 'Driver ID', render: (r) => <span className="font-semibold text-primary">{r.code}</span> },
          { key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.name}</span> },
          { key: 'phone', header: 'Demo Contact', render: (r) => r.phone },
          { key: 'veh', header: 'Assigned Vehicle', render: (r) => r.assignedVehicleCode ?? '—' },
          { key: 'ref', header: 'Doc Ref (Demo)', render: (r) => <span className="font-mono text-[11px] text-muted-foreground">{r.docRef}</span> },
          { key: 'avail', header: 'Status', render: (r) => <StatusBadge status={r.availability === 'Available' ? 'Available' : 'In Transit'} /> },
        ]}
      />
    </div>
  );
}
