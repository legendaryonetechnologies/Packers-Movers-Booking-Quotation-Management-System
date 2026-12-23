import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarDays, MapPin, Truck } from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/utils/format';

export function MoveCalendarPage() {
  const { selectedBranchId } = useAppStore();
  const [tab, setTab] = useState<'moves' | 'surveys'>('moves');
  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const surveys = useLiveQuery(() => db.surveyAppointments.toArray(), []) ?? [];

  const fBookings = (selectedBranchId === 'all' ? bookings : bookings.filter((b) => b.branchId === selectedBranchId))
    .slice()
    .sort((a, b) => b.moveDate.localeCompare(a.moveDate));
  const fSurveys = (selectedBranchId === 'all' ? surveys : surveys.filter((s) => s.branchId === selectedBranchId))
    .slice()
    .sort((a, b) => b.surveyDate.localeCompare(a.surveyDate));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Move Calendar & Schedule"
        subtitle="Scheduled relocations, pre-move survey appointments, and resource allocation agenda."
        actions={
          <div className="inline-flex rounded-md border border-border bg-card p-0.5">
            <button type="button" onClick={() => setTab('moves')} className={`px-3 py-1.5 rounded text-xs font-semibold ${tab === 'moves' ? 'bg-primary text-white' : 'text-muted-foreground'}`}>
              Relocation Moves ({fBookings.length})
            </button>
            <button type="button" onClick={() => setTab('surveys')} className={`px-3 py-1.5 rounded text-xs font-semibold ${tab === 'surveys' ? 'bg-primary text-white' : 'text-muted-foreground'}`}>
              Survey Calendar ({fSurveys.length})
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {tab === 'moves'
          ? fBookings.map((b) => (
              <div key={b.id} className="rounded-lg border border-border bg-card p-4 shadow-card space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                    <CalendarDays className="h-3.5 w-3.5" /> {formatDate(b.moveDate)}
                  </span>
                  <StatusBadge status={b.stage} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{b.bookingNumber} — {b.customerName}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3" /> {b.originCity} → {b.destinationCity} ({b.propertyType})
                  </p>
                </div>
                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Truck className="h-3 w-3" /> {b.assignedVehicleCode ?? 'Unassigned'}</span>
                  <span>Crew: {b.assignedCrewCode ?? 'Unassigned'}</span>
                </div>
              </div>
            ))
          : fSurveys.map((s) => (
              <div key={s.id} className="rounded-lg border border-border bg-card p-4 shadow-card space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#8267AC]">{formatDate(s.surveyDate)} · {s.timeWindow}</span>
                  <StatusBadge status={s.status} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{s.surveyRef} — {s.customerName}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.surveyType}</p>
                </div>
                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Exec: {s.executiveName}</span>
                  <span>{s.durationMinutes} min</span>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
