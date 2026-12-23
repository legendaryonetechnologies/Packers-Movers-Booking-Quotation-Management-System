import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { checkResourceConflict } from '@/domain/scheduling/conflicts';
import { formatDate, formatINR } from '@/utils/format';
import type { RelocationBooking } from '@/types';

export function BookingsPage({ title = 'Relocation Bookings' }: { title?: string }) {
  const { selectedBranchId, userName, roleId } = useAppStore();
  const [selected, setSelected] = useState<RelocationBooking | null>(null);
  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const crews = useLiveQuery(() => db.crews.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const assignments = useLiveQuery(() => db.resourceAssignments.toArray(), []) ?? [];
  const cartons = useLiveQuery(() => db.cartons.toArray(), []) ?? [];

  const filtered = (selectedBranchId === 'all' ? bookings : bookings.filter((b) => b.branchId === selectedBranchId))
    .slice()
    .sort((a, b) => (a.bookingNumber === 'LEO-MOVE-0042' ? -1 : b.bookingNumber === 'LEO-MOVE-0042' ? 1 : b.moveDate.localeCompare(a.moveDate)));

  const assignCrew = async (crewId: string) => {
    if (!selected) return;
    const crew = crews.find((c) => c.id === crewId);
    if (!crew) return;
    const conflict = checkResourceConflict(assignments, 'crew', crewId, selected.moveDate, selected.moveDate, selected.id);
    if (conflict.hasConflict) {
      toast.error(`Conflict: ${crew.code} is already assigned to ${conflict.conflictingAssignments[0].bookingNumber} on ${formatDate(selected.moveDate)}.`);
      return;
    }
    await db.bookings.update(selected.id, { assignedCrewId: crew.id, assignedCrewCode: crew.code, updatedAt: new Date().toISOString() });
    await logActivity(userName, roleId, 'Bookings', 'Assigned Crew', `Assigned ${crew.code} to ${selected.bookingNumber}`, selected.bookingNumber);
    setSelected({ ...selected, assignedCrewId: crew.id, assignedCrewCode: crew.code });
    toast.success(`Assigned ${crew.code} to ${selected.bookingNumber}`);
  };

  const assignVehicle = async (vehId: string) => {
    if (!selected) return;
    const veh = vehicles.find((v) => v.id === vehId);
    if (!veh) return;
    if (veh.status === 'Under Maintenance') {
      toast.error(`${veh.code} is Under Maintenance and cannot be assigned.`);
      return;
    }
    const conflict = checkResourceConflict(assignments, 'vehicle', vehId, selected.moveDate, selected.expectedDeliveryDate || selected.moveDate, selected.id);
    if (conflict.hasConflict) {
      toast.error(`Conflict: ${veh.code} is already reserved for ${conflict.conflictingAssignments[0].bookingNumber}.`);
      return;
    }
    await db.bookings.update(selected.id, { assignedVehicleId: veh.id, assignedVehicleCode: veh.code, updatedAt: new Date().toISOString() });
    await logActivity(userName, roleId, 'Bookings', 'Assigned Vehicle', `Assigned ${veh.code} to ${selected.bookingNumber}`, selected.bookingNumber);
    setSelected({ ...selected, assignedVehicleId: veh.id, assignedVehicleCode: veh.code });
    toast.success(`Assigned ${veh.code} to ${selected.bookingNumber}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader title={title} subtitle="Confirmed household and office relocations with real-time crew & vehicle conflict validation." />
      <DataTable
        data={filtered}
        searchKeys={['bookingNumber', 'customerName', 'originCity', 'destinationCity', 'assignedCrewCode', 'assignedVehicleCode']}
        statusFilterKey="status"
        statusOptions={['Confirmed', 'Advance Pending', 'Ready for Packing', 'Move In Progress', 'Delivered', 'Completed', 'Cancelled']}
        exportFilename="leo-bookings.csv"
        onRowClick={setSelected}
        columns={[
          { key: 'num', header: 'Booking #', sortValue: (r) => r.bookingNumber, exportValue: (r) => r.bookingNumber, render: (r) => <span className="font-semibold text-primary">{r.bookingNumber}</span> },
          { key: 'cust', header: 'Customer', sortValue: (r) => r.customerName, exportValue: (r) => r.customerName, render: (r) => <div><p className="font-medium">{r.customerName}</p><p className="text-[11px] text-muted-foreground">{r.propertyType}</p></div> },
          { key: 'route', header: 'Route', exportValue: (r) => `${r.originCity} -> ${r.destinationCity}`, render: (r) => `${r.originCity} → ${r.destinationCity}` },
          { key: 'date', header: 'Move Date', sortValue: (r) => r.moveDate, exportValue: (r) => r.moveDate, render: (r) => formatDate(r.moveDate) },
          { key: 'res', header: 'Crew / Vehicle', render: (r) => <span className="text-xs">{r.assignedCrewCode ?? '—'} · {r.assignedVehicleCode ?? '—'}</span> },
          { key: 'amt', header: 'Subtotal / Adv.', sortValue: (r) => r.approvedAmountPaise, exportValue: (r) => r.approvedAmountPaise / 100, render: (r) => <div className="tabular-nums text-xs"><p className="font-semibold">{formatINR(r.approvedAmountPaise)}</p><p className="text-muted-foreground">Adv: {formatINR(r.advancePaidPaise)}</p></div> },
          { key: 'stage', header: 'Stage', render: (r) => <StatusBadge status={r.stage} /> },
        ]}
      />

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `${selected.bookingNumber} — ${selected.customerName}` : ''} subtitle={selected ? `${selected.originCity} → ${selected.destinationCity} · ${selected.packageName}` : ''} size="lg">
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-md bg-surface/60 p-3">
              <div><p className="text-muted-foreground">Move Date</p><p className="font-semibold">{formatDate(selected.moveDate)}</p></div>
              <div><p className="text-muted-foreground">Volume / Weight</p><p className="font-semibold">{selected.estimatedVolumeM3} m³ / {selected.estimatedWeightKg} kg</p></div>
              <div><p className="text-muted-foreground">Est. Cartons</p><p className="font-semibold">{selected.estimatedCartons}</p></div>
              <div><p className="text-muted-foreground">Status</p><StatusBadge status={selected.stage} /></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-md border border-border p-3 space-y-2">
                <label className="font-semibold block">Assigned Packing Crew (Conflict-checked)</label>
                <select value={selected.assignedCrewId ?? ''} onChange={(e) => assignCrew(e.target.value)} className="w-full rounded border border-border bg-background px-2.5 py-1.5">
                  <option value="">Select crew…</option>
                  {crews.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
                </select>
              </div>
              <div className="rounded-md border border-border p-3 space-y-2">
                <label className="font-semibold block">Assigned Vehicle (Conflict-checked)</label>
                <select value={selected.assignedVehicleId ?? ''} onChange={(e) => assignVehicle(e.target.value)} className="w-full rounded border border-border bg-background px-2.5 py-1.5">
                  <option value="">Select vehicle…</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.code} — {v.brand} {v.model} ({v.status})</option>)}
                </select>
              </div>
            </div>

            <div className="rounded-md border border-border p-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div><p className="text-muted-foreground">Subtotal (Pre-tax)</p><p className="font-bold tabular-nums">{formatINR(selected.approvedAmountPaise)}</p></div>
              <div><p className="text-muted-foreground">Demo Tax</p><p className="font-bold tabular-nums">{formatINR(selected.taxAmountPaise)}</p></div>
              <div><p className="text-muted-foreground">Advance Paid</p><p className="font-bold text-[#24814E] tabular-nums">{formatINR(selected.advancePaidPaise)}</p></div>
              <div><p className="text-muted-foreground">Balance (Pre-tax)</p><p className="font-bold text-primary tabular-nums">{formatINR(Math.max(0, selected.approvedAmountPaise - selected.advancePaidPaise))}</p></div>
            </div>

            <div>
              <p className="font-semibold mb-1.5">Linked Cartons ({cartons.filter((c) => c.bookingId === selected.id).length})</p>
              <div className="flex flex-wrap gap-1.5">
                {cartons.filter((c) => c.bookingId === selected.id).slice(0, 12).map((c) => (
                  <span key={c.id} className="rounded bg-surface px-2 py-1 text-[11px] font-mono">{c.barcode}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
