import { useLiveQuery } from 'dexie-react-hooks';
import { Star } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/utils/format';

export function ClaimsPage() {
  const claims = useLiveQuery(() => db.damageClaims.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Damage Reports & Customer Claims" subtitle="Pre-move vs destination condition comparisons and local adjustment tracking (no real insurance policies issued)." />
      <DataTable
        data={claims}
        searchKeys={['claimNumber', 'bookingNumber', 'customerName', 'itemOrCarton']}
        statusFilterKey="status"
        statusOptions={['Registered', 'Under Review', 'Approved', 'Rejected', 'Resolved', 'Closed']}
        exportFilename="leo-damage-claims.csv"
        columns={[
          { key: 'num', header: 'Claim #', exportValue: (r) => r.claimNumber, render: (r) => <span className="font-semibold text-[#BF4448]">{r.claimNumber}</span> },
          { key: 'bk', header: 'Booking / Customer', render: (r) => <div><p className="font-medium">{r.bookingNumber}</p><p className="text-[11px] text-muted-foreground">{r.customerName}</p></div> },
          { key: 'item', header: 'Item / Carton', render: (r) => r.itemOrCarton },
          { key: 'cond', header: 'Pre → Dest Condition', render: (r) => <span className="text-xs text-muted-foreground">{r.preMoveCondition} → {r.destinationCondition}</span> },
          { key: 'comp', header: 'Demo Adj.', render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.compensationPaise)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
}

export function ComplaintsPage() {
  const complaints = useLiveQuery(() => db.complaints.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Service Complaints" subtitle="Track customer concerns, SLA targets, and resolution outcomes." />
      <DataTable
        data={complaints}
        searchKeys={['complaintNumber', 'customerName', 'category', 'bookingNumber']}
        statusFilterKey="status"
        statusOptions={['Open', 'In Progress', 'Resolved', 'Closed']}
        columns={[
          { key: 'num', header: 'Complaint #', render: (r) => <span className="font-semibold text-primary">{r.complaintNumber}</span> },
          { key: 'cust', header: 'Customer', render: (r) => <div><p className="font-medium">{r.customerName}</p><p className="text-[11px] text-muted-foreground">{r.bookingNumber ?? '—'}</p></div> },
          { key: 'cat', header: 'Category', render: (r) => r.category },
          { key: 'prio', header: 'Priority', render: (r) => <span className={`text-xs font-semibold ${r.priority === 'High' ? 'text-[#BF4448]' : 'text-muted-foreground'}`}>{r.priority}</span> },
          { key: 'dt', header: 'Reported', render: (r) => formatDate(r.reportedDate) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status === 'Open' ? 'Pending' : r.status === 'In Progress' ? 'Packing' : r.status} /> },
        ]}
      />
    </div>
  );
}

export function FeedbackPage() {
  const feedback = useLiveQuery(() => db.feedback.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Customer Feedback (Demo)" subtitle="Seeded demonstration ratings and reviews — not verified real customer testimonials." />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {feedback.map((fb) => (
          <div key={fb.id} className="rounded-lg border border-border bg-card p-4 shadow-card space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-primary">{fb.bookingNumber}</span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A77435]">
                <Star className="h-3.5 w-3.5 fill-[#A77435]" /> {fb.overallRating.toFixed(1)}
              </span>
            </div>
            <p className="text-sm font-semibold text-foreground">{fb.customerName}</p>
            <p className="text-xs text-muted-foreground italic">"{fb.comments}"</p>
            <div className="pt-2 border-t border-border/60 flex justify-between text-[10px] text-muted-foreground">
              <span>Packing: {fb.packingRating}/5 · Staff: {fb.staffRating}/5 · Delivery: {fb.deliveryRating}/5</span>
              <span>{formatDate(fb.date)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
