// Centralised domain types for LEO MoveCraft
// Monetary amounts are stored in integer PAISE (1 INR = 100 paise)

export type Paise = number;

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface Branch extends BaseEntity {
  code: string;
  name: string;
  city: string;
  address: string;
  managerName: string;
  phone: string;
  email: string;
  hours: string;
  zones: string[];
  invoicePrefix: string;
  active: boolean;
}

export interface Staff extends BaseEntity {
  employeeId: string;
  name: string;
  role: string;
  department: string;
  branchId: string;
  phone: string;
  email: string;
  specialisation: string;
  dailyCostPaise: Paise;
  active: boolean;
}

export type CustomerCategory =
  | 'Residential Customer'
  | 'Corporate Customer'
  | 'Office Relocation Customer'
  | 'Regular Customer'
  | 'Referral Customer'
  | 'Contract Customer';

export interface Customer extends BaseEntity {
  code: string;
  name: string;
  phone: string;
  email: string;
  category: CustomerCategory;
  city: string;
  billingAddress: string;
  preferredContact: 'Phone' | 'Email' | 'In-Person';
  paymentTerms: string;
  corporateName?: string;
  branchId: string;
  notes?: string;
  active: boolean;
}

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Survey Required'
  | 'Survey Scheduled'
  | 'Quotation Prepared'
  | 'Negotiation'
  | 'Converted'
  | 'Lost'
  | 'Closed';

export type EnquirySource =
  | 'Telephone Enquiry'
  | 'Website Enquiry'
  | 'Walk-in'
  | 'Customer Referral'
  | 'Corporate Enquiry'
  | 'Social Media Campaign'
  | 'Existing Customer';

export interface CustomerEnquiry extends BaseEntity {
  enquiryNumber: string;
  customerId: string;
  customerName: string;
  phone: string;
  email: string;
  enquiryDate: string;
  serviceType: string;
  originCity: string;
  destinationCity: string;
  originAddress: string;
  destinationAddress: string;
  propertyType: string;
  householdSize: string;
  preferredMoveDate: string;
  packingRequired: boolean;
  unpackingRequired: boolean;
  storageRequired: boolean;
  vehicleRelocationRequired: boolean;
  surveyRequired: boolean;
  estimatedBudgetPaise: Paise;
  source: EnquirySource;
  assignedExecutiveId: string;
  assignedExecutiveName: string;
  followUpDate: string;
  status: EnquiryStatus;
  branchId: string;
  notes?: string;
}

export interface FollowUp extends BaseEntity {
  customerId: string;
  customerName: string;
  enquiryId?: string;
  enquiryNumber?: string;
  assignedExecutiveName: string;
  scheduledDate: string;
  scheduledTime: string;
  type:
    | 'Customer Enquiry'
    | 'Survey Confirmation'
    | 'Quotation Discussion'
    | 'Booking Confirmation'
    | 'Payment Reminder'
    | 'Post-Move Follow-up';
  priority: 'High' | 'Medium' | 'Low';
  outcome?: string;
  nextAction?: string;
  status: 'Pending' | 'Completed' | 'Rescheduled' | 'Cancelled';
  branchId: string;
  notes?: string;
}

export interface SurveyAppointment extends BaseEntity {
  surveyRef: string;
  customerId: string;
  customerName: string;
  enquiryId?: string;
  surveyType: 'On-Site Survey — Demo' | 'Telephone Survey — Demo' | 'Customer-Provided Inventory' | 'Video Survey Record — Demo';
  location: string;
  executiveId: string;
  executiveName: string;
  surveyDate: string;
  timeWindow: string;
  durationMinutes: number;
  status: 'Requested' | 'Scheduled' | 'Confirmed' | 'Completed' | 'Rescheduled' | 'No Show' | 'Cancelled';
  branchId: string;
  notes?: string;
}

export interface PropertyAccessInfo {
  propertyType: string;
  rooms: number;
  floorNumber: number;
  liftAvailable: boolean;
  liftNotes: string;
  staircaseAccess: 'Easy' | 'Moderate' | 'Narrow' | 'Spiral';
  parkingAvailable: boolean;
  loadingAccess: 'Direct' | 'Short Carry' | 'Long Carry' | 'Restricted';
  carryingDistanceMetres: number;
  restrictions: string;
  observations: string;
}

export interface SurveyInventoryItem {
  id: string;
  room: string;
  itemMasterId?: string;
  name: string;
  quantity: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
  volumeM3: number;
  fragile: boolean;
  condition: 'Good' | 'Minor Scratches' | 'Fragile / Delicate' | 'Needs Repair';
  packingRequired: boolean;
  disassemblyRequired: boolean;
  excluded?: boolean;
  isCartonContentOnly?: boolean; // prevents double counting volume
  notes?: string;
}

export interface PreMoveSurvey extends BaseEntity {
  surveyNumber: string;
  appointmentId?: string;
  customerId: string;
  customerName: string;
  enquiryId?: string;
  originCity: string;
  destinationCity: string;
  moveDate: string;
  serviceType: string;
  originAccess: PropertyAccessInfo;
  destinationAccess: PropertyAccessInfo;
  rooms: string[];
  items: SurveyInventoryItem[];
  servicesRequired: {
    packing: boolean;
    disassembly: boolean;
    loading: boolean;
    transportation: boolean;
    unloading: boolean;
    unpacking: boolean;
    assembly: boolean;
    storage: boolean;
    specialHandling: boolean;
  };
  estimatedCartons: number;
  unpackedVolumeM3: number;
  packedVolumeM3: number;
  estimatedWeightKg: number;
  packingAllowancePct: number;
  recommendedCrewSize: number;
  recommendedVehicleCategory: string;
  status: 'Draft' | 'Completed' | 'Converted to Quotation';
  branchId: string;
  notes?: string;
}

export interface ItemMaster extends BaseEntity {
  code: string;
  name: string;
  category: 'Living Room' | 'Bedroom' | 'Kitchen' | 'Dining Room' | 'Office' | 'Other Items';
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  defaultVolumeM3: number;
  defaultWeightKg: number;
  defaultMaterialHint: string;
  fragile: boolean;
  disassemblyRequired: boolean;
  handlingNotes: string;
  active: boolean;
}

export interface ServicePackage extends BaseEntity {
  code: string;
  name: string;
  description: string;
  includedServices: string[];
  excludedServices: string[];
  pricingMethod: 'Fixed Route' | 'Distance Based' | 'Volume Based' | 'Dedicated Vehicle';
  defaultCrewSize: number;
  basePricePaise: Paise;
  active: boolean;
}

export interface RateCard extends BaseEntity {
  code: string;
  name: string;
  category: 'Local Relocation' | 'Intercity Relocation' | 'Vehicle Hire' | 'Packing Labour' | 'Packing Materials' | 'Unpacking' | 'Storage' | 'Additional';
  pricingBasis: string;
  unitRatePaise: Paise;
  minimumChargePaise: Paise;
  zone: string;
  distanceBand: string;
  propertySizeBand: string;
  customerCategory: string;
  effectiveDate: string;
  expiryDate?: string;
  active: boolean;
}

export type QuotationStatus =
  | 'Draft'
  | 'Issued'
  | 'Revised'
  | 'Under Negotiation'
  | 'Accepted'
  | 'Rejected'
  | 'Expired'
  | 'Converted to Booking'
  | 'Cancelled';

export interface QuotationCharges {
  baseMovingPaise: Paise;
  transportPaise: Paise;
  packingPaise: Paise;
  loadingUnloadingPaise: Paise;
  unpackingPaise: Paise;
  disassemblyAssemblyPaise: Paise;
  accessSurchargePaise: Paise;
  storagePaise: Paise;
  additionalServicesPaise: Paise;
  discountPaise: Paise;
  taxRatePct: number;
}

export interface MovingQuotation extends BaseEntity {
  quotationNumber: string;
  revisionNumber: number;
  parentQuotationId?: string;
  customerId: string;
  customerName: string;
  surveyId?: string;
  surveyNumber?: string;
  originCity: string;
  destinationCity: string;
  moveDate: string;
  propertyType: string;
  packageId?: string;
  packageName: string;
  pricingMethod: 'Fixed Route' | 'Distance Based' | 'Volume Based' | 'Dedicated Vehicle';
  estimatedVolumeM3: number;
  estimatedWeightKg: number;
  estimatedCartons: number;
  plannedCrewSize: number;
  proposedVehicleCategory: string;
  charges: QuotationCharges;
  subtotalBeforeTaxPaise: Paise;
  taxAmountPaise: Paise;
  totalAmountPaise: Paise;
  advanceRequiredPaise: Paise;
  validityDate: string;
  status: QuotationStatus;
  inclusions: string[];
  exclusions: string[];
  terms: string;
  branchId: string;
  assignedExecutiveName: string;
  notes?: string;
}

export interface DiscountApproval extends BaseEntity {
  quotationId: string;
  quotationNumber: string;
  customerName: string;
  approvalType:
    | 'Additional Discount'
    | 'Special Customer Rate'
    | 'Corporate Contract Rate'
    | 'Complimentary Service'
    | 'Reduced Advance'
    | 'Below-Target Margin Quotation';
  requestedAdjustmentPaise: Paise;
  marginImpactPct: number;
  reason: string;
  requestedBy: string;
  approverName?: string;
  decisionDate?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  branchId: string;
  notes?: string;
}

export type BookingStatus =
  | 'Draft'
  | 'Awaiting Confirmation'
  | 'Advance Pending'
  | 'Confirmed'
  | 'Resource Allocation Pending'
  | 'Ready for Packing'
  | 'Move In Progress'
  | 'Delivered'
  | 'Completed'
  | 'Cancelled';

export type MoveStage =
  | 'Survey Pending'
  | 'Quotation Pending'
  | 'Awaiting Confirmation'
  | 'Confirmed Booking'
  | 'Packing Scheduled'
  | 'Packing In Progress'
  | 'Loaded'
  | 'In Transit'
  | 'Delivered'
  | 'Unpacking'
  | 'Completed';

export interface RelocationBooking extends BaseEntity {
  bookingNumber: string;
  customerId: string;
  customerName: string;
  quotationId?: string;
  quotationNumber?: string;
  surveyId?: string;
  moveType: 'Local Household Shifting' | 'Intercity Household Relocation' | 'Office Relocation' | 'Commercial Relocation' | 'Apartment Shifting' | 'Vehicle Transportation' | 'Temporary Storage';
  originCity: string;
  destinationCity: string;
  originAddress: string;
  destinationAddress: string;
  propertyType: string;
  moveDate: string;
  packingStartDate: string;
  expectedDeliveryDate: string;
  packageName: string;
  estimatedVolumeM3: number;
  estimatedWeightKg: number;
  estimatedCartons: number;
  approvedAmountPaise: Paise;
  taxAmountPaise: Paise;
  totalWithTaxPaise: Paise;
  advanceRequiredPaise: Paise;
  advancePaidPaise: Paise;
  paymentTerms: string;
  assignedCrewId?: string;
  assignedCrewCode?: string;
  assignedVehicleId?: string;
  assignedVehicleCode?: string;
  assignedDriverId?: string;
  assignedDriverName?: string;
  coordinatorName: string;
  status: BookingStatus;
  stage: MoveStage;
  branchId: string;
  specialRequirements?: string;
  notes?: string;
}

export interface PackingCrew extends BaseEntity {
  code: string;
  name: string;
  branchId: string;
  supervisorName: string;
  memberCount: number;
  members: string[];
  supportedServices: string[];
  dailyCostPaise: Paise;
  availability: 'Available' | 'Assigned' | 'On Leave';
  active: boolean;
  notes?: string;
}

export interface Vehicle extends BaseEntity {
  code: string;
  brand: string;
  model: string;
  registrationRef: string;
  category:
    | 'Mini Truck'
    | 'Pickup Vehicle'
    | 'Small Moving Van'
    | 'Medium Moving Truck'
    | 'Large Moving Truck'
    | 'Container Vehicle'
    | 'Dedicated Hired Vehicle';
  ownership: 'Owned' | 'Leased' | 'Hired' | 'Vendor-Owned';
  cargoVolumeM3: number;
  payloadKg: number;
  branchId: string;
  defaultDriverName?: string;
  fuelType: 'Diesel' | 'Petrol' | 'CNG' | 'EV';
  status: 'Available' | 'Reserved' | 'Loading' | 'In Transit' | 'Unloading' | 'Under Maintenance' | 'Inactive';
  notes?: string;
}

export interface Driver extends BaseEntity {
  code: string;
  name: string;
  phone: string;
  branchId: string;
  vehicleCategories: string[];
  assignedVehicleCode?: string;
  docRef: string;
  availability: 'Available' | 'On Trip' | 'Off Duty';
  active: boolean;
}

export interface ResourceAssignment extends BaseEntity {
  bookingId: string;
  bookingNumber: string;
  resourceType: 'crew' | 'vehicle' | 'driver';
  resourceId: string;
  resourceCode: string;
  resourceName: string;
  activityType: 'Survey' | 'Packing' | 'Loading' | 'Transportation' | 'Unloading' | 'Unpacking' | 'Assembly';
  startDate: string;
  endDate: string;
  status: 'Scheduled' | 'Active' | 'Completed' | 'Released';
  branchId: string;
  notes?: string;
}

export interface MaterialItem extends BaseEntity {
  code: string;
  name: string;
  category:
    | 'Small Cartons'
    | 'Medium Cartons'
    | 'Large Cartons'
    | 'Heavy-Duty Cartons'
    | 'Wardrobe Boxes'
    | 'Bubble Wrap'
    | 'Stretch Film'
    | 'Foam Sheets'
    | 'Packing Paper'
    | 'Adhesive Tape'
    | 'Protective Blankets'
    | 'Corner Protectors'
    | 'Mattress Covers'
    | 'Labels';
  unit: string;
  classification: 'Consumable' | 'Reusable';
  physicalStock: number;
  allocatedQty: number;
  reorderLevel: number;
  unitCostPaise: Paise;
  warehouse: string;
  supplierName: string;
  branchId: string;
  active: boolean;
}

export interface MaterialMovement extends BaseEntity {
  refNumber: string;
  materialId: string;
  materialCode: string;
  materialName: string;
  type: 'Purchase Receipt' | 'Allocation' | 'Issue' | 'Consumption' | 'Return' | 'Adjustment' | 'Damaged';
  quantity: number;
  unitCostPaise: Paise;
  totalCostPaise: Paise;
  bookingId?: string;
  bookingNumber?: string;
  crewCode?: string;
  handledBy: string;
  date: string;
  branchId: string;
  notes?: string;
}

export interface Supplier extends BaseEntity {
  code: string;
  name: string;
  categories: string[];
  phone: string;
  email: string;
  city: string;
  paymentTerms: string;
  active: boolean;
}

export interface PackingWorkOrder extends BaseEntity {
  workOrderNumber: string;
  bookingId: string;
  bookingNumber: string;
  customerName: string;
  location: string;
  scheduledDate: string;
  supervisorName: string;
  crewCode: string;
  totalItems: number;
  packedItems: number;
  totalCartons: number;
  status: 'Planned' | 'Crew Assigned' | 'Materials Issued' | 'Packing Started' | 'Partially Packed' | 'Packing Completed' | 'Review Pending' | 'Ready for Loading';
  branchId: string;
  notes?: string;
}

export interface PackedCarton extends BaseEntity {
  cartonId: string;
  barcode: string;
  bookingId: string;
  bookingNumber: string;
  sourceRoom: string;
  destinationRoom: string;
  contentsSummary: string;
  packageType: string;
  fragile: boolean;
  weightKg: number;
  condition: 'Good' | 'Minor Scuffs' | 'Damaged';
  status: 'Created' | 'Packed' | 'Ready for Loading' | 'Loaded' | 'In Transit' | 'Delivered' | 'Unpacked' | 'Damaged' | 'Missing' | 'Returned';
  branchId: string;
}

export interface TrackingEvent extends BaseEntity {
  bookingId: string;
  bookingNumber: string;
  stage: string;
  location: string;
  description: string;
  recordedBy: string;
  eventTime: string;
}

export interface StorageUnit extends BaseEntity {
  code: string;
  warehouse: string;
  branchId: string;
  category: 'Compact (10 m³)' | 'Standard (20 m³)' | 'Large (35 m³)' | 'Pallet Bay' | 'Climate-Assisted';
  capacityM3: number;
  monthlyRatePaise: Paise;
  availability: 'Available' | 'Reserved' | 'Occupied' | 'Maintenance';
  activeCustomerName?: string;
  activeBookingNumber?: string;
}

export interface StorageRequest extends BaseEntity {
  requestNumber: string;
  customerId: string;
  customerName: string;
  bookingNumber?: string;
  storageUnitId?: string;
  storageUnitCode?: string;
  startDate: string;
  expectedEndDate: string;
  requiredCapacityM3: number;
  cartonCount: number;
  billingMethod: 'Daily' | 'Weekly' | 'Monthly';
  ratePaise: Paise;
  billedPaise: Paise;
  status: 'Requested' | 'Reserved' | 'Goods Received' | 'Active Storage' | 'Release Scheduled' | 'Partially Released' | 'Released' | 'Closed';
  branchId: string;
  notes?: string;
}

export interface DamageClaim extends BaseEntity {
  claimNumber: string;
  bookingId: string;
  bookingNumber: string;
  customerName: string;
  itemOrCarton: string;
  preMoveCondition: string;
  destinationCondition: string;
  category: 'Damaged Item' | 'Missing Item' | 'Scratched Furniture' | 'Moisture / Soiling' | 'Broken Glassware';
  reportedDate: string;
  description: string;
  reviewerName: string;
  compensationPaise: Paise;
  status: 'Registered' | 'Under Review' | 'Additional Information Required' | 'Resolution Proposed' | 'Approved' | 'Rejected' | 'Resolved' | 'Closed';
  branchId: string;
  resolutionNotes?: string;
}

export interface Complaint extends BaseEntity {
  complaintNumber: string;
  customerName: string;
  bookingNumber?: string;
  category:
    | 'Delayed Packing'
    | 'Late Delivery'
    | 'Missing Item'
    | 'Damaged Item'
    | 'Quotation Concern'
    | 'Service Quality'
    | 'Payment Query'
    | 'Unpacking Concern';
  reportedDate: string;
  priority: 'High' | 'Medium' | 'Low';
  assignedTo: string;
  targetDate: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  branchId: string;
  description: string;
  resolutionNotes?: string;
}

export interface CustomerFeedback extends BaseEntity {
  bookingNumber: string;
  customerName: string;
  date: string;
  bookingRating: number;
  packingRating: number;
  staffRating: number;
  deliveryRating: number;
  overallRating: number;
  comments: string;
  branchId: string;
}

export interface CustomerInvoice extends BaseEntity {
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  bookingId: string;
  bookingNumber: string;
  issueDate: string;
  dueDate: string;
  baseServicePaise: Paise;
  additionalChargesPaise: Paise;
  discountPaise: Paise;
  taxPaise: Paise;
  totalPaise: Paise;
  advanceAllocatedPaise: Paise;
  paidPaise: Paise;
  outstandingPaise: Paise;
  status: 'Draft' | 'Issued' | 'PartiallyPaid' | 'Paid' | 'Overdue' | 'Cancelled';
  branchId: string;
  notes?: string;
}

export interface PaymentRecord extends BaseEntity {
  receiptNumber: string;
  customerId: string;
  customerName: string;
  bookingId?: string;
  bookingNumber?: string;
  invoiceId?: string;
  invoiceNumber?: string;
  type: 'Advance' | 'Invoice Payment' | 'Refund';
  amountPaise: Paise;
  method: 'Cash' | 'UPI' | 'Debit Card' | 'Credit Card' | 'Bank Transfer' | 'Cheque';
  reference: string;
  date: string;
  receivedBy: string;
  branchId: string;
  notes?: string;
}

export interface MoveExpense extends BaseEntity {
  expenseNumber: string;
  bookingId: string;
  bookingNumber: string;
  category:
    | 'Packing Materials'
    | 'Packing Labour'
    | 'Loading Labour'
    | 'Unloading Labour'
    | 'Vehicle Hire'
    | 'Fuel'
    | 'Toll'
    | 'Parking'
    | 'Driver Allowance'
    | 'Storage Costs'
    | 'Miscellaneous';
  amountPaise: Paise;
  date: string;
  method: 'Cash' | 'UPI' | 'Bank Transfer' | 'Card';
  payee: string;
  status: 'Approved' | 'Pending' | 'Settled';
  branchId: string;
  notes?: string;
}

export interface DriverAdvance extends BaseEntity {
  refNumber: string;
  driverId: string;
  driverName: string;
  bookingNumber: string;
  issuedDate: string;
  advancePaise: Paise;
  expensesPaise: Paise;
  returnedPaise: Paise;
  reimbursedPaise: Paise;
  status: 'Issued' | 'Partially Settled' | 'Settled';
  branchId: string;
  notes?: string;
}

export interface AppNotification extends BaseEntity {
  title: string;
  message: string;
  category: 'Sales' | 'Survey' | 'Operations' | 'Resources' | 'Materials' | 'Storage' | 'Claims' | 'Finance';
  priority: 'high' | 'medium' | 'low';
  link?: string;
  read: boolean;
  branchId?: string;
}

export interface ActivityLog extends BaseEntity {
  timestamp: string;
  user: string;
  role: string;
  module: string;
  action: string;
  reference?: string;
  details: string;
}

export interface AppSettings {
  id: 'default';
  businessName: string;
  tagline: string;
  defaultTaxRatePct: number;
  defaultPackingAllowancePct: number;
  defaultAdvancePct: number;
  quotationValidityDays: number;
  turnaroundBufferHours: number;
  currency: 'INR';
  dateFormat: string;
}
