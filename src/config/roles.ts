export type RoleId =
  | 'admin'
  | 'owner'
  | 'branch_manager'
  | 'sales_executive'
  | 'survey_executive'
  | 'ops_coordinator'
  | 'packing_supervisor'
  | 'driver'
  | 'warehouse_manager'
  | 'accountant';

export type Permission =
  | 'view_dashboard'
  | 'manage_crm'
  | 'manage_surveys'
  | 'manage_quotations'
  | 'approve_discounts'
  | 'manage_bookings'
  | 'manage_operations'
  | 'manage_resources'
  | 'manage_materials'
  | 'manage_storage'
  | 'manage_claims'
  | 'manage_finance'
  | 'view_reports'
  | 'manage_admin'
  | 'driver_view';

export interface RoleDefinition {
  id: RoleId;
  label: string;
  description: string;
  defaultUser: string;
  permissions: Permission[];
}

export const ROLES: RoleDefinition[] = [
  {
    id: 'admin',
    label: 'Administrator',
    description: 'Full demonstration access across configuration, branches, data backup and all modules.',
    defaultUser: 'Karthik Sundaram',
    permissions: [
      'view_dashboard', 'manage_crm', 'manage_surveys', 'manage_quotations', 'approve_discounts',
      'manage_bookings', 'manage_operations', 'manage_resources', 'manage_materials',
      'manage_storage', 'manage_claims', 'manage_finance', 'view_reports', 'manage_admin', 'driver_view',
    ],
  },
  {
    id: 'owner',
    label: 'Business Owner',
    description: 'Revenue monitoring, profitability, branch comparison and high-value approvals.',
    defaultUser: 'Senthil Nathan',
    permissions: [
      'view_dashboard', 'manage_crm', 'manage_surveys', 'manage_quotations', 'approve_discounts',
      'manage_bookings', 'manage_operations', 'manage_resources', 'manage_materials',
      'manage_storage', 'manage_claims', 'manage_finance', 'view_reports',
    ],
  },
  {
    id: 'branch_manager',
    label: 'Branch Manager',
    description: 'Daily branch operations, resource allocation, quotation approvals and supervision.',
    defaultUser: 'Meenakshi Krishnan',
    permissions: [
      'view_dashboard', 'manage_crm', 'manage_surveys', 'manage_quotations', 'approve_discounts',
      'manage_bookings', 'manage_operations', 'manage_resources', 'manage_materials',
      'manage_storage', 'manage_claims', 'view_reports',
    ],
  },
  {
    id: 'sales_executive',
    label: 'Sales Executive',
    description: 'Enquiries, follow-ups, survey scheduling, quotations and booking conversions.',
    defaultUser: 'Praveen Raj',
    permissions: ['view_dashboard', 'manage_crm', 'manage_surveys', 'manage_quotations', 'manage_bookings', 'view_reports'],
  },
  {
    id: 'survey_executive',
    label: 'Survey Executive',
    description: 'Pre-move surveys, accessibility records, household inventory and volume estimation.',
    defaultUser: 'Arunachalam M.',
    permissions: ['view_dashboard', 'manage_surveys', 'manage_crm'],
  },
  {
    id: 'ops_coordinator',
    label: 'Operations Coordinator',
    description: 'Move scheduling, vehicle allocation, crew assignment and progress monitoring.',
    defaultUser: 'Divya Bharathi',
    permissions: [
      'view_dashboard', 'manage_bookings', 'manage_operations', 'manage_resources',
      'manage_materials', 'manage_claims', 'view_reports',
    ],
  },
  {
    id: 'packing_supervisor',
    label: 'Packing Supervisor',
    description: 'Packing work orders, carton barcodes, condition records and loading verification.',
    defaultUser: 'Murugesan K.',
    permissions: ['view_dashboard', 'manage_operations', 'manage_materials', 'manage_resources'],
  },
  {
    id: 'driver',
    label: 'Driver (Demo View)',
    description: 'Assigned relocation jobs, vehicle details, trip updates and expenses.',
    defaultUser: 'Suresh Babu',
    permissions: ['view_dashboard', 'driver_view', 'manage_operations'],
  },
  {
    id: 'warehouse_manager',
    label: 'Warehouse Manager',
    description: 'Customer goods storage, units, check-in/out custody and packing material stock.',
    defaultUser: 'Ramesh Kannan',
    permissions: ['view_dashboard', 'manage_storage', 'manage_materials', 'view_reports'],
  },
  {
    id: 'accountant',
    label: 'Accountant',
    description: 'Advances, invoices, collections, refunds, expenses and move profitability.',
    defaultUser: 'Lakshmi Narayanan',
    permissions: ['view_dashboard', 'manage_finance', 'manage_bookings', 'view_reports'],
  },
];

export function hasPermission(roleId: RoleId, permission: Permission): boolean {
  const role = ROLES.find((r) => r.id === roleId);
  return role ? role.permissions.includes(permission) : false;
}
