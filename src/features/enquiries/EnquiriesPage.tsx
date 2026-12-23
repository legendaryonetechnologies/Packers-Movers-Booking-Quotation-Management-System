import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { formatDate, formatINR, generateId, nextRef, rupeesToPaise } from '@/utils/format';
import type { CustomerEnquiry } from '@/types';

export function EnquiriesPage({ title = 'Customer Enquiries' }: { title?: string }) {
  const { selectedBranchId, userName, roleId } = useAppStore();
  const [open, setOpen] = useState(false);
  const enquiries = useLiveQuery(() => db.enquiries.toArray(), []) ?? [];
  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    originCity: 'Erode',
    destinationCity: 'Chennai',
    propertyType: '2 BHK Apartment',
    serviceType: 'Intercity Household Relocation',
    preferredMoveDate: new Date().toISOString().slice(0, 10),
    estimatedBudget: '25000',
    source: 'Telephone Enquiry' as CustomerEnquiry['source'],
    notes: '',
  });

  const filtered = (selectedBranchId === 'all' ? enquiries : enquiries.filter((e) => e.branchId === selectedBranchId))
    .slice()
    .sort((a, b) => b.enquiryDate.localeCompare(a.enquiryDate));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim()) return toast.error('Customer name is required');
    const duplicate = enquiries.find((x) => form.phone && x.phone === form.phone);
    if (duplicate) {
      toast.warning(`Note: Similar contact already exists on ${duplicate.enquiryNumber}. Creating separate record.`);
    }
    const ts = new Date().toISOString();
    const branchId = selectedBranchId === 'all' ? branches[0]?.id ?? 'br_erode' : selectedBranchId;
    const enquiryNumber = nextRef('LEO-ENQ', enquiries.length + 1);
    await db.enquiries.add({
      id: generateId('enq'),
      enquiryNumber,
      customerId: generateId('cust'),
      customerName: form.customerName.trim(),
      phone: form.phone || '+91 90000-00000',
      email: form.email || 'demo@example.invalid',
      enquiryDate: ts.slice(0, 10),
      serviceType: form.serviceType,
      originCity: form.originCity,
      destinationCity: form.destinationCity,
      originAddress: `${form.originCity} (Demo Address)`,
      destinationAddress: `${form.destinationCity} (Demo Address)`,
      propertyType: form.propertyType,
      householdSize: 'Medium',
      preferredMoveDate: form.preferredMoveDate,
      packingRequired: true,
      unpackingRequired: true,
      storageRequired: false,
      vehicleRelocationRequired: false,
      surveyRequired: true,
      estimatedBudgetPaise: rupeesToPaise(Number(form.estimatedBudget) || 20000),
      source: form.source,
      assignedExecutiveId: 'stf_1',
      assignedExecutiveName: userName,
      followUpDate: ts.slice(0, 10),
      status: 'New',
      branchId,
      notes: form.notes,
      createdAt: ts,
      updatedAt: ts,
    });
    await logActivity(userName, roleId, 'CRM', 'Created Enquiry', `New enquiry ${enquiryNumber} for ${form.customerName}`, enquiryNumber);
    toast.success(`Enquiry ${enquiryNumber} created`);
    setOpen(false);
    setForm({ ...form, customerName: '', phone: '', email: '', notes: '' });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        subtitle="Capture, qualify, and convert residential, corporate, and intercity moving enquiries."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary hover:bg-primary-hover text-white px-3.5 py-2 text-xs font-semibold shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" /> New Enquiry
          </button>
        }
      />

      <DataTable
        data={filtered}
        searchKeys={['enquiryNumber', 'customerName', 'originCity', 'destinationCity', 'phone']}
        statusFilterKey="status"
        statusOptions={['New', 'Contacted', 'Survey Required', 'Survey Scheduled', 'Quotation Prepared', 'Negotiation', 'Converted', 'Lost']}
        exportFilename="leo-enquiries.csv"
        columns={[
          { key: 'num', header: 'Enquiry #', sortValue: (r) => r.enquiryNumber, exportValue: (r) => r.enquiryNumber, render: (r) => <span className="font-semibold text-primary">{r.enquiryNumber}</span> },
          { key: 'cust', header: 'Customer', sortValue: (r) => r.customerName, exportValue: (r) => r.customerName, render: (r) => <div><p className="font-medium">{r.customerName}</p><p className="text-[11px] text-muted-foreground">{r.phone}</p></div> },
          { key: 'route', header: 'Route', exportValue: (r) => `${r.originCity} -> ${r.destinationCity}`, render: (r) => `${r.originCity} → ${r.destinationCity}` },
          { key: 'prop', header: 'Property', render: (r) => r.propertyType },
          { key: 'date', header: 'Move Date', sortValue: (r) => r.preferredMoveDate, exportValue: (r) => r.preferredMoveDate, render: (r) => formatDate(r.preferredMoveDate) },
          { key: 'budget', header: 'Budget', sortValue: (r) => r.estimatedBudgetPaise, exportValue: (r) => r.estimatedBudgetPaise / 100, render: (r) => <span className="tabular-nums">{formatINR(r.estimatedBudgetPaise)}</span> },
          { key: 'src', header: 'Source', render: (r) => <span className="text-xs text-muted-foreground">{r.source}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Register Customer Enquiry" subtitle="All contact details remain fictional demonstration entries.">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div>
            <label className="block font-semibold mb-1">Customer Name *</label>
            <input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2" placeholder="e.g. Anand Kumar" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Demo Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2" placeholder="+91 90000-00000" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Origin City</label>
            <input value={form.originCity} onChange={(e) => setForm({ ...form, originCity: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Destination City</label>
            <input value={form.destinationCity} onChange={(e) => setForm({ ...form, destinationCity: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Property Type</label>
            <select value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2">
              <option>1 BHK Flat</option>
              <option>2 BHK Apartment</option>
              <option>3 BHK Villa</option>
              <option>Office Floor</option>
              <option>Single Items</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Preferred Move Date</label>
            <input type="date" value={form.preferredMoveDate} onChange={(e) => setForm({ ...form, preferredMoveDate: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Estimated Budget (₹)</label>
            <input type="number" value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Source</label>
            <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value as CustomerEnquiry['source'] })} className="w-full rounded-md border border-border bg-background px-3 py-2">
              <option>Telephone Enquiry</option>
              <option>Website Enquiry</option>
              <option>Walk-in</option>
              <option>Customer Referral</option>
              <option>Corporate Enquiry</option>
              <option>Social Media Campaign</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Notes</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-md border border-border bg-background px-3 py-2" placeholder="Special items, fragile goods, lift info…" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-border px-4 py-2 font-semibold">Cancel</button>
            <button type="submit" className="rounded-md bg-primary hover:bg-primary-hover text-white px-4 py-2 font-semibold">Save Enquiry</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
