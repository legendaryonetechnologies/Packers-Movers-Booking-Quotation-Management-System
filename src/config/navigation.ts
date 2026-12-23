import type { Permission } from './roles';

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  permission?: Permission;
  badgeKey?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Dashboard', path: '/', icon: 'LayoutDashboard', permission: 'view_dashboard' },
      { label: 'Command Centre', path: '/command-centre', icon: 'Kanban', permission: 'manage_operations' },
      { label: 'Move Calendar', path: '/calendar', icon: 'CalendarDays', permission: 'view_dashboard' },
      { label: 'Notifications', path: '/notifications', icon: 'Bell', badgeKey: 'unreadNotifications' },
    ],
  },
  {
    title: 'SALES & CUSTOMER CRM',
    items: [
      { label: 'Customer Enquiries', path: '/enquiries', icon: 'PhoneIncoming', permission: 'manage_crm' },
      { label: 'Sales Leads', path: '/leads', icon: 'UserPlus', permission: 'manage_crm' },
      { label: 'Customer Directory', path: '/customers', icon: 'Users', permission: 'manage_crm' },
      { label: 'Follow-ups', path: '/follow-ups', icon: 'CheckSquare', permission: 'manage_crm' },
      { label: 'Survey Appointments', path: '/survey-appointments', icon: 'CalendarClock', permission: 'manage_surveys' },
      { label: 'Sales Pipeline', path: '/sales-pipeline', icon: 'TrendingUp', permission: 'manage_crm' },
    ],
  },
  {
    title: 'SURVEYS & ESTIMATION',
    items: [
      { label: 'Pre-Move Surveys', path: '/surveys', icon: 'ClipboardList', permission: 'manage_surveys' },
      { label: 'Property Accessibility', path: '/property-access', icon: 'Building2', permission: 'manage_surveys' },
      { label: 'Room-wise Inventory', path: '/room-inventory', icon: 'Sofa', permission: 'manage_surveys' },
      { label: 'Item Master', path: '/item-master', icon: 'Package2', permission: 'manage_surveys' },
      { label: 'Volume Estimation', path: '/volume-estimation', icon: 'Box', permission: 'manage_surveys' },
      { label: 'Material Estimation', path: '/material-estimation', icon: 'Layers', permission: 'manage_surveys' },
      { label: 'Moving Cost Calculator', path: '/cost-calculator', icon: 'Calculator', permission: 'manage_quotations' },
    ],
  },
  {
    title: 'QUOTATIONS & BOOKINGS',
    items: [
      { label: 'Service Packages', path: '/service-packages', icon: 'Award', permission: 'manage_quotations' },
      { label: 'Rate Cards', path: '/rate-cards', icon: 'Tag', permission: 'manage_quotations' },
      { label: 'Moving Quotations', path: '/quotations', icon: 'FileText', permission: 'manage_quotations' },
      { label: 'Discount Approvals', path: '/approvals', icon: 'ShieldCheck', permission: 'approve_discounts' },
      { label: 'Relocation Bookings', path: '/bookings', icon: 'BookmarkCheck', permission: 'manage_bookings' },
      { label: 'Booking Advances', path: '/advances', icon: 'Wallet', permission: 'manage_finance' },
      { label: 'Cancellations', path: '/cancellations', icon: 'CalendarX', permission: 'manage_bookings' },
    ],
  },
  {
    title: 'MOVE OPERATIONS',
    items: [
      { label: 'Active Relocations', path: '/active-relocations', icon: 'Truck', permission: 'manage_operations' },
      { label: 'Packing Work Orders', path: '/packing', icon: 'PackageCheck', permission: 'manage_operations' },
      { label: 'Carton Registry', path: '/cartons', icon: 'ScanBarcode', permission: 'manage_operations' },
      { label: 'Condition Records', path: '/condition-records', icon: 'Camera', permission: 'manage_operations' },
      { label: 'Loading Checklists', path: '/loading', icon: 'ClipboardCheck', permission: 'manage_operations' },
      { label: 'Transportation', path: '/transportation', icon: 'Navigation', permission: 'manage_operations' },
      { label: 'Delivery Scheduling', path: '/deliveries', icon: 'MapPin', permission: 'manage_operations' },
      { label: 'Unloading & Unpacking', path: '/unloading', icon: 'PackageOpen', permission: 'manage_operations' },
      { label: 'Move Completion', path: '/completion', icon: 'CheckCircle2', permission: 'manage_operations' },
    ],
  },
  {
    title: 'TEAM & RESOURCES',
    items: [
      { label: 'Packing Crews', path: '/crews', icon: 'UsersRound', permission: 'manage_resources' },
      { label: 'Labour Scheduling', path: '/labour-scheduling', icon: 'Clock', permission: 'manage_resources' },
      { label: 'Vehicle Fleet', path: '/vehicles', icon: 'CarFront', permission: 'manage_resources' },
      { label: 'Drivers & Trips', path: '/drivers', icon: 'UserCheck', permission: 'manage_resources' },
      { label: 'Vehicle Maintenance', path: '/maintenance', icon: 'Wrench', permission: 'manage_resources' },
    ],
  },
  {
    title: 'PACKING MATERIALS',
    items: [
      { label: 'Material Stock', path: '/materials', icon: 'Boxes', permission: 'manage_materials' },
      { label: 'Material Issues', path: '/material-issues', icon: 'ArrowUpRight', permission: 'manage_materials' },
      { label: 'Suppliers & Purchases', path: '/suppliers', icon: 'Factory', permission: 'manage_materials' },
    ],
  },
  {
    title: 'STORAGE & WAREHOUSING',
    items: [
      { label: 'Storage Units', path: '/storage-units', icon: 'Warehouse', permission: 'manage_storage' },
      { label: 'Storage Requests', path: '/storage', icon: 'Archive', permission: 'manage_storage' },
      { label: 'Storage Billing', path: '/storage-billing', icon: 'Receipt', permission: 'manage_storage' },
    ],
  },
  {
    title: 'CUSTOMER SERVICE',
    items: [
      { label: 'Move Tracking', path: '/tracking', icon: 'Route', permission: 'view_dashboard' },
      { label: 'Damage & Claims', path: '/claims', icon: 'AlertTriangle', permission: 'manage_claims' },
      { label: 'Complaints', path: '/complaints', icon: 'MessageSquareWarning', permission: 'manage_claims' },
      { label: 'Customer Feedback', path: '/feedback', icon: 'Star', permission: 'manage_claims' },
    ],
  },
  {
    title: 'FINANCE',
    items: [
      { label: 'Customer Invoices', path: '/invoices', icon: 'FileSpreadsheet', permission: 'manage_finance' },
      { label: 'Payment Receipts', path: '/payments', icon: 'IndianRupee', permission: 'manage_finance' },
      { label: 'Receivables & Payables', path: '/receivables', icon: 'Scale', permission: 'manage_finance' },
      { label: 'Move Expenses', path: '/expenses', icon: 'CreditCard', permission: 'manage_finance' },
      { label: 'Driver Settlements', path: '/settlements', icon: 'BadgeIndianRupee', permission: 'manage_finance' },
      { label: 'Cash Counter', path: '/cash-counter', icon: 'Banknote', permission: 'manage_finance' },
      { label: 'Profitability', path: '/profitability', icon: 'PieChart', permission: 'manage_finance' },
    ],
  },
  {
    title: 'REPORTS',
    items: [
      { label: 'Report Centre', path: '/reports', icon: 'BarChart3', permission: 'view_reports' },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { label: 'Branches & Staff', path: '/branches', icon: 'GitBranch', permission: 'manage_admin' },
      { label: 'Roles & Permissions', path: '/roles', icon: 'Lock', permission: 'manage_admin' },
      { label: 'Settings', path: '/settings', icon: 'Settings', permission: 'manage_admin' },
      { label: 'Activity History', path: '/activity', icon: 'History', permission: 'manage_admin' },
      { label: 'Import / Export', path: '/import-export', icon: 'ArrowLeftRight', permission: 'manage_admin' },
      { label: 'Backup & Restore', path: '/backup', icon: 'DatabaseBackup', permission: 'manage_admin' },
    ],
  },
];
