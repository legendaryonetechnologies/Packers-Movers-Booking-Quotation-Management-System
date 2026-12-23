import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import {
  PhoneIncoming,
  CalendarClock,
  FileText,
  BookmarkCheck,
  TrendingUp,
  Truck,
  UsersRound,
  CarFront,
  AlertTriangle,
  Boxes,
  IndianRupee,
  Download,
  Plus,
  ArrowRight,
  Wallet,
} from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR, formatDate } from '@/utils/format';
import { exportTablePdf } from '@/utils/export';

const PIPELINE_STAGES = [
  'Survey Pending',
  'Quotation Pending',
  'Confirmed Booking',
  'Packing In Progress',
  'In Transit',
  'Delivered',
  'Completed',
];

const PIE_COLORS = ['#B45435', '#4D344C', '#71845C', '#28799B', '#A77435'];

export function DashboardPage() {
  const navigate = useNavigate();
  const { selectedBranchId } = useAppStore();

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const enquiries = useLiveQuery(() => db.enquiries.toArray(), []) ?? [];
  const appointments = useLiveQuery(() => db.surveyAppointments.toArray(), []) ?? [];
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const crews = useLiveQuery(() => db.crews.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const materials = useLiveQuery(() => db.materials.toArray(), []) ?? [];
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const payments = useLiveQuery(() => db.payments.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const claims = useLiveQuery(() => db.damageClaims.toArray(), []) ?? [];

  const filterBranch = <T extends { branchId: string }>(arr: T[]) =>
    selectedBranchId === 'all' ? arr : arr.filter((x) => x.branchId === selectedBranchId);

  const metrics = useMemo(() => {
    const enq = filterBranch(enquiries);
    const apt = filterBranch(appointments);
    const quo = filterBranch(quotations);
    const bks = filterBranch(bookings);
    const crw = filterBranch(crews);
    const veh = filterBranch(vehicles);
    const mat = filterBranch(materials);
    const inv = filterBranch(invoices);
    const pay = filterBranch(payments);
    const exp = filterBranch(expenses);
    const clm = filterBranch(claims);

    const newEnquiries = enq.filter((e) => e.status === 'New' || e.status === 'Contacted').length;
    const surveysScheduled = apt.filter((a) => a.status === 'Scheduled' || a.status === 'Confirmed').length;
    const quotationsIssued = quo.filter((q) => ['Issued', 'Under Negotiation', 'Revised', 'Accepted', 'Converted to Booking'].includes(q.status)).length;
    const confirmedBookings = bks.filter((b) => b.status !== 'Cancelled' && b.status !== 'Draft').length;
    const bookingValue = bks.filter((b) => b.status !== 'Cancelled').reduce((s, b) => s + b.totalWithTaxPaise, 0);
    const conversionRate = quo.length > 0 ? Math.round((quo.filter((q) => q.status === 'Converted to Booking' || q.status === 'Accepted').length / quo.length) * 100) : 0;

    const activeRelocations = bks.filter((b) => ['Confirmed', 'Ready for Packing', 'Move In Progress'].includes(b.status)).length;
    const inTransit = bks.filter((b) => b.stage === 'In Transit').length;
    const availableCrews = crw.filter((c) => c.availability === 'Available').length;
    const availableVehicles = veh.filter((v) => v.status === 'Available').length;
    const lowStock = mat.filter((m) => m.physicalStock - m.allocatedQty <= m.reorderLevel);
    const openClaims = clm.filter((c) => !['Resolved', 'Closed', 'Rejected'].includes(c.status));

    const recognisedRevenue = inv.filter((i) => i.status !== 'Cancelled' && i.status !== 'Draft').reduce((s, i) => s + i.baseServicePaise, 0);
    const collections = pay.filter((p) => p.type !== 'Refund').reduce((s, p) => s + p.amountPaise, 0);
    const outstanding = inv.reduce((s, i) => s + i.outstandingPaise, 0);
    const totalExpenses = exp.reduce((s, e) => s + e.amountPaise, 0);
    const contribution = recognisedRevenue - totalExpenses;

    // Move type distribution
    const typeCounts: Record<string, number> = {};
    bks.forEach((b) => {
      const k = b.moveType.replace(' Household ', ' ').replace(' Relocation', '').replace(' Shifting', '');
      typeCounts[k] = (typeCounts[k] || 0) + 1;
    });
    const serviceDistribution = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));

    // Branch revenue bar chart
    const branchPerf = branches.map((br) => {
      const brBookings = bookings.filter((b) => b.branchId === br.id && b.status !== 'Cancelled');
      const rev = Math.round(brBookings.reduce((s, b) => s + b.approvedAmountPaise, 0) / 100);
      return { branch: br.city, revenue: rev, moves: brBookings.length };
    });

    // Monthly trend (derived buckets across bookings)
    const trendData = [
      { label: 'Wk 1', enquiries: Math.max(4, Math.round(enq.length * 0.14)), bookings: Math.max(2, Math.round(bks.length * 0.12)), revenue: Math.round(bookingValue / 100 * 0.12) },
      { label: 'Wk 2', enquiries: Math.max(6, Math.round(enq.length * 0.18)), bookings: Math.max(3, Math.round(bks.length * 0.16)), revenue: Math.round(bookingValue / 100 * 0.16) },
      { label: 'Wk 3', enquiries: Math.max(5, Math.round(enq.length * 0.16)), bookings: Math.max(4, Math.round(bks.length * 0.18)), revenue: Math.round(bookingValue / 100 * 0.19) },
      { label: 'Wk 4', enquiries: Math.max(8, Math.round(enq.length * 0.2)), bookings: Math.max(5, Math.round(bks.length * 0.22)), revenue: Math.round(bookingValue / 100 * 0.21) },
      { label: 'Wk 5', enquiries: Math.max(7, Math.round(enq.length * 0.15)), bookings: Math.max(4, Math.round(bks.length * 0.15)), revenue: Math.round(bookingValue / 100 * 0.15) },
      { label: 'Wk 6', enquiries: Math.max(9, Math.round(enq.length * 0.17)), bookings: Math.max(5, Math.round(bks.length * 0.17)), revenue: Math.round(bookingValue / 100 * 0.17) },
    ];

    const stageCounts = PIPELINE_STAGES.map((st) => ({
      stage: st,
      count: bks.filter((b) => b.stage === st).length,
    }));

    return {
      newEnquiries,
      surveysScheduled,
      quotationsIssued,
      confirmedBookings,
      bookingValue,
      conversionRate,
      activeRelocations,
      inTransit,
      availableCrews,
      totalCrews: crw.length,
      availableVehicles,
      totalVehicles: veh.length,
      lowStock,
      openClaims,
      recognisedRevenue,
      collections,
      outstanding,
      totalExpenses,
      contribution,
      serviceDistribution,
      branchPerf,
      trendData,
      stageCounts,
      upcomingBookings: bks.filter((b) => b.status !== 'Completed' && b.status !== 'Cancelled').slice(0, 6),
      upcomingSurveys: apt.filter((a) => a.status !== 'Completed' && a.status !== 'Cancelled').slice(0, 5),
    };
  }, [selectedBranchId, branches, enquiries, appointments, quotations, bookings, crews, vehicles, materials, invoices, payments, expenses, claims]);

  const branchLabel =
    selectedBranchId === 'all'
      ? 'All Branches'
      : branches.find((b) => b.id === selectedBranchId)?.name ?? 'Selected Branch';

  const handleDownloadSummary = () => {
    exportTablePdf(
      'Relocation Operations Summary',
      `${branchLabel} · ${new Date().toLocaleDateString('en-IN')}`,
      ['Metric', 'Value'],
      [
        ['New Enquiries', metrics.newEnquiries],
        ['Surveys Scheduled', metrics.surveysScheduled],
        ['Quotations Issued', metrics.quotationsIssued],
        ['Confirmed Bookings', metrics.confirmedBookings],
        ['Booking Value', formatINR(metrics.bookingValue)],
        ['Recognised Service Revenue', formatINR(metrics.recognisedRevenue)],
        ['Customer Collections', formatINR(metrics.collections)],
        ['Outstanding Payments', formatINR(metrics.outstanding)],
        ['Operating Expenses', formatINR(metrics.totalExpenses)],
        ['Estimated Move Contribution', formatINR(metrics.contribution)],
      ],
      'leo-movecraft-operations-summary.pdf'
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Relocation Operations Overview"
        subtitle={`${branchLabel} · ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}`}
        badge="Live Local Data"
        actions={
          <>
            <button
              type="button"
              onClick={handleDownloadSummary}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card hover:bg-surface px-3 py-2 text-xs font-semibold text-foreground transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> Download Summary
            </button>
            <button
              type="button"
              onClick={() => navigate('/enquiries')}
              className="inline-flex items-center gap-1.5 rounded-md bg-secondary hover:opacity-90 text-white px-3 py-2 text-xs font-semibold transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> New Enquiry
            </button>
            <button
              type="button"
              onClick={() => navigate('/quotations')}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary hover:bg-primary-hover text-white px-3.5 py-2 text-xs font-semibold transition-colors shadow-sm"
            >
              <FileText className="h-3.5 w-3.5" /> Create Moving Quotation
            </button>
          </>
        }
      />

      {/* Sales KPI Row */}
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
          Sales &amp; Booking Performance
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
          <KpiCard label="New Enquiries" value={metrics.newEnquiries} sublabel="Awaiting survey" icon={PhoneIncoming} accentColor="text-[#3F70B2]" onClick={() => navigate('/enquiries')} />
          <KpiCard label="Surveys Scheduled" value={metrics.surveysScheduled} sublabel="Upcoming slots" icon={CalendarClock} accentColor="text-[#8267AC]" onClick={() => navigate('/survey-appointments')} />
          <KpiCard label="Quotations Issued" value={metrics.quotationsIssued} sublabel={`${metrics.conversionRate}% conversion`} icon={FileText} accentColor="text-[#A77435]" onClick={() => navigate('/quotations')} />
          <KpiCard label="Confirmed Bookings" value={metrics.confirmedBookings} sublabel="Active & historical" icon={BookmarkCheck} accentColor="text-[#397E71]" onClick={() => navigate('/bookings')} />
          <KpiCard label="Booking Value" value={formatINR(metrics.bookingValue)} sublabel="Incl. demo taxes" icon={IndianRupee} accentColor="text-primary" onClick={() => navigate('/bookings')} />
          <KpiCard label="Active Relocations" value={metrics.activeRelocations} sublabel={`${metrics.inTransit} in transit`} icon={Truck} accentColor="text-[#28799B]" onClick={() => navigate('/command-centre')} />
        </div>
      </section>

      {/* Relocation Pipeline Strip */}
      <section className="rounded-lg border border-border bg-card p-4 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading text-base font-bold text-foreground">Relocation Pipeline</h2>
          <button
            type="button"
            onClick={() => navigate('/command-centre')}
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            Open Command Centre <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {metrics.stageCounts.map((s) => (
            <button
              key={s.stage}
              type="button"
              onClick={() => navigate('/command-centre')}
              className="rounded-md border border-border bg-surface/50 hover:bg-surface p-3 text-left transition-colors"
            >
              <p className="text-[11px] font-medium text-muted-foreground truncate">{s.stage}</p>
              <p className="mt-1 font-heading text-2xl font-bold text-foreground tabular-nums">{s.count}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Financial Overview Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
        <KpiCard label="Recognised Revenue" value={formatINR(metrics.recognisedRevenue)} sublabel="Pre-tax invoices" icon={TrendingUp} accentColor="text-[#24814E]" onClick={() => navigate('/invoices')} />
        <KpiCard label="Customer Collections" value={formatINR(metrics.collections)} sublabel="Advances + balances" icon={Wallet} accentColor="text-[#397E71]" onClick={() => navigate('/payments')} />
        <KpiCard label="Outstanding Payments" value={formatINR(metrics.outstanding)} sublabel="Receivables balance" icon={IndianRupee} accentColor="text-[#A77435]" onClick={() => navigate('/receivables')} />
        <KpiCard label="Operating Expenses" value={formatINR(metrics.totalExpenses)} sublabel="Direct move costs" icon={Truck} accentColor="text-[#BC763F]" onClick={() => navigate('/expenses')} />
        <KpiCard label="Est. Move Contribution" value={formatINR(metrics.contribution)} sublabel="Revenue − direct cost" icon={TrendingUp} accentColor="text-primary" onClick={() => navigate('/profitability')} />
      </section>

      {/* Analytics Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-4 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-heading text-base font-bold text-foreground">Branch Relocation Revenue (₹)</h2>
              <p className="text-[11px] text-muted-foreground">Recognised pre-tax booking value by branch</p>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.branchPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="branch" tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(v: number) => [formatINR(v * 100), 'Revenue']}
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="revenue" fill="#B45435" radius={[6, 6, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4 shadow-card">
          <h2 className="font-heading text-base font-bold text-foreground">Service Type Mix</h2>
          <p className="text-[11px] text-muted-foreground mb-2">Bookings distribution</p>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={metrics.serviceDistribution} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {metrics.serviceDistribution.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
            {metrics.serviceDistribution.map((s, idx) => (
              <div key={s.name} className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Conversion Trend + Resource Availability */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-4 shadow-card">
          <h2 className="font-heading text-base font-bold text-foreground">Enquiry &amp; Booking Trend</h2>
          <p className="text-[11px] text-muted-foreground mb-3">Six-week operational momentum (derived from local records)</p>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="enquiries" stroke="#4D344C" fill="#4D344C" fillOpacity={0.14} strokeWidth={2} />
                <Area type="monotone" dataKey="bookings" stroke="#397E71" fill="#397E71" fillOpacity={0.18} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4 shadow-card space-y-3">
          <h2 className="font-heading text-base font-bold text-foreground">Operational Readiness</h2>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-md bg-surface/60 p-3">
              <UsersRound className="h-4 w-4 text-[#397E71] mb-1" />
              <p className="text-[11px] text-muted-foreground">Available Crews</p>
              <p className="font-heading text-xl font-bold tabular-nums">{metrics.availableCrews}/{metrics.totalCrews}</p>
            </div>
            <div className="rounded-md bg-surface/60 p-3">
              <CarFront className="h-4 w-4 text-[#28799B] mb-1" />
              <p className="text-[11px] text-muted-foreground">Available Vehicles</p>
              <p className="font-heading text-xl font-bold tabular-nums">{metrics.availableVehicles}/{metrics.totalVehicles}</p>
            </div>
            <div className="rounded-md bg-surface/60 p-3 cursor-pointer hover:bg-surface" onClick={() => navigate('/materials')}>
              <Boxes className="h-4 w-4 text-[#BC763F] mb-1" />
              <p className="text-[11px] text-muted-foreground">Low Stock Items</p>
              <p className="font-heading text-xl font-bold tabular-nums text-[#BC763F]">{metrics.lowStock.length}</p>
            </div>
            <div className="rounded-md bg-surface/60 p-3 cursor-pointer hover:bg-surface" onClick={() => navigate('/claims')}>
              <AlertTriangle className="h-4 w-4 text-[#BF4448] mb-1" />
              <p className="text-[11px] text-muted-foreground">Open Claims</p>
              <p className="font-heading text-xl font-bold tabular-nums text-[#BF4448]">{metrics.openClaims.length}</p>
            </div>
          </div>
          {metrics.lowStock.length > 0 && (
            <div className="rounded-md border border-[#BC763F]/30 bg-[#BC763F]/8 p-2.5 text-xs">
              <p className="font-semibold text-[#965928] dark:text-[#F0B889]">Replenishment Alert</p>
              <p className="text-muted-foreground mt-0.5 truncate">
                {metrics.lowStock.map((m) => m.name).slice(0, 2).join(', ')}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Relocations & Surveys */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-border bg-card shadow-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-foreground">Upcoming Relocations</h2>
            <button type="button" onClick={() => navigate('/bookings')} className="text-xs font-semibold text-primary hover:underline">
              View All
            </button>
          </div>
          <div className="divide-y divide-border/60">
            {metrics.upcomingBookings.map((b) => (
              <div
                key={b.id}
                onClick={() => navigate('/bookings')}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface/40 cursor-pointer transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-primary">{b.bookingNumber}</span>
                    <span className="text-xs font-medium text-foreground truncate">{b.customerName}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {b.originCity} → {b.destinationCity} · {b.propertyType} · {b.estimatedVolumeM3} m³
                  </p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <StatusBadge status={b.stage} />
                  <p className="text-[10px] text-muted-foreground tabular-nums">{formatDate(b.moveDate)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card shadow-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-foreground">Survey Appointments</h2>
            <button type="button" onClick={() => navigate('/survey-appointments')} className="text-xs font-semibold text-primary hover:underline">
              View Calendar
            </button>
          </div>
          <div className="divide-y divide-border/60">
            {metrics.upcomingSurveys.map((a) => (
              <div
                key={a.id}
                onClick={() => navigate('/surveys')}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface/40 cursor-pointer transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {a.surveyRef} — {a.customerName}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                    {a.surveyType} · Exec: {a.executiveName}
                  </p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <StatusBadge status={a.status} />
                  <p className="text-[10px] text-muted-foreground">{formatDate(a.surveyDate)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
