import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Printer } from 'lucide-react';
import { db } from '@/database/db';
import { BRAND } from '@/config/brand';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { KpiCard } from '@/components/ui/KpiCard';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { DeveloperCredit } from '@/components/branding/DeveloperCredit';
import { calculateMoveProfitability } from '@/domain/pricing/calculator';
import { formatDate, formatINR } from '@/utils/format';
import { IndianRupee, TrendingUp, Banknote, Wallet } from 'lucide-react';
import type { CustomerInvoice } from '@/types';

export function InvoicesPage({ title = 'Customer Invoices' }: { title?: string }) {
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const [selected, setSelected] = useState<CustomerInvoice | null>(null);

  return (
    <div className="space-y-5">
      <PageHeader title={title} subtitle="Click any invoice to view or print the A4 demonstration invoice." />
      <DataTable
        data={invoices}
        searchKeys={['invoiceNumber', 'customerName', 'bookingNumber']}
        statusFilterKey="status"
        statusOptions={['Draft', 'Issued', 'PartiallyPaid', 'Paid', 'Overdue']}
        exportFilename="leo-invoices.csv"
        onRowClick={setSelected}
        columns={[
          { key: 'num', header: 'Invoice #', exportValue: (r) => r.invoiceNumber, render: (r) => <span className="font-semibold text-primary">{r.invoiceNumber}</span> },
          { key: 'bk', header: 'Booking #', exportValue: (r) => r.bookingNumber, render: (r) => r.bookingNumber },
          { key: 'cust', header: 'Customer', exportValue: (r) => r.customerName, render: (r) => r.customerName },
          { key: 'tot', header: 'Total', sortValue: (r) => r.totalPaise, exportValue: (r) => r.totalPaise / 100, render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.totalPaise)}</span> },
          { key: 'adv', header: 'Adv. Alloc.', render: (r) => <span className="tabular-nums text-xs">{formatINR(r.advanceAllocatedPaise)}</span> },
          { key: 'due', header: 'Outstanding', sortValue: (r) => r.outstandingPaise, exportValue: (r) => r.outstandingPaise / 100, render: (r) => <span className={`tabular-nums font-bold ${r.outstandingPaise > 0 ? 'text-[#BF4448]' : 'text-[#24814E]'}`}>{formatINR(r.outstandingPaise)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Invoice — ${selected?.invoiceNumber ?? ''}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex justify-end no-print">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md bg-primary hover:bg-primary-hover text-white px-3.5 py-2 text-xs font-semibold">
                <Printer className="h-3.5 w-3.5" /> Print Invoice
              </button>
            </div>
            <div className="print-page rounded-lg border border-border bg-white text-[#30282F] p-8 space-y-5 font-sans">
              <div className="flex items-start justify-between border-b-2 border-[#4D344C] pb-3">
                <BrandLogo size="print" showText={false} />
                <div className="text-right">
                  <h2 className="font-heading text-xl font-bold text-[#4D344C]">CUSTOMER INVOICE</h2>
                  <p className="text-xs font-bold text-[#B45435]">{selected.invoiceNumber}</p>
                  <p className="text-[11px] text-[#6B6067]">Issued: {formatDate(selected.issueDate)} · Due: {formatDate(selected.dueDate)}</p>
                </div>
              </div>
              <div className="rounded bg-[#BF4448]/10 border border-[#BF4448]/30 p-2 text-center text-[10px] font-bold tracking-wider text-[#BF4448]">
                {BRAND.invoiceWatermark}
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div><p className="text-[#80757C] uppercase text-[10px] font-semibold">Billed To</p><p className="font-bold text-sm">{selected.customerName}</p></div>
                <div className="text-right"><p className="text-[#80757C] uppercase text-[10px] font-semibold">Relocation Booking</p><p className="font-bold text-sm">{selected.bookingNumber}</p></div>
              </div>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#4D344C] text-white"><th className="px-3 py-2 text-left">Description</th><th className="px-3 py-2 text-right">Amount</th></tr>
                </thead>
                <tbody className="divide-y divide-[#E6DED6]">
                  <tr><td className="px-3 py-2">Approved Relocation Service Charges</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.baseServicePaise)}</td></tr>
                  <tr><td className="px-3 py-2">Demonstration Tax</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.taxPaise)}</td></tr>
                  <tr className="font-bold bg-[#F8F5F1]"><td className="px-3 py-2">Total Invoice Amount</td><td className="px-3 py-2 text-right tabular-nums">{formatINR(selected.totalPaise)}</td></tr>
                  <tr><td className="px-3 py-2 text-[#24814E]">Advance Allocated</td><td className="px-3 py-2 text-right tabular-nums text-[#24814E]">− {formatINR(selected.advanceAllocatedPaise)}</td></tr>
                  <tr><td className="px-3 py-2 text-[#24814E]">Subsequent Payments</td><td className="px-3 py-2 text-right tabular-nums text-[#24814E]">− {formatINR(selected.paidPaise)}</td></tr>
                  <tr className="font-bold text-sm bg-[#E7D6C2]/50"><td className="px-3 py-2.5">Outstanding Balance</td><td className="px-3 py-2.5 text-right tabular-nums text-[#B45435]">{formatINR(selected.outstandingPaise)}</td></tr>
                </tbody>
              </table>
              <div className="pt-3 border-t border-[#E6DED6] flex justify-end"><DeveloperCredit /></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function PaymentsPage({ title = 'Payment Receipts' }: { title?: string }) {
  const payments = useLiveQuery(() => db.payments.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title={title} subtitle="Booking advances, invoice collections, and refund records (local simulations only)." />
      <DataTable
        data={payments}
        searchKeys={['receiptNumber', 'customerName', 'bookingNumber', 'invoiceNumber', 'reference']}
        statusFilterKey="type"
        statusOptions={['Advance', 'Invoice Payment', 'Refund']}
        exportFilename="leo-payments.csv"
        columns={[
          { key: 'rcp', header: 'Receipt #', exportValue: (r) => r.receiptNumber, render: (r) => <span className="font-semibold text-primary">{r.receiptNumber}</span> },
          { key: 'type', header: 'Type', exportValue: (r) => r.type, render: (r) => r.type },
          { key: 'cust', header: 'Customer / Booking', render: (r) => <div><p className="font-medium">{r.customerName}</p><p className="text-[11px] text-muted-foreground">{r.bookingNumber ?? '—'}</p></div> },
          { key: 'mth', header: 'Method', render: (r) => r.method },
          { key: 'amt', header: 'Amount', sortValue: (r) => r.amountPaise, exportValue: (r) => r.amountPaise / 100, render: (r) => <span className="tabular-nums font-bold text-[#24814E]">{formatINR(r.amountPaise)}</span> },
          { key: 'ref', header: 'Reference', render: (r) => <span className="font-mono text-[11px] text-muted-foreground">{r.reference}</span> },
          { key: 'dt', header: 'Date', render: (r) => formatDate(r.date) },
        ]}
      />
    </div>
  );
}

export function ExpensesPage() {
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Move Expense Register" subtitle="Fuel, toll, labour, parking, and packing material costs attributed to individual relocations." />
      <DataTable
        data={expenses}
        searchKeys={['expenseNumber', 'bookingNumber', 'category', 'payee']}
        statusFilterKey="status"
        statusOptions={['Approved', 'Pending', 'Settled']}
        exportFilename="leo-expenses.csv"
        columns={[
          { key: 'num', header: 'Expense #', render: (r) => <span className="font-semibold text-primary">{r.expenseNumber}</span> },
          { key: 'bk', header: 'Booking #', render: (r) => r.bookingNumber },
          { key: 'cat', header: 'Category', render: (r) => r.category },
          { key: 'payee', header: 'Payee', render: (r) => r.payee },
          { key: 'amt', header: 'Amount', sortValue: (r) => r.amountPaise, render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.amountPaise)}</span> },
          { key: 'dt', header: 'Date', render: (r) => formatDate(r.date) },
          { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
}

export function SettlementsPage() {
  const advances = useLiveQuery(() => db.driverAdvances.toArray(), []) ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Driver Advances & Trip Settlements" subtitle="Reconcile issued trip advances against approved trip expenses without duplicate cost posting." />
      <DataTable
        data={advances}
        searchKeys={['refNumber', 'driverName', 'bookingNumber']}
        statusFilterKey="status"
        statusOptions={['Issued', 'Partially Settled', 'Settled']}
        columns={[
          { key: 'ref', header: 'Ref #', render: (r) => <span className="font-semibold text-primary">{r.refNumber}</span> },
          { key: 'drv', header: 'Driver', render: (r) => r.driverName },
          { key: 'bk', header: 'Booking #', render: (r) => r.bookingNumber },
          { key: 'adv', header: 'Advance Issued', render: (r) => <span className="tabular-nums">{formatINR(r.advancePaise)}</span> },
          { key: 'exp', header: 'Approved Exp.', render: (r) => <span className="tabular-nums">{formatINR(r.expensesPaise)}</span> },
          { key: 'ret', header: 'Balance Returned', render: (r) => <span className="tabular-nums font-semibold">{formatINR(r.returnedPaise)}</span> },
          { key: 'st', header: 'Status', render: (r) => <StatusBadge status={r.status === 'Settled' ? 'Completed' : 'Pending'} /> },
        ]}
      />
    </div>
  );
}

export function CashCounterPage() {
  const payments = useLiveQuery(() => db.payments.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const cashIn = payments.filter((p) => p.method === 'Cash' && p.type !== 'Refund').reduce((s, p) => s + p.amountPaise, 0);
  const cashOut = expenses.filter((e) => e.method === 'Cash').reduce((s, e) => s + e.amountPaise, 0);
  const digitalIn = payments.filter((p) => p.method !== 'Cash' && p.type !== 'Refund').reduce((s, p) => s + p.amountPaise, 0);
  const opening = 2500000; // ₹25,000

  return (
    <div className="space-y-5">
      <PageHeader title="Cash Counter Summary" subtitle="Physical cash separated strictly from digital UPI, card, and bank transfer collections." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Opening Cash" value={formatINR(opening)} icon={Banknote} accentColor="text-muted-foreground" />
        <KpiCard label="Cash Collections" value={formatINR(cashIn)} icon={IndianRupee} accentColor="text-[#24814E]" />
        <KpiCard label="Cash Expenses" value={formatINR(cashOut)} icon={Wallet} accentColor="text-[#BF4448]" />
        <KpiCard label="Expected Closing Cash" value={formatINR(opening + cashIn - cashOut)} icon={TrendingUp} accentColor="text-primary" />
      </div>
      <div className="rounded-lg border border-border bg-card p-5 shadow-card text-sm">
        <p className="text-muted-foreground">Digital Collections (Excluded from physical cash drawer):</p>
        <p className="font-heading text-2xl font-bold text-[#28799B] mt-1 tabular-nums">{formatINR(digitalIn)}</p>
      </div>
    </div>
  );
}

export function ProfitabilityPage() {
  const bookings = useLiveQuery(() => db.bookings.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];

  const rows = useMemo(
    () =>
      bookings.map((b) => {
        const directCost = expenses.filter((e) => e.bookingId === b.id).reduce((s, e) => s + e.amountPaise, 0);
        const prof = calculateMoveProfitability(b.approvedAmountPaise, directCost);
        return {
          id: b.id,
          bookingNumber: b.bookingNumber,
          customerName: b.customerName,
          route: `${b.originCity} → ${b.destinationCity}`,
          ...prof,
        };
      }),
    [bookings, expenses]
  );

  const totalRev = rows.reduce((s, r) => s + r.revenuePaise, 0);
  const totalCost = rows.reduce((s, r) => s + r.directCostsPaise, 0);
  const net = totalRev - totalCost;

  return (
    <div className="space-y-5">
      <PageHeader title="Move-Level Profitability" subtitle="Gross Move Contribution = Net Recognised Service Revenue − Eligible Direct Relocation Costs." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="Total Pre-Tax Revenue" value={formatINR(totalRev)} icon={IndianRupee} accentColor="text-[#24814E]" />
        <KpiCard label="Total Direct Costs" value={formatINR(totalCost)} icon={Wallet} accentColor="text-[#BC763F]" />
        <KpiCard label="Gross Contribution" value={formatINR(net)} sublabel={`${totalRev > 0 ? ((net / totalRev) * 100).toFixed(1) : 0}% avg margin`} icon={TrendingUp} accentColor="text-primary" />
      </div>
      <DataTable
        data={rows}
        searchKeys={['bookingNumber', 'customerName', 'route']}
        exportFilename="leo-move-profitability.csv"
        columns={[
          { key: 'bk', header: 'Booking #', exportValue: (r) => r.bookingNumber, render: (r) => <span className="font-semibold text-primary">{r.bookingNumber}</span> },
          { key: 'cust', header: 'Customer', exportValue: (r) => r.customerName, render: (r) => r.customerName },
          { key: 'rt', header: 'Route', render: (r) => r.route },
          { key: 'rev', header: 'Revenue', sortValue: (r) => r.revenuePaise, exportValue: (r) => r.revenuePaise / 100, render: (r) => <span className="tabular-nums">{formatINR(r.revenuePaise)}</span> },
          { key: 'cost', header: 'Direct Cost', sortValue: (r) => r.directCostsPaise, exportValue: (r) => r.directCostsPaise / 100, render: (r) => <span className="tabular-nums text-muted-foreground">{formatINR(r.directCostsPaise)}</span> },
          { key: 'cnt', header: 'Contribution', sortValue: (r) => r.grossContributionPaise, exportValue: (r) => r.grossContributionPaise / 100, render: (r) => <span className="tabular-nums font-bold text-[#24814E]">{formatINR(r.grossContributionPaise)}</span> },
          { key: 'mg', header: 'Margin', sortValue: (r) => r.marginPct, render: (r) => <span className="font-semibold tabular-nums">{r.marginPct}%</span> },
        ]}
      />
    </div>
  );
}
