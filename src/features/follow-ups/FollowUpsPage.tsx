import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/utils/format';

export function FollowUpsPage() {
  const followUps = useLiveQuery(() => db.followUps.toArray(), []) ?? [];
  const markDone = async (id: string) => {
    await db.followUps.update(id, { status: 'Completed', outcome: 'Completed (Demo)', updatedAt: new Date().toISOString() });
    toast.success('Follow-up marked completed.');
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Sales Follow-ups" subtitle="Scheduled customer follow-up reminders. No external calls, SMS or emails are sent." />
      <DataTable
        data={followUps}
        searchKeys={['customerName', 'enquiryNumber', 'type', 'assignedExecutiveName']}
        statusFilterKey="status"
        statusOptions={['Pending', 'Completed', 'Rescheduled', 'Cancelled']}
        columns={[
          { key: 'cust', header: 'Customer', render: (r) => <div><p className="font-medium">{r.customerName}</p><p className="text-[11px] text-muted-foreground">{r.enquiryNumber ?? '—'}</p></div> },
          { key: 'type', header: 'Type', render: (r) => r.type },
          { key: 'date', header: 'Scheduled', sortValue: (r) => r.scheduledDate, render: (r) => `${formatDate(r.scheduledDate)} · ${r.scheduledTime}` },
          { key: 'exec', header: 'Executive', render: (r) => r.assignedExecutiveName },
          { key: 'prio', header: 'Priority', render: (r) => <span className={`text-xs font-semibold ${r.priority === 'High' ? 'text-[#BF4448]' : 'text-muted-foreground'}`}>{r.priority}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'act',
            header: 'Action',
            render: (r) =>
              r.status === 'Pending' ? (
                <button type="button" onClick={() => markDone(r.id)} className="inline-flex items-center gap-1 rounded bg-surface hover:bg-[#24814E] hover:text-white px-2 py-1 text-[11px] font-semibold transition-colors">
                  <CheckCircle2 className="h-3 w-3" /> Complete
                </button>
              ) : (
                <span className="text-[11px] text-muted-foreground">Done</span>
              ),
          },
        ]}
      />
    </div>
  );
}
