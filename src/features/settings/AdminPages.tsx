import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Bell, CheckCheck, Download, Upload, RotateCcw, ShieldAlert } from 'lucide-react';
import { db, exportFullBackupJson, restoreFullBackupJson } from '@/database/db';
import { resetAndReseed } from '@/database/seed';
import { ROLES } from '@/config/roles';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { formatDateTime } from '@/utils/format';

export function NotificationsPage() {
  const notifications = useLiveQuery(() => db.notifications.toArray(), []) ?? [];
  const markAllRead = async () => {
    await db.notifications.toCollection().modify({ read: true });
    toast.success('All notifications marked read.');
  };
  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications Centre"
        subtitle="Local operational alerts generated from enquiries, resource conflicts, low stock, claims, and finance."
        actions={
          <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card hover:bg-surface px-3 py-2 text-xs font-semibold">
            <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
          </button>
        }
      />
      <div className="space-y-2.5">
        {notifications.map((n) => (
          <div key={n.id} className={`rounded-lg border p-4 flex items-start justify-between gap-3 ${n.read ? 'border-border bg-card opacity-75' : 'border-primary/40 bg-card shadow-card'}`}>
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-surface p-2 text-primary"><Bell className="h-4 w-4" /></div>
              <div>
                <p className="text-sm font-semibold text-foreground">{n.title} <span className="ml-2 text-[10px] font-bold uppercase text-muted-foreground">{n.category}</span></p>
                <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
              </div>
            </div>
            {!n.read && (
              <button type="button" onClick={() => db.notifications.update(n.id, { read: true })} className="text-[11px] font-semibold text-primary hover:underline shrink-0">
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function BranchesPage() {
  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const staff = useLiveQuery(() => db.staff.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Branches & Staff Directory" subtitle="Multi-branch Tamil Nadu relocation network and assigned team members." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {branches.map((b) => (
          <div key={b.id} className="rounded-lg border border-border bg-card p-5 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-primary">{b.code}</span>
              <span className="text-[11px] text-muted-foreground">{b.hours}</span>
            </div>
            <h2 className="font-heading text-lg font-bold">{b.name}</h2>
            <p className="text-xs text-muted-foreground">{b.address}</p>
            <p className="text-xs"><strong>Manager:</strong> {b.managerName} · {b.phone}</p>
            <p className="text-[11px] text-muted-foreground">Zones: {b.zones.join(', ')}</p>
          </div>
        ))}
      </div>
      <DataTable
        data={staff}
        searchKeys={['employeeId', 'name', 'role', 'department']}
        columns={[
          { key: 'id', header: 'Emp ID', render: (r) => <span className="font-semibold text-primary">{r.employeeId}</span> },
          { key: 'name', header: 'Name', render: (r) => r.name },
          { key: 'role', header: 'Role', render: (r) => r.role },
          { key: 'dept', header: 'Department', render: (r) => r.department },
          { key: 'ph', header: 'Demo Phone', render: (r) => r.phone },
        ]}
      />
    </div>
  );
}

export function RolesPage() {
  const { roleId, setRole } = useAppStore();
  return (
    <div className="space-y-5">
      <PageHeader title="Roles & Simulated Permissions" subtitle="Switch roles to demonstrate workflow-level visibility. Frontend permissions do not provide real security isolation." />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ROLES.map((r) => (
          <div key={r.id} className={`rounded-lg border p-4 space-y-2.5 ${roleId === r.id ? 'border-primary bg-primary/5' : 'border-border bg-card'}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold">{r.label}</h2>
              {roleId === r.id && <span className="rounded-full bg-primary text-white px-2 py-0.5 text-[10px] font-bold">Active</span>}
            </div>
            <p className="text-xs text-muted-foreground">{r.description}</p>
            <p className="text-[11px]">Demo User: <strong>{r.defaultUser}</strong></p>
            <button type="button" onClick={() => { setRole(r.id); toast.success(`Switched to ${r.label} view`); }} className="w-full rounded-md border border-border bg-surface hover:bg-primary hover:text-white py-1.5 text-xs font-semibold transition-colors">
              Switch to {r.label}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage() {
  const settings = useLiveQuery(() => db.settings.get('default'), []);
  const { theme, setTheme } = useAppStore();
  return (
    <div className="space-y-5">
      <PageHeader title="Application Settings" subtitle="Business defaults, pricing assumptions, and interface theme preferences." />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-border bg-card p-5 shadow-card space-y-3 text-sm">
          <h2 className="font-heading text-base font-bold">Business &amp; Pricing Defaults</h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded bg-surface/60 p-3"><p className="text-muted-foreground">Default Demo Tax</p><p className="font-bold text-base">{settings?.defaultTaxRatePct ?? 18}%</p></div>
            <div className="rounded bg-surface/60 p-3"><p className="text-muted-foreground">Packing Vol. Allowance</p><p className="font-bold text-base">{settings?.defaultPackingAllowancePct ?? 15}%</p></div>
            <div className="rounded bg-surface/60 p-3"><p className="text-muted-foreground">Booking Advance</p><p className="font-bold text-base">{settings?.defaultAdvancePct ?? 20}%</p></div>
            <div className="rounded bg-surface/60 p-3"><p className="text-muted-foreground">Quote Validity</p><p className="font-bold text-base">{settings?.quotationValidityDays ?? 14} days</p></div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5 shadow-card space-y-3">
          <h2 className="font-heading text-base font-bold">Appearance</h2>
          <div className="flex gap-2">
            {(['light', 'dark', 'system'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTheme(t)} className={`flex-1 rounded-md border py-2.5 text-xs font-semibold capitalize ${theme === t ? 'border-primary bg-primary text-white' : 'border-border bg-surface/50'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ActivityHistoryPage() {
  const logs = useLiveQuery(() => db.activityLogs.toArray(), []) ?? [];
  const sorted = logs.slice().sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return (
    <div className="space-y-5">
      <PageHeader title="Activity History" subtitle="Local read-only audit trail of demonstration actions performed in this browser." />
      <DataTable
        data={sorted}
        searchKeys={['user', 'module', 'action', 'reference', 'details']}
        columns={[
          { key: 'ts', header: 'Timestamp', render: (r) => <span className="text-xs tabular-nums">{formatDateTime(r.timestamp)}</span> },
          { key: 'usr', header: 'User / Role', render: (r) => <div className="text-xs"><p className="font-semibold">{r.user}</p><p className="text-muted-foreground">{r.role}</p></div> },
          { key: 'mod', header: 'Module', render: (r) => r.module },
          { key: 'act', header: 'Action', render: (r) => <span className="font-semibold text-primary">{r.action}</span> },
          { key: 'det', header: 'Details', render: (r) => <span className="text-xs text-muted-foreground">{r.details}</span> },
        ]}
      />
    </div>
  );
}

export function BackupRestorePage() {
  const [confirmText, setConfirmText] = useState('');

  const handleExport = async () => {
    const json = await exportFullBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leo-movecraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Full JSON backup exported.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await restoreFullBackupJson(text);
      toast.success(`Restored ${res.totalRecords} records across ${res.restoredTables} tables.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Restore failed.');
    }
    e.target.value = '';
  };

  const handleReset = async () => {
    if (confirmText.trim() !== 'RESET') return toast.error('Please type RESET to confirm.');
    await resetAndReseed();
    setConfirmText('');
    toast.success('Demonstration data reset to initial seed.');
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Backup, Restore & Demo Reset" subtitle="Manage your local IndexedDB database safely. Browser storage is not shared across devices." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-border bg-card p-5 shadow-card space-y-3">
          <h2 className="font-heading text-base font-bold">Export / Restore JSON Backup</h2>
          <p className="text-xs text-muted-foreground">Download a complete snapshot of all enquiries, surveys, quotations, bookings, cartons, and financial records.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-md bg-primary hover:bg-primary-hover text-white px-4 py-2 text-xs font-semibold">
              <Download className="h-3.5 w-3.5" /> Export Backup
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface hover:bg-sand/50 px-4 py-2 text-xs font-semibold cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Restore Backup
              <input type="file" accept=".json" className="hidden" onChange={handleImport} />
            </label>
          </div>
        </div>

        <div className="rounded-lg border border-[#BF4448]/40 bg-card p-5 shadow-card space-y-3">
          <div className="flex items-center gap-2 text-[#BF4448]">
            <ShieldAlert className="h-4 w-4" />
            <h2 className="font-heading text-base font-bold">Reset Demonstration Data</h2>
          </div>
          <p className="text-xs text-muted-foreground">Warning: This clears local changes and restores the original demonstration dataset. Type <strong>RESET</strong> to confirm.</p>
          <div className="flex gap-2">
            <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="Type RESET" className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs" />
            <button type="button" onClick={handleReset} className="inline-flex items-center gap-1.5 rounded-md bg-[#BF4448] hover:opacity-90 text-white px-4 py-2 text-xs font-semibold">
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
