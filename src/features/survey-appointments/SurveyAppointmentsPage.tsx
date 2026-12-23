import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/utils/format';

export function SurveyAppointmentsPage() {
  const appointments = useLiveQuery(() => db.surveyAppointments.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Survey Appointments" subtitle="Pre-move on-site, telephone, and video survey scheduling (demonstration records)." />
      <DataTable
        data={appointments}
        searchKeys={['surveyRef', 'customerName', 'executiveName', 'location']}
        statusFilterKey="status"
        statusOptions={['Requested', 'Scheduled', 'Confirmed', 'Completed', 'Rescheduled', 'Cancelled']}
        exportFilename="leo-survey-appointments.csv"
        columns={[
          { key: 'ref', header: 'Survey Ref', exportValue: (r) => r.surveyRef, render: (r) => <span className="font-semibold text-primary">{r.surveyRef}</span> },
          { key: 'cust', header: 'Customer', exportValue: (r) => r.customerName, render: (r) => r.customerName },
          { key: 'type', header: 'Survey Type', exportValue: (r) => r.surveyType, render: (r) => r.surveyType },
          { key: 'exec', header: 'Executive', exportValue: (r) => r.executiveName, render: (r) => r.executiveName },
          { key: 'date', header: 'Date & Window', sortValue: (r) => r.surveyDate, exportValue: (r) => r.surveyDate, render: (r) => `${formatDate(r.surveyDate)} · ${r.timeWindow}` },
          { key: 'status', header: 'Status', exportValue: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
}
