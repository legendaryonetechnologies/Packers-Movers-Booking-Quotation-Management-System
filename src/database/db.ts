import Dexie, { type Table } from 'dexie';
import type {
  ActivityLog,
  AppNotification,
  AppSettings,
  Branch,
  Complaint,
  Customer,
  CustomerEnquiry,
  CustomerFeedback,
  CustomerInvoice,
  DamageClaim,
  DiscountApproval,
  Driver,
  DriverAdvance,
  FollowUp,
  ItemMaster,
  MaterialItem,
  MaterialMovement,
  MoveExpense,
  MovingQuotation,
  PackedCarton,
  PackingCrew,
  PackingWorkOrder,
  PaymentRecord,
  PreMoveSurvey,
  RateCard,
  RelocationBooking,
  ResourceAssignment,
  ServicePackage,
  Staff,
  StorageRequest,
  StorageUnit,
  Supplier,
  SurveyAppointment,
  TrackingEvent,
  Vehicle,
} from '@/types';

export class LeoMoveCraftDB extends Dexie {
  settings!: Table<AppSettings, string>;
  branches!: Table<Branch, string>;
  staff!: Table<Staff, string>;
  customers!: Table<Customer, string>;
  enquiries!: Table<CustomerEnquiry, string>;
  followUps!: Table<FollowUp, string>;
  surveyAppointments!: Table<SurveyAppointment, string>;
  surveys!: Table<PreMoveSurvey, string>;
  itemMaster!: Table<ItemMaster, string>;
  servicePackages!: Table<ServicePackage, string>;
  rateCards!: Table<RateCard, string>;
  quotations!: Table<MovingQuotation, string>;
  discountApprovals!: Table<DiscountApproval, string>;
  bookings!: Table<RelocationBooking, string>;
  crews!: Table<PackingCrew, string>;
  vehicles!: Table<Vehicle, string>;
  drivers!: Table<Driver, string>;
  resourceAssignments!: Table<ResourceAssignment, string>;
  materials!: Table<MaterialItem, string>;
  materialMovements!: Table<MaterialMovement, string>;
  suppliers!: Table<Supplier, string>;
  packingWorkOrders!: Table<PackingWorkOrder, string>;
  cartons!: Table<PackedCarton, string>;
  trackingEvents!: Table<TrackingEvent, string>;
  storageUnits!: Table<StorageUnit, string>;
  storageRequests!: Table<StorageRequest, string>;
  damageClaims!: Table<DamageClaim, string>;
  complaints!: Table<Complaint, string>;
  feedback!: Table<CustomerFeedback, string>;
  invoices!: Table<CustomerInvoice, string>;
  payments!: Table<PaymentRecord, string>;
  expenses!: Table<MoveExpense, string>;
  driverAdvances!: Table<DriverAdvance, string>;
  notifications!: Table<AppNotification, string>;
  activityLogs!: Table<ActivityLog, string>;

  constructor() {
    super('LeoMoveCraftDB');
    this.version(1).stores({
      settings: 'id',
      branches: 'id, code, city, active',
      staff: 'id, employeeId, branchId, role, active',
      customers: 'id, code, name, city, category, branchId, phone',
      enquiries: 'id, enquiryNumber, customerId, status, branchId, enquiryDate',
      followUps: 'id, customerId, enquiryId, status, scheduledDate, branchId',
      surveyAppointments: 'id, surveyRef, customerId, executiveId, surveyDate, status, branchId',
      surveys: 'id, surveyNumber, customerId, status, branchId',
      itemMaster: 'id, code, category, name, active',
      servicePackages: 'id, code, name, active',
      rateCards: 'id, code, category, active',
      quotations: 'id, quotationNumber, customerId, status, branchId, moveDate',
      discountApprovals: 'id, quotationId, status, branchId',
      bookings: 'id, bookingNumber, customerId, status, stage, branchId, moveDate',
      crews: 'id, code, branchId, availability, active',
      vehicles: 'id, code, category, branchId, status',
      drivers: 'id, code, branchId, availability, active',
      resourceAssignments: 'id, bookingId, resourceType, resourceId, startDate, endDate, status',
      materials: 'id, code, category, branchId, active',
      materialMovements: 'id, refNumber, materialId, type, bookingId, date, branchId',
      suppliers: 'id, code, city, active',
      packingWorkOrders: 'id, workOrderNumber, bookingId, status, branchId',
      cartons: 'id, cartonId, barcode, bookingId, status, branchId',
      trackingEvents: 'id, bookingId, eventTime',
      storageUnits: 'id, code, branchId, availability',
      storageRequests: 'id, requestNumber, customerId, status, branchId',
      damageClaims: 'id, claimNumber, bookingId, status, branchId',
      complaints: 'id, complaintNumber, status, priority, branchId',
      feedback: 'id, bookingNumber, branchId, date',
      invoices: 'id, invoiceNumber, customerId, bookingId, status, branchId, issueDate',
      payments: 'id, receiptNumber, customerId, bookingId, invoiceId, type, date, branchId',
      expenses: 'id, expenseNumber, bookingId, category, date, branchId',
      driverAdvances: 'id, refNumber, driverId, status, branchId',
      notifications: 'id, category, priority, read, createdAt',
      activityLogs: 'id, module, timestamp',
    });
  }
}

export const db = new LeoMoveCraftDB();

export async function logActivity(
  user: string,
  role: string,
  module: string,
  action: string,
  details: string,
  reference?: string
): Promise<void> {
  const now = new Date().toISOString();
  await db.activityLogs.add({
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now,
    createdAt: now,
    updatedAt: now,
    user,
    role,
    module,
    action,
    reference,
    details,
  });
}

export async function exportFullBackupJson(): Promise<string> {
  const tables = db.tables;
  const payload: Record<string, unknown> = {
    schemaVersion: 1,
    app: 'LEO MoveCraft',
    exportedAt: new Date().toISOString(),
    data: {} as Record<string, unknown[]>,
  };
  const dataObj = payload.data as Record<string, unknown[]>;
  for (const t of tables) {
    dataObj[t.name] = await t.toArray();
  }
  return JSON.stringify(payload, null, 2);
}

export async function restoreFullBackupJson(jsonString: string): Promise<{ restoredTables: number; totalRecords: number }> {
  const parsed = JSON.parse(jsonString);
  if (!parsed || parsed.schemaVersion !== 1 || typeof parsed.data !== 'object') {
    throw new Error('Invalid backup format or incompatible schema version.');
  }
  let restoredTables = 0;
  let totalRecords = 0;
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) {
      const rows = parsed.data[t.name];
      if (Array.isArray(rows)) {
        await t.clear();
        if (rows.length > 0) {
          await t.bulkPut(rows);
          totalRecords += rows.length;
        }
        restoredTables += 1;
      }
    }
  });
  return { restoredTables, totalRecords };
}
