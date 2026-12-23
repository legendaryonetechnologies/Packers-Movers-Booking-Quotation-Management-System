import { db } from '@/database/db';
import { daysAgoIso, daysFromNowIso, rupeesToPaise } from '@/utils/format';
import type {
  ActivityLog,
  AppNotification,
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
  MoveStage,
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

const nowIso = () => new Date().toISOString();

const TAMIL_NAMES = [
  'Ravi Kumar', 'Priya Dharshini', 'Anand Raj', 'Kavitha Murugan', 'Suresh Velu',
  'Lakshmi Narayanan', 'Prakash Selvam', 'Deepa Balasubramanian', 'Vijayakumar N.',
  'Sangeetha Krishnan', 'Maheshwaran K.', 'Nithya Subramanian', 'Arvind Swaminathan',
  'Bhuvaneswari R.', 'Chandrasekar P.', 'Dinesh Babu', 'Ezhil Arasan', 'Gayathri Mohan',
  'Harishankar T.', 'Indumathi S.', 'Jaganathan V.', 'Kalaivani D.', 'Logeshwaran M.',
  'Manimegalai K.', 'Nandakumar B.', 'Pavithra R.', 'Rajeshwari S.', 'Saravanan P.',
  'Thamizharasi G.', 'Udayakumar C.', 'Vasantha Kumar', 'Yamuna Devi', 'Balamurugan S.',
  'Chitra Venkataraman', 'Elangovan M.', 'Fathima Beevi', 'Gopalakrishnan R.', 'Hemalatha V.',
  'Ilango Chelliah', 'Jayaprakash K.', 'Kamatchi Sundaram', 'Lavanya Ramesh', 'Madhavan T.',
  'Nirmala Joseph', 'Palanisamy G.', 'Raghuraman S.', 'Selvi Natarajan', 'Thirumalai P.',
  'Uma Maheswari', 'Venkatesan R.',
];

const CITIES = ['Erode', 'Coimbatore', 'Salem', 'Chennai', 'Madurai', 'Trichy', 'Tiruppur', 'Karur', 'Hosur', 'Namakkal', 'Vellore', 'Thanjavur'];

const PICK = <T,>(arr: T[], idx: number): T => arr[idx % arr.length];

export async function ensureSeeded(): Promise<void> {
  const existing = await db.branches.count();
  if (existing > 0) return;

  const ts = nowIso();

  // 1. Settings
  await db.settings.put({
    id: 'default',
    businessName: 'LEO MoveCraft',
    tagline: 'Every Move Planned. Every Detail Delivered.',
    defaultTaxRatePct: 18,
    defaultPackingAllowancePct: 15,
    defaultAdvancePct: 20,
    quotationValidityDays: 14,
    turnaroundBufferHours: 4,
    currency: 'INR',
    dateFormat: 'dd MMM yyyy',
  });

  // 2. Branches (4)
  const branches: Branch[] = [
    {
      id: 'br_erode',
      code: 'LEO-ERD',
      name: 'LEO MoveCraft — Erode Main Office',
      city: 'Erode',
      address: '42, Perundurai Road, Erode — 638011 (Demo Placeholder)',
      managerName: 'Senthil Nathan',
      phone: '+91 424-000-0101',
      email: 'erode.demo@leomovecraft.invalid',
      hours: '08:30 AM – 07:30 PM',
      zones: ['Erode', 'Perundurai', 'Bhavani', 'Gobichettipalayam', 'Karur'],
      invoicePrefix: 'LEO-ERD',
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'br_cbe',
      code: 'LEO-CBE',
      name: 'LEO MoveCraft — Coimbatore Relocation Centre',
      city: 'Coimbatore',
      address: '118, Avinashi Road, Peelamedu, Coimbatore — 641004 (Demo Placeholder)',
      managerName: 'Meenakshi Krishnan',
      phone: '+91 422-000-0202',
      email: 'coimbatore.demo@leomovecraft.invalid',
      hours: '08:30 AM – 07:30 PM',
      zones: ['Coimbatore', 'Tiruppur', 'Pollachi', 'Mettupalayam'],
      invoicePrefix: 'LEO-CBE',
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'br_slm',
      code: 'LEO-SLM',
      name: 'LEO MoveCraft — Salem Moving Services',
      city: 'Salem',
      address: '75, Omalur Main Road, Five Roads, Salem — 636004 (Demo Placeholder)',
      managerName: 'Rajendran M.',
      phone: '+91 427-000-0303',
      email: 'salem.demo@leomovecraft.invalid',
      hours: '09:00 AM – 07:00 PM',
      zones: ['Salem', 'Namakkal', 'Dharmapuri', 'Hosur', 'Attur'],
      invoicePrefix: 'LEO-SLM',
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'br_chn',
      code: 'LEO-CHN',
      name: 'LEO MoveCraft — Chennai Operations Branch',
      city: 'Chennai',
      address: '214, Anna Salai, Guindy, Chennai — 600032 (Demo Placeholder)',
      managerName: 'Karthik Sundaram',
      phone: '+91 44-0000-0404',
      email: 'chennai.demo@leomovecraft.invalid',
      hours: '08:00 AM – 08:00 PM',
      zones: ['Chennai', 'Kanchipuram', 'Chengalpattu', 'Vellore', 'Sriperumbudur'],
      invoicePrefix: 'LEO-CHN',
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];
  await db.branches.bulkPut(branches);

  // 3. Staff (20)
  const staffRoles = [
    ['Sales Executive', 'Sales'],
    ['Survey Executive', 'Surveys'],
    ['Operations Coordinator', 'Operations'],
    ['Packing Supervisor', 'Operations'],
    ['Accountant', 'Finance'],
  ] as const;

  const staff: Staff[] = Array.from({ length: 20 }, (_, i) => {
    const [role, dept] = PICK([...staffRoles], i);
    const branch = PICK(branches, i);
    return {
      id: `stf_${i + 1}`,
      employeeId: `LEO-EMP-${String(i + 1).padStart(3, '0')}`,
      name: TAMIL_NAMES[(i + 10) % TAMIL_NAMES.length],
      role,
      department: dept,
      branchId: branch.id,
      phone: `+91 90000-${String(10100 + i).slice(-5)}`,
      email: `staff${i + 1}.demo@leomovecraft.invalid`,
      specialisation: dept === 'Surveys' ? 'Residential & Office Surveys' : dept === 'Operations' ? 'Household Packing' : 'Customer Relations',
      dailyCostPaise: rupeesToPaise(850 + (i % 4) * 200),
      active: true,
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.staff.bulkPut(staff);

  // 4. Packing Crews (10)
  const crews: PackingCrew[] = Array.from({ length: 10 }, (_, i) => {
    const branch = PICK(branches, i);
    const num = String(i + 1).padStart(3, '0');
    return {
      id: `crew_${i + 1}`,
      code: `LEO-TEAM-${num}`,
      name: `${branch.city} Packing Team ${num}`,
      branchId: branch.id,
      supervisorName: TAMIL_NAMES[(i + 20) % TAMIL_NAMES.length],
      memberCount: 4 + (i % 3),
      members: ['Senior Packer', 'Packing Assistant', 'Loading Assistant', 'Assembly Coordinator'].slice(0, 4 + (i % 3)),
      supportedServices: ['Local Household Shifting', 'Intercity Household Relocation', 'Office Relocation'],
      dailyCostPaise: rupeesToPaise(3200 + (i % 3) * 800),
      availability: i === 2 ? 'Assigned' : i % 4 === 0 ? 'Assigned' : 'Available',
      active: true,
      notes: 'Trained fictional demonstration relocation team.',
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.crews.bulkPut(crews);

  // 5. Vehicles (16)
  const vehicleSpecs: Array<{ cat: Vehicle['category']; brand: string; model: string; vol: number; wt: number }> = [
    { cat: 'Mini Truck', brand: 'Tata', model: 'Ace Gold', vol: 8, wt: 750 },
    { cat: 'Pickup Vehicle', brand: 'Mahindra', model: 'Bolero Pik-Up', vol: 10, wt: 1200 },
    { cat: 'Small Moving Van', brand: 'Ashok Leyland', model: 'Dost Strong', vol: 14, wt: 1500 },
    { cat: 'Medium Moving Truck', brand: 'Eicher', model: 'Pro 2049', vol: 22, wt: 2500 },
    { cat: 'Large Moving Truck', brand: 'Tata', model: 'LPT 1109', vol: 34, wt: 5000 },
    { cat: 'Container Vehicle', brand: 'Eicher', model: 'Pro 3015', vol: 45, wt: 7500 },
  ];
  const vehicles: Vehicle[] = Array.from({ length: 16 }, (_, i) => {
    const spec = i === 7 ? vehicleSpecs[3] : PICK(vehicleSpecs, i);
    const branch = i === 7 ? branches[0] : PICK(branches, i);
    const code = `LEO-VEH-${String(i + 1).padStart(3, '0')}`;
    return {
      id: `veh_${i + 1}`,
      code,
      brand: spec.brand,
      model: spec.model,
      registrationRef: `TN-${33 + (i % 6)}-DEMO-${String(1000 + i * 37)}`,
      category: spec.cat,
      ownership: i % 5 === 0 ? 'Hired' : 'Owned',
      cargoVolumeM3: spec.vol,
      payloadKg: spec.wt,
      branchId: branch.id,
      defaultDriverName: TAMIL_NAMES[(i + 5) % TAMIL_NAMES.length],
      fuelType: i % 6 === 0 ? 'CNG' : 'Diesel',
      status: i === 7 ? 'Reserved' : i === 13 ? 'Under Maintenance' : i % 4 === 1 ? 'In Transit' : 'Available',
      notes: 'Illustrative demo vehicle capacity — not a legal load guarantee.',
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.vehicles.bulkPut(vehicles);

  // 6. Drivers (16)
  const drivers: Driver[] = Array.from({ length: 16 }, (_, i) => ({
    id: `drv_${i + 1}`,
    code: `LEO-DRV-${String(i + 1).padStart(3, '0')}`,
    name: TAMIL_NAMES[(i + 5) % TAMIL_NAMES.length],
    phone: `+91 90001-${String(20000 + i).slice(-5)}`,
    branchId: PICK(branches, i).id,
    vehicleCategories: ['Small Moving Van', 'Medium Moving Truck', 'Large Moving Truck'],
    assignedVehicleCode: vehicles[i].code,
    docRef: `DEMO-REF-DRV-${String(i + 1).padStart(3, '0')}`,
    availability: i % 4 === 1 ? 'On Trip' : 'Available',
    active: true,
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.drivers.bulkPut(drivers);

  // 7. Item Master (32 realistic household items)
  const itemTemplates: Array<[string, ItemMaster['category'], number, number, number, number, boolean, boolean]> = [
    ['Three-Seater Sofa', 'Living Room', 210, 90, 85, 65, false, false],
    ['Single-Seater Sofa', 'Living Room', 90, 85, 85, 28, false, false],
    ['Centre Table', 'Living Room', 110, 60, 45, 22, true, false],
    ['TV Unit', 'Living Room', 160, 45, 55, 40, false, true],
    ['LED Television (55")', 'Living Room', 125, 10, 75, 18, true, false],
    ['Display Cabinet', 'Living Room', 120, 40, 180, 60, true, true],
    ['Bookshelf', 'Living Room', 90, 35, 175, 38, false, false],
    ['Carpet / Rug', 'Living Room', 180, 25, 25, 12, false, false],
    ['King Size Bed Frame', 'Bedroom', 205, 185, 45, 85, false, true],
    ['Double Bed Frame', 'Bedroom', 195, 155, 45, 68, false, true],
    ['Single Bed Frame', 'Bedroom', 195, 95, 40, 42, false, true],
    ['Spring Mattress', 'Bedroom', 195, 155, 25, 35, false, false],
    ['Wooden Wardrobe (3-Door)', 'Bedroom', 135, 55, 195, 95, false, true],
    ['Dressing Table', 'Bedroom', 85, 45, 170, 35, true, true],
    ['Bedside Table', 'Bedroom', 50, 40, 50, 14, false, false],
    ['Double-Door Refrigerator', 'Kitchen', 75, 70, 175, 78, true, false],
    ['Microwave Oven', 'Kitchen', 55, 45, 35, 16, true, false],
    ['Kitchen Utensils Carton', 'Kitchen', 50, 40, 40, 18, true, false],
    ['Gas Stove (3-Burner)', 'Kitchen', 78, 40, 15, 10, true, false],
    ['Dining Table (6-Seater)', 'Dining Room', 180, 90, 75, 70, true, true],
    ['Dining Chair', 'Dining Room', 48, 50, 90, 8, false, false],
    ['Crockery Cabinet', 'Dining Room', 110, 42, 165, 55, true, false],
    ['Office Desk', 'Office', 140, 70, 75, 45, false, true],
    ['Ergonomic Office Chair', 'Office', 65, 65, 115, 18, false, false],
    ['Desktop Monitor', 'Office', 62, 15, 45, 6, true, false],
    ['Filing Cabinet', 'Office', 50, 60, 130, 42, false, false],
    ['Washing Machine (Front Load)', 'Other Items', 60, 60, 85, 70, true, false],
    ['Air Cooler', 'Other Items', 65, 45, 110, 22, false, false],
    ['Bicycle', 'Other Items', 175, 55, 105, 16, false, false],
    ['Large Suitcase', 'Other Items', 75, 50, 30, 22, false, false],
    ['General Household Carton', 'Other Items', 48, 38, 38, 16, false, false],
    ['Plant Container', 'Other Items', 40, 40, 65, 15, true, false],
  ];

  const itemMaster: ItemMaster[] = itemTemplates.map(([name, category, l, w, h, wt, fragile, disasm], i) => ({
    id: `itm_${i + 1}`,
    code: `ITM-${String(i + 1).padStart(3, '0')}`,
    name,
    category,
    lengthCm: l,
    widthCm: w,
    heightCm: h,
    defaultVolumeM3: Number(((l * w * h) / 1_000_000).toFixed(3)),
    defaultWeightKg: wt,
    defaultMaterialHint: fragile ? 'Bubble Wrap + Foam Sheet + Heavy Carton' : 'Stretch Film + Protective Blanket',
    fragile,
    disassemblyRequired: disasm,
    handlingNotes: fragile ? 'Mark fragile; pack upright with cushioning.' : 'Standard protective wrapping.',
    active: true,
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.itemMaster.bulkPut(itemMaster);

  // 8. Service Packages (4)
  const servicePackages: ServicePackage[] = [
    {
      id: 'pkg_essential',
      code: 'PKG-ESS',
      name: 'Essential Move',
      description: 'Budget-friendly loading, transportation and unloading for pre-packed households.',
      includedServices: ['Loading', 'Transportation', 'Unloading'],
      excludedServices: ['Packing Materials', 'Packing Labour', 'Unpacking', 'Furniture Assembly'],
      pricingMethod: 'Distance Based',
      defaultCrewSize: 3,
      basePricePaise: rupeesToPaise(8500),
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'pkg_complete',
      code: 'PKG-CMP',
      name: 'Complete Home Move',
      description: 'End-to-end packing, loading, safe transportation, unloading and basic unpacking.',
      includedServices: ['Packing', 'Carton Labelling', 'Loading', 'Transportation', 'Unloading', 'Basic Unpacking'],
      excludedServices: ['Temporary Storage', 'Electrical Fixtures'],
      pricingMethod: 'Fixed Route',
      defaultCrewSize: 4,
      basePricePaise: rupeesToPaise(18500),
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'pkg_premium',
      code: 'PKG-PRM',
      name: 'Premium Relocation',
      description: 'White-glove survey, multi-layer packing, disassembly/assembly coordination and full unpacking.',
      includedServices: ['Detailed Survey', 'Multi-layer Packing', 'Item Labelling', 'Furniture Disassembly', 'Loading', 'Transportation', 'Unloading', 'Full Unpacking', 'Furniture Assembly'],
      excludedServices: ['Insurance Policy Issuance'],
      pricingMethod: 'Volume Based',
      defaultCrewSize: 6,
      basePricePaise: rupeesToPaise(28500),
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'pkg_corporate',
      code: 'PKG-CRP',
      name: 'Corporate Relocation',
      description: 'Department-wise office inventory, workstation labelling, packing and destination setup checklist.',
      includedServices: ['Office Survey', 'Department Coding', 'Workstation Packing', 'Transportation', 'Destination Allocation', 'Completion Checklist'],
      excludedServices: ['Server Networking Re-configuration'],
      pricingMethod: 'Dedicated Vehicle',
      defaultCrewSize: 7,
      basePricePaise: rupeesToPaise(45000),
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];
  await db.servicePackages.bulkPut(servicePackages);

  // 9. Rate Cards (10)
  const rateCards: RateCard[] = [
    { id: 'rc_1', code: 'RC-LOC-1BHK', name: 'Local Shifting — 1 BHK', category: 'Local Relocation', pricingBasis: 'Per Move', unitRatePaise: rupeesToPaise(6500), minimumChargePaise: rupeesToPaise(5500), zone: 'All Branches', distanceBand: '0–25 km', propertySizeBand: '1 BHK', customerCategory: 'Residential', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_2', code: 'RC-LOC-2BHK', name: 'Local Shifting — 2 BHK', category: 'Local Relocation', pricingBasis: 'Per Move', unitRatePaise: rupeesToPaise(10500), minimumChargePaise: rupeesToPaise(9000), zone: 'All Branches', distanceBand: '0–25 km', propertySizeBand: '2 BHK', customerCategory: 'Residential', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_3', code: 'RC-INT-VOL', name: 'Intercity Transport (Volume)', category: 'Intercity Relocation', pricingBasis: 'Per m³', unitRatePaise: rupeesToPaise(680), minimumChargePaise: rupeesToPaise(10000), zone: 'Tamil Nadu', distanceBand: '100–500 km', propertySizeBand: 'All', customerCategory: 'All', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_4', code: 'RC-VEH-MED', name: 'Medium Moving Truck Hire', category: 'Vehicle Hire', pricingBasis: 'Per Day', unitRatePaise: rupeesToPaise(7500), minimumChargePaise: rupeesToPaise(7500), zone: 'All Branches', distanceBand: 'Regional', propertySizeBand: '2–3 BHK', customerCategory: 'All', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_5', code: 'RC-LAB-PCK', name: 'Packing Crew Labour', category: 'Packing Labour', pricingBasis: 'Per Person / Day', unitRatePaise: rupeesToPaise(900), minimumChargePaise: rupeesToPaise(2700), zone: 'All Branches', distanceBand: 'All', propertySizeBand: 'All', customerCategory: 'All', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_6', code: 'RC-MAT-KIT', name: '2 BHK Standard Packing Kit', category: 'Packing Materials', pricingBasis: 'Per Kit', unitRatePaise: rupeesToPaise(3800), minimumChargePaise: rupeesToPaise(2500), zone: 'All Branches', distanceBand: 'All', propertySizeBand: '2 BHK', customerCategory: 'Residential', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_7', code: 'RC-UNP-STD', name: 'Basic Unpacking Service', category: 'Unpacking', pricingBasis: 'Per Move', unitRatePaise: rupeesToPaise(2000), minimumChargePaise: rupeesToPaise(1500), zone: 'All Branches', distanceBand: 'All', propertySizeBand: '2 BHK', customerCategory: 'All', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_8', code: 'RC-STR-STD', name: 'Standard Storage Unit (20 m³)', category: 'Storage', pricingBasis: 'Per Month', unitRatePaise: rupeesToPaise(4500), minimumChargePaise: rupeesToPaise(2500), zone: 'Erode / Chennai', distanceBand: 'N/A', propertySizeBand: '2 BHK', customerCategory: 'All', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_9', code: 'RC-ADD-FLR', name: 'No-Lift Staircase Surcharge', category: 'Additional', pricingBasis: 'Per Floor', unitRatePaise: rupeesToPaise(600), minimumChargePaise: rupeesToPaise(600), zone: 'All Branches', distanceBand: 'All', propertySizeBand: 'All', customerCategory: 'All', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
    { id: 'rc_10', code: 'RC-CORP-DAY', name: 'Corporate Shift Rate', category: 'Intercity Relocation', pricingBasis: 'Per Team / Day', unitRatePaise: rupeesToPaise(18000), minimumChargePaise: rupeesToPaise(18000), zone: 'All Branches', distanceBand: 'All', propertySizeBand: 'Office', customerCategory: 'Corporate', effectiveDate: daysAgoIso(180), active: true, createdAt: ts, updatedAt: ts },
  ];
  await db.rateCards.bulkPut(rateCards);

  // 10. Customers (50) — customer[0] is Ravi Kumar (fixture)
  const customers: Customer[] = TAMIL_NAMES.map((name, i) => {
    const branch = i === 0 ? branches[0] : PICK(branches, i);
    const categories: Customer['category'][] = ['Residential Customer', 'Corporate Customer', 'Office Relocation Customer', 'Regular Customer', 'Referral Customer'];
    return {
      id: `cust_${i + 1}`,
      code: `LEO-CUST-${String(i + 1).padStart(4, '0')}`,
      name,
      phone: `+91 98420-${String(10000 + i * 17).slice(-5)}`,
      email: `${name.toLowerCase().replace(/[^a-z]/g, '')}.demo@example.invalid`,
      category: i === 0 ? 'Residential Customer' : PICK(categories, i),
      city: i === 0 ? 'Erode' : PICK(CITIES, i),
      billingAddress: `${12 + i}, Demo Street, ${i === 0 ? 'Erode' : PICK(CITIES, i)} — Tamil Nadu`,
      preferredContact: i % 3 === 0 ? 'Phone' : i % 3 === 1 ? 'Email' : 'In-Person',
      paymentTerms: i % 5 === 1 ? 'Net 15 Days' : '20% Advance, 80% on Delivery',
      branchId: branch.id,
      notes: i === 0 ? 'Sample demonstration customer for fixture LEO-MOVE-0042.' : undefined,
      active: true,
      createdAt: daysAgoIso(90 - (i % 70)),
      updatedAt: ts,
    };
  });
  await db.customers.bulkPut(customers);

  // 11. Enquiries (60)
  const enqStatuses: CustomerEnquiry['status'][] = [
    'New', 'Contacted', 'Survey Required', 'Survey Scheduled', 'Quotation Prepared', 'Negotiation', 'Converted', 'Lost',
  ];
  const enqSources: CustomerEnquiry['source'][] = [
    'Telephone Enquiry', 'Website Enquiry', 'Walk-in', 'Customer Referral', 'Corporate Enquiry', 'Social Media Campaign',
  ];
  const enquiries: CustomerEnquiry[] = Array.from({ length: 60 }, (_, i) => {
    const cust = PICK(customers, i);
    const branch = PICK(branches, i);
    const dest = i === 0 ? 'Chennai' : PICK(CITIES, i + 3);
    return {
      id: `enq_${i + 1}`,
      enquiryNumber: `LEO-ENQ-${String(i + 1).padStart(4, '0')}`,
      customerId: cust.id,
      customerName: cust.name,
      phone: cust.phone,
      email: cust.email,
      enquiryDate: daysAgoIso(Math.max(0, 65 - i)),
      serviceType: i % 6 === 0 ? 'Office Relocation' : i % 3 === 0 ? 'Local Household Shifting' : 'Intercity Household Relocation',
      originCity: i === 0 ? 'Erode' : cust.city,
      destinationCity: dest === cust.city ? 'Chennai' : dest,
      originAddress: `${10 + i}, Main Road, ${i === 0 ? 'Erode' : cust.city}`,
      destinationAddress: `${25 + i}, Avenue, ${dest}`,
      propertyType: i % 6 === 0 ? 'Office Floor' : i % 3 === 0 ? '3 BHK Villa' : i % 2 === 0 ? '2 BHK Apartment' : '1 BHK Flat',
      householdSize: i % 3 === 0 ? 'Large' : 'Medium',
      preferredMoveDate: daysFromNowIso((i % 25) - 5),
      packingRequired: true,
      unpackingRequired: i % 2 === 0,
      storageRequired: i % 7 === 0,
      vehicleRelocationRequired: i % 10 === 0,
      surveyRequired: true,
      estimatedBudgetPaise: rupeesToPaise(18000 + (i % 6) * 6500),
      source: PICK(enqSources, i),
      assignedExecutiveId: staff[i % 4].id,
      assignedExecutiveName: staff[i % 4].name,
      followUpDate: daysFromNowIso(i % 7),
      status: i === 0 ? 'Converted' : PICK(enqStatuses, i),
      branchId: branch.id,
      notes: 'Fictional demonstration enquiry record.',
      createdAt: daysAgoIso(Math.max(0, 65 - i)),
      updatedAt: ts,
    };
  });
  await db.enquiries.bulkPut(enquiries);

  // 12. Follow-ups (24)
  const followUps: FollowUp[] = Array.from({ length: 24 }, (_, i) => {
    const enq = enquiries[i];
    return {
      id: `fup_${i + 1}`,
      customerId: enq.customerId,
      customerName: enq.customerName,
      enquiryId: enq.id,
      enquiryNumber: enq.enquiryNumber,
      assignedExecutiveName: enq.assignedExecutiveName,
      scheduledDate: daysFromNowIso((i % 10) - 2),
      scheduledTime: `${10 + (i % 7)}:00`,
      type: PICK(['Customer Enquiry', 'Survey Confirmation', 'Quotation Discussion', 'Booking Confirmation', 'Payment Reminder', 'Post-Move Follow-up'], i),
      priority: i % 3 === 0 ? 'High' : i % 3 === 1 ? 'Medium' : 'Low',
      status: i % 4 === 0 ? 'Completed' : 'Pending',
      branchId: enq.branchId,
      notes: 'Demo follow-up note — no actual calls or messages sent.',
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.followUps.bulkPut(followUps);

  // 13. Survey Appointments (18)
  const surveyAppointments: SurveyAppointment[] = Array.from({ length: 18 }, (_, i) => {
    const enq = enquiries[i];
    return {
      id: `sap_${i + 1}`,
      surveyRef: `LEO-SAP-${String(i + 1).padStart(4, '0')}`,
      customerId: enq.customerId,
      customerName: enq.customerName,
      enquiryId: enq.id,
      surveyType: i % 3 === 0 ? 'On-Site Survey — Demo' : i % 3 === 1 ? 'Video Survey Record — Demo' : 'Telephone Survey — Demo',
      location: enq.originAddress,
      executiveId: staff[(i % 4) + 1].id,
      executiveName: staff[(i % 4) + 1].name,
      surveyDate: daysFromNowIso((i % 12) - 4),
      timeWindow: i % 2 === 0 ? '10:00 AM – 11:00 AM' : '03:00 PM – 04:00 PM',
      durationMinutes: 60,
      status: i < 6 ? 'Completed' : i % 3 === 0 ? 'Confirmed' : 'Scheduled',
      branchId: enq.branchId,
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.surveyAppointments.bulkPut(surveyAppointments);

  // 14. Pre-Move Surveys (10 detailed surveys including Ravi Kumar fixture)
  const surveys: PreMoveSurvey[] = Array.from({ length: 10 }, (_, i) => {
    const isFixture = i === 0;
    const cust = customers[i];
    const items = [
      { id: `si_${i}_1`, room: 'Living Room', itemMasterId: 'itm_1', name: 'Three-Seater Sofa', quantity: 1, lengthCm: 210, widthCm: 90, heightCm: 85, weightKg: 65, volumeM3: 1.607, fragile: false, condition: 'Good' as const, packingRequired: true, disassemblyRequired: false },
      { id: `si_${i}_2`, room: 'Living Room', itemMasterId: 'itm_5', name: 'LED Television (55")', quantity: 1, lengthCm: 125, widthCm: 10, heightCm: 75, weightKg: 18, volumeM3: 0.094, fragile: true, condition: 'Good' as const, packingRequired: true, disassemblyRequired: false },
      { id: `si_${i}_3`, room: 'Bedroom', itemMasterId: 'itm_9', name: 'King Size Bed Frame', quantity: 1, lengthCm: 205, widthCm: 185, heightCm: 45, weightKg: 85, volumeM3: 1.707, fragile: false, condition: 'Good' as const, packingRequired: true, disassemblyRequired: true },
      { id: `si_${i}_4`, room: 'Bedroom', itemMasterId: 'itm_13', name: 'Wooden Wardrobe (3-Door)', quantity: 1, lengthCm: 135, widthCm: 55, heightCm: 195, weightKg: 95, volumeM3: 1.448, fragile: false, condition: 'Minor Scratches' as const, packingRequired: true, disassemblyRequired: true },
      { id: `si_${i}_5`, room: 'Kitchen', itemMasterId: 'itm_16', name: 'Double-Door Refrigerator', quantity: 1, lengthCm: 75, widthCm: 70, heightCm: 175, weightKg: 78, volumeM3: 0.919, fragile: true, condition: 'Good' as const, packingRequired: true, disassemblyRequired: false },
      { id: `si_${i}_6`, room: 'Dining Room', itemMasterId: 'itm_20', name: 'Dining Table (6-Seater)', quantity: 1, lengthCm: 180, widthCm: 90, heightCm: 75, weightKg: 70, volumeM3: 1.215, fragile: true, condition: 'Good' as const, packingRequired: true, disassemblyRequired: true },
    ];
    return {
      id: `srv_${i + 1}`,
      surveyNumber: `LEO-SRV-${String(i + 1).padStart(4, '0')}`,
      customerId: cust.id,
      customerName: cust.name,
      enquiryId: enquiries[i].id,
      originCity: isFixture ? 'Erode' : cust.city,
      destinationCity: isFixture ? 'Chennai' : PICK(CITIES, i + 2),
      moveDate: daysFromNowIso(isFixture ? 5 : i * 2),
      serviceType: isFixture ? 'Intercity Household Relocation' : enquiries[i].serviceType,
      originAccess: {
        propertyType: isFixture ? '2 BHK Apartment' : enquiries[i].propertyType,
        rooms: 4,
        floorNumber: 2 + (i % 3),
        liftAvailable: i % 2 === 0,
        liftNotes: i % 2 === 0 ? 'Standard service lift fits cartons and small furniture.' : 'No lift; narrow staircase carry.',
        staircaseAccess: i % 2 === 0 ? 'Easy' : 'Moderate',
        parkingAvailable: true,
        loadingAccess: 'Short Carry',
        carryingDistanceMetres: 25,
        restrictions: 'Moving allowed 09:00 AM – 06:00 PM',
        observations: 'Fictional planning observation.',
      },
      destinationAccess: {
        propertyType: '2 BHK Apartment',
        rooms: 4,
        floorNumber: 3,
        liftAvailable: true,
        liftNotes: 'Elevator available near parking bay.',
        staircaseAccess: 'Easy',
        parkingAvailable: true,
        loadingAccess: 'Direct',
        carryingDistanceMetres: 15,
        restrictions: 'Security gate pass required.',
        observations: 'Fictional planning observation.',
      },
      rooms: ['Living Room', 'Bedroom', 'Kitchen', 'Dining Room'],
      items,
      servicesRequired: {
        packing: true,
        disassembly: true,
        loading: true,
        transportation: true,
        unloading: true,
        unpacking: true,
        assembly: i % 2 === 0,
        storage: false,
        specialHandling: true,
      },
      estimatedCartons: isFixture ? 38 : 28 + (i % 20),
      unpackedVolumeM3: isFixture ? 15.6 : 12 + (i % 10),
      packedVolumeM3: isFixture ? 18 : Number(((12 + (i % 10)) * 1.15).toFixed(1)),
      estimatedWeightKg: isFixture ? 1250 : 950 + i * 110,
      packingAllowancePct: 15,
      recommendedCrewSize: isFixture ? 4 : 4 + (i % 3),
      recommendedVehicleCategory: 'Medium Moving Truck',
      status: isFixture ? 'Converted to Quotation' : i < 6 ? 'Completed' : 'Draft',
      branchId: cust.branchId,
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.surveys.bulkPut(surveys);

  // 15. Quotations (36) — quotation[0] matches Ravi Kumar fixture (LEO-MOVE-0042)
  const quotations: MovingQuotation[] = Array.from({ length: 36 }, (_, i) => {
    const isFixture = i === 0;
    const cust = PICK(customers, i);
    const packingPaise = rupeesToPaise(isFixture ? 6500 : 4500 + (i % 5) * 1500);
    const transportPaise = rupeesToPaise(isFixture ? 12000 : 8500 + (i % 6) * 2800);
    const loadingUnloadingPaise = rupeesToPaise(isFixture ? 4000 : 3000 + (i % 4) * 1000);
    const unpackingPaise = rupeesToPaise(isFixture ? 2000 : 1500 + (i % 3) * 500);
    const discountPaise = rupeesToPaise(isFixture ? 500 : i % 4 === 0 ? 1000 : 0);
    const subtotalBeforeTaxPaise = packingPaise + transportPaise + loadingUnloadingPaise + unpackingPaise - discountPaise;
    const taxRatePct = 18;
    const taxAmountPaise = Math.round((subtotalBeforeTaxPaise * taxRatePct) / 100);
    const totalAmountPaise = subtotalBeforeTaxPaise + taxAmountPaise;
    const qStatuses: MovingQuotation['status'][] = ['Draft', 'Issued', 'Under Negotiation', 'Accepted', 'Converted to Booking', 'Revised', 'Expired'];
    return {
      id: `quo_${i + 1}`,
      quotationNumber: isFixture ? 'LEO-QUO-0042' : `LEO-QUO-${String(i + 1).padStart(4, '0')}`,
      revisionNumber: i % 5 === 0 && !isFixture ? 2 : 1,
      customerId: cust.id,
      customerName: cust.name,
      surveyId: i < surveys.length ? surveys[i].id : undefined,
      surveyNumber: i < surveys.length ? surveys[i].surveyNumber : undefined,
      originCity: isFixture ? 'Erode' : cust.city,
      destinationCity: isFixture ? 'Chennai' : PICK(CITIES, i + 3),
      moveDate: daysFromNowIso(isFixture ? 5 : (i % 20) - 8),
      propertyType: isFixture ? '2 BHK Apartment' : i % 3 === 0 ? '3 BHK' : '2 BHK Apartment',
      packageId: isFixture ? 'pkg_complete' : PICK(servicePackages, i).id,
      packageName: isFixture ? 'Complete Home Move' : PICK(servicePackages, i).name,
      pricingMethod: 'Fixed Route',
      estimatedVolumeM3: isFixture ? 18 : 12 + (i % 16),
      estimatedWeightKg: isFixture ? 1250 : 850 + (i % 10) * 140,
      estimatedCartons: isFixture ? 38 : 24 + (i % 28),
      plannedCrewSize: isFixture ? 4 : 4 + (i % 3),
      proposedVehicleCategory: 'Medium Moving Truck',
      charges: {
        baseMovingPaise: 0,
        transportPaise,
        packingPaise,
        loadingUnloadingPaise,
        unpackingPaise,
        disassemblyAssemblyPaise: 0,
        accessSurchargePaise: 0,
        storagePaise: 0,
        additionalServicesPaise: 0,
        discountPaise,
        taxRatePct,
      },
      subtotalBeforeTaxPaise,
      taxAmountPaise,
      totalAmountPaise,
      advanceRequiredPaise: rupeesToPaise(isFixture ? 5000 : Math.round(totalAmountPaise / 100 * 0.2)),
      validityDate: daysFromNowIso(14),
      status: isFixture ? 'Converted to Booking' : PICK(qStatuses, i),
      inclusions: ['Protective packing materials', 'Trained packing & loading crew', 'Door-to-door transportation', 'Basic unpacking & placement'],
      exclusions: ['Government transit levies (if any)', 'Private insurance policies', 'Electrical fixture uninstallation'],
      terms: '20% advance confirms booking slot. Remaining balance due prior to final unloading handover.',
      branchId: cust.branchId,
      assignedExecutiveName: staff[i % 4].name,
      createdAt: daysAgoIso(Math.max(0, 45 - i)),
      updatedAt: ts,
    };
  });
  await db.quotations.bulkPut(quotations);

  // 16. Discount Approvals (6)
  const discountApprovals: DiscountApproval[] = Array.from({ length: 6 }, (_, i) => ({
    id: `da_${i + 1}`,
    quotationId: quotations[i + 1].id,
    quotationNumber: quotations[i + 1].quotationNumber,
    customerName: quotations[i + 1].customerName,
    approvalType: i % 2 === 0 ? 'Additional Discount' : 'Special Customer Rate',
    requestedAdjustmentPaise: rupeesToPaise(1500 + i * 500),
    marginImpactPct: 3.5 + i * 0.8,
    reason: 'Competitive quote matching for repeat household customer.',
    requestedBy: staff[i % 3].name,
    approverName: i < 3 ? 'Senthil Nathan' : undefined,
    decisionDate: i < 3 ? daysAgoIso(i + 1) : undefined,
    status: i < 2 ? 'Approved' : i === 2 ? 'Rejected' : 'Pending',
    branchId: quotations[i + 1].branchId,
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.discountApprovals.bulkPut(discountApprovals);

  // 17. Relocation Bookings (32) — booking[0] is exact fixture LEO-MOVE-0042!
  const bookingStages: MoveStage[] = [
    'Confirmed Booking', 'Packing Scheduled', 'Packing In Progress', 'Loaded',
    'In Transit', 'Delivered', 'Unpacking', 'Completed',
  ];
  const bookings: RelocationBooking[] = Array.from({ length: 32 }, (_, i) => {
    const isFixture = i === 0;
    const quo = quotations[i];
    const stage: MoveStage = isFixture ? 'Confirmed Booking' : PICK(bookingStages, i);
    const statusMap: Record<MoveStage, RelocationBooking['status']> = {
      'Survey Pending': 'Draft',
      'Quotation Pending': 'Awaiting Confirmation',
      'Awaiting Confirmation': 'Awaiting Confirmation',
      'Confirmed Booking': 'Confirmed',
      'Packing Scheduled': 'Ready for Packing',
      'Packing In Progress': 'Move In Progress',
      Loaded: 'Move In Progress',
      'In Transit': 'Move In Progress',
      Delivered: 'Delivered',
      Unpacking: 'Delivered',
      Completed: 'Completed',
    };
    const crew = isFixture ? crews[2] : PICK(crews, i);
    const vehicle = isFixture ? vehicles[7] : PICK(vehicles, i);
    const driver = isFixture ? drivers[7] : PICK(drivers, i);
    const moveDate = isFixture ? daysFromNowIso(5) : daysAgoIso(25 - i * 1.3);
    return {
      id: `bk_${i + 1}`,
      bookingNumber: isFixture ? 'LEO-MOVE-0042' : `LEO-MOVE-${String(100 + i).padStart(4, '0')}`,
      customerId: quo.customerId,
      customerName: quo.customerName,
      quotationId: quo.id,
      quotationNumber: quo.quotationNumber,
      surveyId: quo.surveyId,
      moveType: isFixture ? 'Intercity Household Relocation' : i % 5 === 0 ? 'Local Household Shifting' : i % 7 === 0 ? 'Office Relocation' : 'Intercity Household Relocation',
      originCity: isFixture ? 'Erode' : quo.originCity,
      destinationCity: isFixture ? 'Chennai' : quo.destinationCity,
      originAddress: isFixture ? '28, Brough Road, Erode — 638001' : `${10 + i}, Main Road, ${quo.originCity}`,
      destinationAddress: isFixture ? '14, Velachery Main Road, Chennai — 600042' : `${40 + i}, Cross Street, ${quo.destinationCity}`,
      propertyType: quo.propertyType,
      moveDate,
      packingStartDate: moveDate,
      expectedDeliveryDate: daysFromNowIso(isFixture ? 7 : 3 - (i % 10)),
      packageName: quo.packageName,
      estimatedVolumeM3: quo.estimatedVolumeM3,
      estimatedWeightKg: quo.estimatedWeightKg,
      estimatedCartons: quo.estimatedCartons,
      approvedAmountPaise: quo.subtotalBeforeTaxPaise,
      taxAmountPaise: quo.taxAmountPaise,
      totalWithTaxPaise: quo.totalAmountPaise,
      advanceRequiredPaise: quo.advanceRequiredPaise,
      advancePaidPaise: isFixture ? rupeesToPaise(5000) : quo.advanceRequiredPaise,
      paymentTerms: '20% Advance, 80% before unloading completion',
      assignedCrewId: crew.id,
      assignedCrewCode: crew.code,
      assignedVehicleId: vehicle.id,
      assignedVehicleCode: vehicle.code,
      assignedDriverId: driver.id,
      assignedDriverName: driver.name,
      coordinatorName: 'Divya Bharathi',
      status: statusMap[stage],
      stage,
      branchId: quo.branchId,
      specialRequirements: isFixture ? 'Handle 55" LED TV and dining table glass top carefully.' : undefined,
      createdAt: daysAgoIso(Math.max(1, 35 - i)),
      updatedAt: ts,
    };
  });
  await db.bookings.bulkPut(bookings);

  // 18. Resource Assignments (for conflict checking demo)
  const resourceAssignments: ResourceAssignment[] = bookings.slice(0, 14).flatMap((b) => [
    {
      id: `ra_c_${b.id}`,
      bookingId: b.id,
      bookingNumber: b.bookingNumber,
      resourceType: 'crew' as const,
      resourceId: b.assignedCrewId!,
      resourceCode: b.assignedCrewCode!,
      resourceName: b.assignedCrewCode!,
      activityType: 'Packing' as const,
      startDate: b.moveDate,
      endDate: b.moveDate,
      status: b.stage === 'Completed' ? 'Completed' as const : 'Scheduled' as const,
      branchId: b.branchId,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: `ra_v_${b.id}`,
      bookingId: b.id,
      bookingNumber: b.bookingNumber,
      resourceType: 'vehicle' as const,
      resourceId: b.assignedVehicleId!,
      resourceCode: b.assignedVehicleCode!,
      resourceName: b.assignedVehicleCode!,
      activityType: 'Transportation' as const,
      startDate: b.moveDate,
      endDate: b.expectedDeliveryDate > b.moveDate ? b.expectedDeliveryDate : b.moveDate,
      status: b.stage === 'Completed' ? 'Completed' as const : 'Scheduled' as const,
      branchId: b.branchId,
      createdAt: ts,
      updatedAt: ts,
    },
  ]);
  await db.resourceAssignments.bulkPut(resourceAssignments);

  // 19. Packing Materials (16)
  const matTemplates: Array<[string, MaterialItem['category'], string, MaterialItem['classification'], number, number, number, number]> = [
    ['Small Carton (12×12×12")', 'Small Cartons', 'nos', 'Consumable', 240, 40, 80, 45],
    ['Medium Carton (18×14×14")', 'Medium Cartons', 'nos', 'Consumable', 310, 65, 100, 75],
    ['Large Carton (24×18×18")', 'Large Cartons', 'nos', 'Consumable', 120, 35, 50, 110],
    ['Heavy-Duty Double-Wall Carton', 'Heavy-Duty Cartons', 'nos', 'Consumable', 62, 18, 40, 145],
    ['Wardrobe Box with Hanger Bar', 'Wardrobe Boxes', 'nos', 'Reusable', 28, 8, 12, 320],
    ['Bubble Wrap Roll (1m × 50m)', 'Bubble Wrap', 'rolls', 'Consumable', 24, 6, 15, 320],
    ['Stretch Film Roll (500mm)', 'Stretch Film', 'rolls', 'Consumable', 18, 5, 20, 240],
    ['EPE Foam Sheets', 'Foam Sheets', 'sheets', 'Consumable', 180, 40, 80, 45],
    ['Kraft Packing Paper Bundle', 'Packing Paper', 'bundles', 'Consumable', 34, 8, 15, 210],
    ['BOPP Adhesive Tape (2" × 65m)', 'Adhesive Tape', 'rolls', 'Consumable', 95, 22, 40, 55],
    ['Protective Quilted Blankets', 'Protective Blankets', 'nos', 'Reusable', 140, 30, 40, 480],
    ['Foam Corner Protectors', 'Corner Protectors', 'pcs', 'Consumable', 320, 80, 100, 18],
    ['Mattress Cover (King/Queen)', 'Mattress Covers', 'nos', 'Consumable', 14, 6, 20, 180],
    ['Fragile / Room Barcode Labels', 'Labels', 'pcs', 'Consumable', 1200, 250, 400, 5],
  ];
  const materials: MaterialItem[] = matTemplates.map(([name, category, unit, classification, stock, alloc, reorder, cost], i) => ({
    id: `mat_${i + 1}`,
    code: `LEO-MAT-${String(i + 1).padStart(3, '0')}`,
    name,
    category,
    unit,
    classification,
    physicalStock: stock,
    allocatedQty: alloc,
    reorderLevel: reorder,
    unitCostPaise: rupeesToPaise(cost),
    warehouse: `${PICK(branches, i).city} Central Store`,
    supplierName: i % 2 === 0 ? 'Kongu Packaging Supplies' : 'Sri Murugan Corrugators',
    branchId: PICK(branches, i).id,
    active: true,
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.materials.bulkPut(materials);

  // 20. Suppliers (5)
  const suppliers: Supplier[] = [
    { id: 'sup_1', code: 'SUP-001', name: 'Kongu Packaging Supplies', categories: ['Cartons', 'Tape'], phone: '+91 90002-11001', email: 'kongu.demo@example.invalid', city: 'Erode', paymentTerms: 'Net 15', active: true, createdAt: ts, updatedAt: ts },
    { id: 'sup_2', code: 'SUP-002', name: 'Sri Murugan Corrugators', categories: ['Heavy-Duty Cartons', 'Wardrobe Boxes'], phone: '+91 90002-11002', email: 'murugan.demo@example.invalid', city: 'Coimbatore', paymentTerms: 'Net 30', active: true, createdAt: ts, updatedAt: ts },
    { id: 'sup_3', code: 'SUP-003', name: 'Kaveri Poly Films', categories: ['Bubble Wrap', 'Stretch Film'], phone: '+91 90002-11003', email: 'kaveri.demo@example.invalid', city: 'Salem', paymentTerms: 'Immediate', active: true, createdAt: ts, updatedAt: ts },
    { id: 'sup_4', code: 'SUP-004', name: 'Madras Protective Gear', categories: ['Blankets', 'Corner Protectors'], phone: '+91 90002-11004', email: 'madras.demo@example.invalid', city: 'Chennai', paymentTerms: 'Net 15', active: true, createdAt: ts, updatedAt: ts },
    { id: 'sup_5', code: 'SUP-005', name: 'TamilNadu Label Works', categories: ['Labels', 'Packing Paper'], phone: '+91 90002-11005', email: 'labels.demo@example.invalid', city: 'Tiruppur', paymentTerms: 'Net 10', active: true, createdAt: ts, updatedAt: ts },
  ];
  await db.suppliers.bulkPut(suppliers);

  // 21. Material Movements (16)
  const materialMovements: MaterialMovement[] = Array.from({ length: 16 }, (_, i) => {
    const mat = PICK(materials, i);
    const bk = PICK(bookings, i);
    const qty = 8 + (i % 12);
    return {
      id: `mm_${i + 1}`,
      refNumber: `LEO-MOV-${String(i + 1).padStart(4, '0')}`,
      materialId: mat.id,
      materialCode: mat.code,
      materialName: mat.name,
      type: i % 4 === 0 ? 'Purchase Receipt' : i % 4 === 1 ? 'Issue' : i % 4 === 2 ? 'Consumption' : 'Return',
      quantity: qty,
      unitCostPaise: mat.unitCostPaise,
      totalCostPaise: mat.unitCostPaise * qty,
      bookingId: bk.id,
      bookingNumber: bk.bookingNumber,
      crewCode: bk.assignedCrewCode,
      handledBy: 'Ramesh Kannan',
      date: daysAgoIso(18 - i),
      branchId: bk.branchId,
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.materialMovements.bulkPut(materialMovements);

  // 22. Packing Work Orders (16)
  const pwoStatuses: PackingWorkOrder['status'][] = ['Planned', 'Crew Assigned', 'Materials Issued', 'Packing Started', 'Packing Completed', 'Ready for Loading'];
  const packingWorkOrders: PackingWorkOrder[] = bookings.slice(0, 16).map((b, i) => ({
    id: `pwo_${i + 1}`,
    workOrderNumber: `LEO-PWO-${String(i + 1).padStart(4, '0')}`,
    bookingId: b.id,
    bookingNumber: b.bookingNumber,
    customerName: b.customerName,
    location: b.originAddress,
    scheduledDate: b.packingStartDate,
    supervisorName: PICK(crews, i).supervisorName,
    crewCode: b.assignedCrewCode ?? 'LEO-TEAM-001',
    totalItems: 22 + (i % 18),
    packedItems: i < 2 ? 0 : i < 6 ? 12 : 22 + (i % 18),
    totalCartons: b.estimatedCartons,
    status: i === 0 ? 'Crew Assigned' : PICK(pwoStatuses, i),
    branchId: b.branchId,
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.packingWorkOrders.bulkPut(packingWorkOrders);

  // 23. Cartons with unique barcodes (48 cartons across first 6 bookings, starting with LEO-MOVE-0042-C001..C008)
  const rooms = ['Living Room', 'Bedroom', 'Kitchen', 'Dining Room'];
  const contents = ['Crockery & Glassware', 'Books & Documents', 'Clothes & Linen', 'Kitchen Appliances', 'Electronics & Cables', 'Decor & Frames'];
  const cartons: PackedCarton[] = [];
  for (let bIdx = 0; bIdx < 6; bIdx++) {
    const b = bookings[bIdx];
    for (let c = 1; c <= 8; c++) {
      const code = `${b.bookingNumber}-C${String(c).padStart(3, '0')}`;
      cartons.push({
        id: `ctn_${bIdx}_${c}`,
        cartonId: code,
        barcode: code,
        bookingId: b.id,
        bookingNumber: b.bookingNumber,
        sourceRoom: PICK(rooms, c + bIdx),
        destinationRoom: PICK(rooms, c + bIdx),
        contentsSummary: PICK(contents, c + bIdx),
        packageType: c % 3 === 0 ? 'Heavy-Duty Carton' : 'Medium Carton',
        fragile: c % 3 === 1,
        weightKg: 10 + (c * 2),
        condition: c === 7 && bIdx === 3 ? 'Damaged' : 'Good',
        status: bIdx === 0 ? 'Packed' : bIdx === 1 ? 'Loaded' : bIdx === 2 ? 'In Transit' : bIdx === 3 ? 'Delivered' : 'Unpacked',
        branchId: b.branchId,
        createdAt: ts,
        updatedAt: ts,
      });
    }
  }
  await db.cartons.bulkPut(cartons);

  // 24. Tracking Events (manually recorded demonstration events)
  const trackingEvents: TrackingEvent[] = bookings.slice(0, 10).flatMap((b, i) => [
    { id: `trk_${i}_1`, bookingId: b.id, bookingNumber: b.bookingNumber, stage: 'Booking Confirmed', location: b.originCity, description: 'Booking confirmed and advance recorded (Demo).', recordedBy: 'Divya Bharathi', eventTime: daysAgoIso(4 + i) + 'T10:00:00Z', createdAt: ts, updatedAt: ts },
    { id: `trk_${i}_2`, bookingId: b.id, bookingNumber: b.bookingNumber, stage: 'Crew Assigned', location: b.originCity, description: `Assigned ${b.assignedCrewCode} and vehicle ${b.assignedVehicleCode}.`, recordedBy: 'Divya Bharathi', eventTime: daysAgoIso(3 + i) + 'T14:30:00Z', createdAt: ts, updatedAt: ts },
    ...(i > 1
      ? [{ id: `trk_${i}_3`, bookingId: b.id, bookingNumber: b.bookingNumber, stage: 'Departed from Origin', location: b.originCity, description: 'Manual dispatch recorded at branch office (Not live GPS).', recordedBy: 'Murugesan K.', eventTime: daysAgoIso(1 + i) + 'T07:15:00Z', createdAt: ts, updatedAt: ts }]
      : []),
  ]);
  await db.trackingEvents.bulkPut(trackingEvents);

  // 25. Storage Units (12) & Storage Requests (8)
  const storageUnits: StorageUnit[] = Array.from({ length: 12 }, (_, i) => {
    const b = PICK(branches, i);
    const cat: StorageUnit['category'] = i % 4 === 0 ? 'Compact (10 m³)' : i % 4 === 1 ? 'Standard (20 m³)' : i % 4 === 2 ? 'Large (35 m³)' : 'Climate-Assisted';
    return {
      id: `su_${i + 1}`,
      code: `STR-${b.city.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(2, '0')}`,
      warehouse: `${b.city} Relocation Warehouse`,
      branchId: b.id,
      category: cat,
      capacityM3: cat.includes('10') ? 10 : cat.includes('20') ? 20 : 35,
      monthlyRatePaise: rupeesToPaise(cat.includes('10') ? 2800 : cat.includes('20') ? 4500 : 7200),
      availability: i < 5 ? 'Occupied' : i < 7 ? 'Reserved' : 'Available',
      activeCustomerName: i < 5 ? customers[i + 5].name : undefined,
      activeBookingNumber: i < 5 ? bookings[i + 5].bookingNumber : undefined,
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.storageUnits.bulkPut(storageUnits);

  const storageRequests: StorageRequest[] = Array.from({ length: 8 }, (_, i) => ({
    id: `sr_${i + 1}`,
    requestNumber: `LEO-STR-${String(i + 1).padStart(4, '0')}`,
    customerId: customers[i + 5].id,
    customerName: customers[i + 5].name,
    bookingNumber: bookings[i + 5].bookingNumber,
    storageUnitId: storageUnits[i].id,
    storageUnitCode: storageUnits[i].code,
    startDate: daysAgoIso(20 - i * 2),
    expectedEndDate: daysFromNowIso(15 + i * 5),
    requiredCapacityM3: 14 + (i % 3) * 6,
    cartonCount: 22 + i * 4,
    billingMethod: i % 3 === 0 ? 'Weekly' : 'Monthly',
    ratePaise: storageUnits[i].monthlyRatePaise,
    billedPaise: storageUnits[i].monthlyRatePaise,
    status: i < 4 ? 'Active Storage' : i < 6 ? 'Reserved' : 'Released',
    branchId: storageUnits[i].branchId,
    notes: 'Third-party customer goods custody — not owned business inventory.',
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.storageRequests.bulkPut(storageRequests);

  // 26. Damage Claims (8), Complaints (10), Feedback (12)
  const damageClaims: DamageClaim[] = Array.from({ length: 8 }, (_, i) => ({
    id: `clm_${i + 1}`,
    claimNumber: `LEO-CLM-${String(i + 1).padStart(4, '0')}`,
    bookingId: bookings[i + 3].id,
    bookingNumber: bookings[i + 3].bookingNumber,
    customerName: bookings[i + 3].customerName,
    itemOrCarton: i % 2 === 0 ? 'Dining Table Glass Top' : `Carton ${bookings[i + 3].bookingNumber}-C007`,
    preMoveCondition: 'Good (no visible cracks)',
    destinationCondition: 'Minor edge chip observed at unpacking',
    category: i % 3 === 0 ? 'Broken Glassware' : 'Scratched Furniture',
    reportedDate: daysAgoIso(12 - i),
    description: 'Fictional demonstration damage report for workflow testing.',
    reviewerName: 'Divya Bharathi',
    compensationPaise: rupeesToPaise(1500 + i * 400),
    status: i < 2 ? 'Resolved' : i < 4 ? 'Approved' : i < 6 ? 'Under Review' : 'Registered',
    branchId: bookings[i + 3].branchId,
    resolutionNotes: i < 2 ? 'Local demo credit adjustment approved.' : undefined,
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.damageClaims.bulkPut(damageClaims);

  const complaints: Complaint[] = Array.from({ length: 10 }, (_, i) => ({
    id: `cmp_${i + 1}`,
    complaintNumber: `LEO-CMP-${String(i + 1).padStart(4, '0')}`,
    customerName: customers[i + 2].name,
    bookingNumber: bookings[i + 2].bookingNumber,
    category: PICK(['Delayed Packing', 'Late Delivery', 'Damaged Item', 'Quotation Concern', 'Unpacking Concern'], i),
    reportedDate: daysAgoIso(15 - i),
    priority: i % 3 === 0 ? 'High' : 'Medium',
    assignedTo: 'Divya Bharathi',
    targetDate: daysFromNowIso(2),
    status: i < 4 ? 'Resolved' : i < 7 ? 'In Progress' : 'Open',
    branchId: bookings[i + 2].branchId,
    description: 'Demonstration service complaint logged for resolution tracking.',
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.complaints.bulkPut(complaints);

  const feedback: CustomerFeedback[] = Array.from({ length: 12 }, (_, i) => ({
    id: `fb_${i + 1}`,
    bookingNumber: bookings[i + 4].bookingNumber,
    customerName: bookings[i + 4].customerName,
    date: daysAgoIso(20 - i),
    bookingRating: 4 + (i % 2),
    packingRating: 4 + (i % 2),
    staffRating: 5,
    deliveryRating: i % 4 === 0 ? 4 : 5,
    overallRating: i % 3 === 0 ? 4.5 : 4.8,
    comments: 'Smooth packing and polite crew. Demonstration feedback entry.',
    branchId: bookings[i + 4].branchId,
    createdAt: ts,
    updatedAt: ts,
  }));
  await db.feedback.bulkPut(feedback);

  // 27. Invoices (28) & Payments (42)
  const invoices: CustomerInvoice[] = bookings.slice(0, 28).map((b, i) => {
    const isPaid = i > 10;
    const adv = b.advancePaidPaise;
    const paidExtra = isPaid ? b.totalWithTaxPaise - adv : i % 3 === 0 ? rupeesToPaise(5000) : 0;
    const outstanding = Math.max(0, b.totalWithTaxPaise - adv - paidExtra);
    return {
      id: `inv_${i + 1}`,
      invoiceNumber: `LEO-INV-${String(i + 1).padStart(4, '0')}`,
      customerId: b.customerId,
      customerName: b.customerName,
      bookingId: b.id,
      bookingNumber: b.bookingNumber,
      issueDate: daysAgoIso(Math.max(1, 30 - i)),
      dueDate: daysFromNowIso(7 - (i % 12)),
      baseServicePaise: b.approvedAmountPaise,
      additionalChargesPaise: 0,
      discountPaise: 0,
      taxPaise: b.taxAmountPaise,
      totalPaise: b.totalWithTaxPaise,
      advanceAllocatedPaise: adv,
      paidPaise: paidExtra,
      outstandingPaise: outstanding,
      status: outstanding === 0 ? 'Paid' : adv + paidExtra > 0 ? 'PartiallyPaid' : 'Issued',
      branchId: b.branchId,
      notes: 'DEMONSTRATION — NOT A VALID TAX INVOICE',
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.invoices.bulkPut(invoices);

  const payments: PaymentRecord[] = [];
  bookings.slice(0, 28).forEach((b, i) => {
    payments.push({
      id: `pay_adv_${i + 1}`,
      receiptNumber: `LEO-RCP-A${String(i + 1).padStart(3, '0')}`,
      customerId: b.customerId,
      customerName: b.customerName,
      bookingId: b.id,
      bookingNumber: b.bookingNumber,
      invoiceId: invoices[i].id,
      invoiceNumber: invoices[i].invoiceNumber,
      type: 'Advance',
      amountPaise: b.advancePaidPaise,
      method: PICK(['UPI', 'Bank Transfer', 'Cash', 'Credit Card'], i),
      reference: `DEMO-TXN-A${1000 + i}`,
      date: daysAgoIso(Math.max(1, 32 - i)),
      receivedBy: 'Lakshmi Narayanan',
      branchId: b.branchId,
      createdAt: ts,
      updatedAt: ts,
    });
    if (invoices[i].paidPaise > 0) {
      payments.push({
        id: `pay_bal_${i + 1}`,
        receiptNumber: `LEO-RCP-B${String(i + 1).padStart(3, '0')}`,
        customerId: b.customerId,
        customerName: b.customerName,
        bookingId: b.id,
        bookingNumber: b.bookingNumber,
        invoiceId: invoices[i].id,
        invoiceNumber: invoices[i].invoiceNumber,
        type: 'Invoice Payment',
        amountPaise: invoices[i].paidPaise,
        method: PICK(['Bank Transfer', 'UPI', 'Cash', 'Cheque'], i + 1),
        reference: `DEMO-TXN-B${2000 + i}`,
        date: daysAgoIso(Math.max(0, 20 - i)),
        receivedBy: 'Lakshmi Narayanan',
        branchId: b.branchId,
        createdAt: ts,
        updatedAt: ts,
      });
    }
  });
  await db.payments.bulkPut(payments);

  // 28. Move Expenses (40) & Driver Advances (12)
  const expCats: MoveExpense['category'][] = ['Packing Materials', 'Packing Labour', 'Fuel', 'Toll', 'Loading Labour', 'Unloading Labour', 'Driver Allowance', 'Parking'];
  const expenses: MoveExpense[] = bookings.slice(0, 20).flatMap((b, i) => [
    {
      id: `exp_${i}_1`,
      expenseNumber: `LEO-EXP-${String(i * 2 + 1).padStart(4, '0')}`,
      bookingId: b.id,
      bookingNumber: b.bookingNumber,
      category: 'Fuel',
      amountPaise: rupeesToPaise(2400 + (i % 5) * 450),
      date: daysAgoIso(Math.max(0, 20 - i)),
      method: 'Cash',
      payee: 'Fuel Station (Demo)',
      status: 'Approved',
      branchId: b.branchId,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: `exp_${i}_2`,
      expenseNumber: `LEO-EXP-${String(i * 2 + 2).padStart(4, '0')}`,
      bookingId: b.id,
      bookingNumber: b.bookingNumber,
      category: PICK(expCats, i),
      amountPaise: rupeesToPaise(1800 + (i % 4) * 600),
      date: daysAgoIso(Math.max(0, 19 - i)),
      method: i % 2 === 0 ? 'UPI' : 'Cash',
      payee: i % 2 === 0 ? b.assignedCrewCode ?? 'Packing Team' : 'Highway Toll Plaza (Demo)',
      status: i % 5 === 0 ? 'Pending' : 'Approved',
      branchId: b.branchId,
      createdAt: ts,
      updatedAt: ts,
    },
  ]);
  await db.expenses.bulkPut(expenses);

  const driverAdvances: DriverAdvance[] = Array.from({ length: 12 }, (_, i) => {
    const b = bookings[i];
    const adv = rupeesToPaise(5000 + (i % 3) * 1500);
    const exp = rupeesToPaise(3800 + (i % 4) * 450);
    const settled = i < 6;
    return {
      id: `dadv_${i + 1}`,
      refNumber: `LEO-DADV-${String(i + 1).padStart(4, '0')}`,
      driverId: drivers[i].id,
      driverName: drivers[i].name,
      bookingNumber: b.bookingNumber,
      issuedDate: daysAgoIso(14 - i),
      advancePaise: adv,
      expensesPaise: exp,
      returnedPaise: settled ? Math.max(0, adv - exp) : 0,
      reimbursedPaise: 0,
      status: settled ? 'Settled' : 'Issued',
      branchId: b.branchId,
      createdAt: ts,
      updatedAt: ts,
    };
  });
  await db.driverAdvances.bulkPut(driverAdvances);

  // 29. Notifications (10)
  const notifications: AppNotification[] = [
    { id: 'ntf_1', title: 'Fixture Booking Confirmed', message: 'LEO-MOVE-0042 (Ravi Kumar, Erode → Chennai) confirmed with ₹5,000 advance.', category: 'Operations', priority: 'high', link: '/bookings', read: false, createdAt: ts, updatedAt: ts },
    { id: 'ntf_2', title: 'Low Packing Material Stock', message: 'Stretch Film Roll and Mattress Cover are below reorder threshold.', category: 'Materials', priority: 'high', link: '/materials', read: false, createdAt: ts, updatedAt: ts },
    { id: 'ntf_3', title: 'Discount Approvals Pending', message: '3 moving quotation discount requests awaiting manager review.', category: 'Sales', priority: 'medium', link: '/approvals', read: false, createdAt: ts, updatedAt: ts },
    { id: 'ntf_4', title: 'Damage Claim Under Review', message: 'LEO-CLM-0005 requires resolution review and adjustment note.', category: 'Claims', priority: 'high', link: '/claims', read: false, createdAt: ts, updatedAt: ts },
    { id: 'ntf_5', title: 'Vehicle Under Maintenance', message: 'LEO-VEH-014 is marked Under Maintenance and blocked from scheduling.', category: 'Resources', priority: 'medium', link: '/vehicles', read: false, createdAt: ts, updatedAt: ts },
    { id: 'ntf_6', title: 'Unsettled Driver Advances', message: '6 trip advances are pending final settlement reconciliation.', category: 'Finance', priority: 'medium', link: '/settlements', read: true, createdAt: ts, updatedAt: ts },
  ];
  await db.notifications.bulkPut(notifications);

  // 30. Activity Logs (6)
  const activityLogs: ActivityLog[] = [
    { id: 'act_1', timestamp: ts, user: 'Karthik Sundaram', role: 'Administrator', module: 'System', action: 'Seed Initialized', details: 'Loaded demonstration relocation dataset with 4 branches and LEO-MOVE-0042 fixture.', createdAt: ts, updatedAt: ts },
    { id: 'act_2', timestamp: daysAgoIso(1) + 'T11:30:00Z', user: 'Praveen Raj', role: 'Sales Executive', module: 'Bookings', action: 'Confirmed Booking', reference: 'LEO-MOVE-0042', details: 'Converted quotation LEO-QUO-0042 for Ravi Kumar (Erode → Chennai).', createdAt: ts, updatedAt: ts },
    { id: 'act_3', timestamp: daysAgoIso(1) + 'T14:00:00Z', user: 'Divya Bharathi', role: 'Operations Coordinator', module: 'Resources', action: 'Assigned Crew & Vehicle', reference: 'LEO-MOVE-0042', details: 'Allocated LEO-TEAM-003 and LEO-VEH-008.', createdAt: ts, updatedAt: ts },
    { id: 'act_4', timestamp: daysAgoIso(1) + 'T15:10:00Z', user: 'Lakshmi Narayanan', role: 'Accountant', module: 'Finance', action: 'Advance Received', reference: 'LEO-MOVE-0042', details: 'Recorded ₹5,000 booking advance via UPI (Demo).', createdAt: ts, updatedAt: ts },
  ];
  await db.activityLogs.bulkPut(activityLogs);
}

export async function resetAndReseed(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) {
      await t.clear();
    }
  });
  await ensureSeeded();
}
