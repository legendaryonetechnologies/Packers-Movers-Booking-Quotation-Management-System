import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Kanban, Table2, ArrowRight, Truck, UsersRound, Package } from 'lucide-react';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DataTable } from '@/components/ui/DataTable';
import { formatDate, formatINR } from '@/utils/format';
import type { MoveStage, RelocationBooking } from '@/types';

const STAGES: MoveStage[] = [
  'Confirmed Booking',
  'Packing Scheduled',
  'Packing In Progress',
  'Loaded',
  'In Transit',
  'Delivered',
  'Unpacking',
  'Completed',
];

export function CommandCentrePage() {
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const { selectedBranchId, userName, roleId } = useAppStore();
  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const filtered = selectedBranchId === 'all' ? bookings : bookings.filter((b) => b.branchId === selectedBranchId);

  const advanceStage = async (booking: RelocationBooking) => {
    const idx = STAGES.indexOf(booking.stage);
    if (idx === -1 || idx >= STAGES.length - 1) return;
    if (!booking.assignedCrewId || !booking.assignedVehicleId) {
      toast.error('Assign both a packing crew and vehicle before advancing operations.');
      return;
    }
    const nextStage = STAGES[idx + 1];
    const nextStatus =
      nextStage === 'Completed' ? 'Completed' : nextStage === 'Delivered' || nextStage === 'Unpacking' ? 'Delivered' : 'Move In Progress';
    await db.bookings.update(booking.id, {
      stage: nextStage,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    });
    await logActivity(userName, roleId, 'Command Centre', 'Stage Updated', `Moved ${booking.bookingNumber} from ${booking.stage} to ${nextStage}`, booking.bookingNumber);
    toast.success(`${booking.bookingNumber} advanced to ${nextStage}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Relocation Command Centre"
        subtitle="End-to-end operational control board from booking confirmation through unloading and handover."
        actions={
          <div className="inline-flex rounded-md border border-border bg-card p-0.5">
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${view === 'kanban' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Kanban className="h-3.5 w-3.5" /> Kanban
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${view === 'table' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Table2 className="h-3.5 w-3.5" /> Table
            </button>
          </div>
        }
      />

      {view === 'kanban' ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3.5 min-w-max">
            {STAGES.map((stage) => {
              const items = filtered.filter((b) => b.stage === stage);
              return (
                <div key={stage} className="w-[270px] rounded-lg border border-border bg-surface/50 flex flex-col max-h-[72vh]">
                  <div className="p-3 border-b border-border flex items-center justify-between">
                    <StatusBadge status={stage} />
                    <span className="text-xs font-bold text-muted-foreground tabular-nums">{items.length}</span>
                  </div>
                  <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                    {items.length === 0 ? (
                      <p className="text-center py-6 text-xs text-muted-foreground">No jobs in this stage</p>
                    ) : (
                      items.map((b) => (
                        <div key={b.id} className="rounded-md border border-border bg-card p-3 shadow-card space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-primary">{b.bookingNumber}</span>
                            <span className="text-[10px] text-muted-foreground tabular-nums">{formatDate(b.moveDate)}</span>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-foreground">{b.customerName}</p>
                            <p className="text-[11px] text-muted-foreground">{b.originCity} → {b.destinationCity}</p>
                          </div>
                          <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[10px] text-muted-foreground">
                            <span className="inline-flex items-center gap-1"><Package className="h-3 w-3" /> {b.estimatedVolumeM3} m³</span>
                            <span className="inline-flex items-center gap-1"><UsersRound className="h-3 w-3" /> {b.assignedCrewCode ?? 'Unassigned'}</span>
                            <span className="inline-flex items-center gap-1"><Truck className="h-3 w-3" /> {b.assignedVehicleCode ?? 'Unassigned'}</span>
                          </div>
                          {stage !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => advanceStage(b)}
                              className="w-full mt-1 inline-flex items-center justify-center gap-1 rounded bg-surface hover:bg-primary hover:text-white py-1.5 text-[11px] font-semibold text-foreground transition-colors"
                            >
                              Advance Stage <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <DataTable
          data={filtered}
          searchKeys={['bookingNumber', 'customerName', 'originCity', 'destinationCity']}
          statusFilterKey="stage"
          statusOptions={STAGES}
          exportFilename="leo-command-centre.csv"
          columns={[
            { key: 'num', header: 'Booking #', sortValue: (r) => r.bookingNumber, exportValue: (r) => r.bookingNumber, render: (r) => <span className="font-semibold text-primary">{r.bookingNumber}</span> },
            { key: 'cust', header: 'Customer', sortValue: (r) => r.customerName, exportValue: (r) => r.customerName, render: (r) => r.customerName },
            { key: 'route', header: 'Route', exportValue: (r) => `${r.originCity} -> ${r.destinationCity}`, render: (r) => `${r.originCity} → ${r.destinationCity}` },
            { key: 'date', header: 'Move Date', sortValue: (r) => r.moveDate, exportValue: (r) => r.moveDate, render: (r) => formatDate(r.moveDate) },
            { key: 'vol', header: 'Volume', sortValue: (r) => r.estimatedVolumeM3, exportValue: (r) => r.estimatedVolumeM3, render: (r) => `${r.estimatedVolumeM3} m³` },
            { key: 'res', header: 'Crew / Vehicle', render: (r) => <span className="text-xs">{r.assignedCrewCode ?? '—'} / {r.assignedVehicleCode ?? '—'}</span> },
            { key: 'amt', header: 'Value', sortValue: (r) => r.totalWithTaxPaise, exportValue: (r) => r.totalWithTaxPaise / 100, render: (r) => <span className="tabular-nums font-medium">{formatINR(r.totalWithTaxPaise)}</span> },
            { key: 'stage', header: 'Stage', render: (r) => <StatusBadge status={r.stage} /> },
          ]}
        />
      )}
    </div>
  );
}
