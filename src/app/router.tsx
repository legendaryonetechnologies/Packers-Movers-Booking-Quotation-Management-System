import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { CommandCentrePage } from '@/features/relocation-command-centre/CommandCentrePage';
import { MoveCalendarPage } from '@/features/scheduling/MoveCalendarPage';
import { EnquiriesPage } from '@/features/enquiries/EnquiriesPage';
import { CustomersPage } from '@/features/customers/CustomersPage';
import { FollowUpsPage } from '@/features/follow-ups/FollowUpsPage';
import { SurveyAppointmentsPage } from '@/features/survey-appointments/SurveyAppointmentsPage';
import { SurveysPage } from '@/features/surveys/SurveysPage';
import { ItemMasterPage } from '@/features/item-master/ItemMasterPage';
import { CostCalculatorPage } from '@/features/moving-calculator/CostCalculatorPage';
import { QuotationsPage } from '@/features/quotations/QuotationsPage';
import { ServicePackagesPage, RateCardsPage, ApprovalsPage } from '@/features/quotations/RateAndPackagesPages';
import { BookingsPage } from '@/features/bookings/BookingsPage';
import { PackingWorkOrdersPage, CartonsPage, TrackingPage } from '@/features/packing/OperationsPages';
import { CrewsPage, VehiclesPage, DriversPage } from '@/features/crews/ResourcesPages';
import { MaterialsPage, MaterialIssuesPage, SuppliersPage } from '@/features/material-stock/MaterialsPages';
import { StorageUnitsPage, StorageRequestsPage } from '@/features/storage/StoragePages';
import { ClaimsPage, ComplaintsPage, FeedbackPage } from '@/features/claims/CustomerServicePages';
import {
  InvoicesPage,
  PaymentsPage,
  ExpensesPage,
  SettlementsPage,
  CashCounterPage,
  ProfitabilityPage,
} from '@/features/invoices/FinancePages';
import { ReportsPage } from '@/features/reports/ReportsPage';
import {
  NotificationsPage,
  BranchesPage,
  RolesPage,
  SettingsPage,
  ActivityHistoryPage,
  BackupRestorePage,
} from '@/features/settings/AdminPages';

export function AppRoutes() {
  return (
    <Routes>
      {/* Overview */}
      <Route path="/" element={<DashboardPage />} />
      <Route path="/command-centre" element={<CommandCentrePage />} />
      <Route path="/calendar" element={<MoveCalendarPage />} />
      <Route path="/notifications" element={<NotificationsPage />} />

      {/* Sales & CRM */}
      <Route path="/enquiries" element={<EnquiriesPage />} />
      <Route path="/leads" element={<EnquiriesPage title="Sales Leads" />} />
      <Route path="/customers" element={<CustomersPage />} />
      <Route path="/follow-ups" element={<FollowUpsPage />} />
      <Route path="/survey-appointments" element={<SurveyAppointmentsPage />} />
      <Route path="/sales-pipeline" element={<CommandCentrePage />} />

      {/* Surveys & Estimation */}
      <Route path="/surveys" element={<SurveysPage defaultTab="list" />} />
      <Route path="/property-access" element={<SurveysPage defaultTab="list" />} />
      <Route path="/room-inventory" element={<SurveysPage defaultTab="inventory" />} />
      <Route path="/item-master" element={<ItemMasterPage />} />
      <Route path="/volume-estimation" element={<SurveysPage defaultTab="volume" />} />
      <Route path="/material-estimation" element={<SurveysPage defaultTab="materials" />} />
      <Route path="/cost-calculator" element={<CostCalculatorPage />} />

      {/* Quotations & Bookings */}
      <Route path="/service-packages" element={<ServicePackagesPage />} />
      <Route path="/rate-cards" element={<RateCardsPage />} />
      <Route path="/quotations" element={<QuotationsPage />} />
      <Route path="/approvals" element={<ApprovalsPage />} />
      <Route path="/bookings" element={<BookingsPage />} />
      <Route path="/advances" element={<PaymentsPage title="Booking Advances" />} />
      <Route path="/cancellations" element={<BookingsPage title="Cancellations & Rescheduling" />} />

      {/* Move Operations */}
      <Route path="/active-relocations" element={<BookingsPage title="Active Relocations" />} />
      <Route path="/packing" element={<PackingWorkOrdersPage />} />
      <Route path="/cartons" element={<CartonsPage />} />
      <Route path="/condition-records" element={<ClaimsPage />} />
      <Route path="/loading" element={<PackingWorkOrdersPage title="Loading Checklists" />} />
      <Route path="/transportation" element={<TrackingPage />} />
      <Route path="/deliveries" element={<BookingsPage title="Delivery Scheduling" />} />
      <Route path="/unloading" element={<PackingWorkOrdersPage title="Unloading & Unpacking" />} />
      <Route path="/completion" element={<BookingsPage title="Move Completion & Handover" />} />

      {/* Team & Resources */}
      <Route path="/crews" element={<CrewsPage />} />
      <Route path="/labour-scheduling" element={<MoveCalendarPage />} />
      <Route path="/vehicles" element={<VehiclesPage />} />
      <Route path="/drivers" element={<DriversPage />} />
      <Route path="/maintenance" element={<VehiclesPage title="Vehicle Maintenance" />} />

      {/* Packing Materials */}
      <Route path="/materials" element={<MaterialsPage />} />
      <Route path="/material-issues" element={<MaterialIssuesPage />} />
      <Route path="/suppliers" element={<SuppliersPage />} />

      {/* Storage & Warehousing */}
      <Route path="/storage-units" element={<StorageUnitsPage />} />
      <Route path="/storage" element={<StorageRequestsPage />} />
      <Route path="/storage-billing" element={<StorageRequestsPage title="Storage Billing" />} />

      {/* Customer Service */}
      <Route path="/tracking" element={<TrackingPage />} />
      <Route path="/claims" element={<ClaimsPage />} />
      <Route path="/complaints" element={<ComplaintsPage />} />
      <Route path="/feedback" element={<FeedbackPage />} />

      {/* Finance */}
      <Route path="/invoices" element={<InvoicesPage />} />
      <Route path="/payments" element={<PaymentsPage />} />
      <Route path="/receivables" element={<InvoicesPage title="Receivables & Payables" />} />
      <Route path="/expenses" element={<ExpensesPage />} />
      <Route path="/settlements" element={<SettlementsPage />} />
      <Route path="/cash-counter" element={<CashCounterPage />} />
      <Route path="/profitability" element={<ProfitabilityPage />} />

      {/* Reports */}
      <Route path="/reports" element={<ReportsPage />} />

      {/* Administration */}
      <Route path="/branches" element={<BranchesPage />} />
      <Route path="/roles" element={<RolesPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/activity" element={<ActivityHistoryPage />} />
      <Route path="/import-export" element={<ReportsPage />} />
      <Route path="/backup" element={<BackupRestorePage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
