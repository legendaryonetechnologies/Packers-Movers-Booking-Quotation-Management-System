import { type ReactNode, useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  X,
  Building2,
  ShieldAlert,
} from 'lucide-react';
import { db } from '@/database/db';
import { NAV_SECTIONS } from '@/config/navigation';
import { ROLES, hasPermission, type RoleId } from '@/config/roles';
import { BRAND } from '@/config/brand';
import { useAppStore } from '@/stores/appStore';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { DeveloperCredit } from '@/components/branding/DeveloperCredit';
import { SidebarIcon } from '@/components/navigation/SidebarIcon';
import { CommandPalette } from '@/components/navigation/CommandPalette';
import { cn } from '@/utils/format';

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    roleId,
    userName,
    selectedBranchId,
    sidebarCollapsed,
    mobileSidebarOpen,
    theme,
    setRole,
    setSelectedBranchId,
    toggleSidebarCollapsed,
    setMobileSidebarOpen,
    setSearchOpen,
    setTheme,
  } = useAppStore();

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const unreadCount = useLiveQuery(() => db.notifications.filter((n) => !n.read).count(), []) ?? 0;

  const currentPageLabel = useMemo(() => {
    for (const sec of NAV_SECTIONS) {
      for (const item of sec.items) {
        if (item.path === location.pathname) return { section: sec.title, label: item.label };
      }
    }
    return { section: 'OVERVIEW', label: 'Dashboard' };
  }, [location.pathname]);

  const currentRole = ROLES.find((r) => r.id === roleId) ?? ROLES[0];

  const renderNavContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      {/* Sidebar Header */}
      <div className={cn('h-16 flex items-center border-b border-white/10 shrink-0', sidebarCollapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-4')}>
        <BrandLogo size="sm" lightText showText={!sidebarCollapsed || isMobile} />
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="p-1.5 rounded-md hover:bg-white/10 text-sidebar-foreground"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            className={cn(
              'p-1.5 rounded-md hover:bg-white/10 text-sidebar-foreground/80 transition-colors',
              sidebarCollapsed && 'hidden'
            )}
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {sidebarCollapsed && !isMobile && (
        <button
          type="button"
          onClick={toggleSidebarCollapsed}
          className="mx-auto mt-2 p-1.5 rounded-md hover:bg-white/10 text-sidebar-foreground/80"
          aria-label="Expand sidebar"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4" aria-label="Main navigation">
        {NAV_SECTIONS.map((sec) => {
          const allowedItems = sec.items.filter(
            (item) => !item.permission || hasPermission(roleId, item.permission)
          );
          if (allowedItems.length === 0) return null;
          return (
            <div key={sec.title}>
              {(!sidebarCollapsed || isMobile) && (
                <p className="px-2.5 mb-1.5 text-[10px] font-semibold tracking-wider text-sidebar-foreground/50 uppercase">
                  {sec.title}
                </p>
              )}
              <ul className="space-y-0.5">
                {allowedItems.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      onClick={() => isMobile && setMobileSidebarOpen(false)}
                      title={sidebarCollapsed && !isMobile ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors',
                          isActive
                            ? 'bg-sidebar-active text-white shadow-sm border-l-2 border-[#F3A286]'
                            : 'text-sidebar-foreground/80 hover:bg-white/8 hover:text-white',
                          sidebarCollapsed && !isMobile && 'justify-center px-2'
                        )
                      }
                    >
                      <SidebarIcon name={item.icon} className="shrink-0" />
                      {(!sidebarCollapsed || isMobile) && (
                        <span className="truncate flex-1">{item.label}</span>
                      )}
                      {(!sidebarCollapsed || isMobile) && item.badgeKey === 'unreadNotifications' && unreadCount > 0 && (
                        <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">
                          {unreadCount}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Sidebar Footer Attribution */}
      {(!sidebarCollapsed || isMobile) && (
        <div className="px-4 py-3 border-t border-white/10 shrink-0 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] text-[#F3A286] font-medium">
            <ShieldAlert className="h-3 w-3 shrink-0" />
            <span className="truncate">{BRAND.demoBadge}</span>
          </div>
          <DeveloperCredit light />
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 transition-[width] duration-200 border-r border-black/10 no-print',
          sidebarCollapsed ? 'w-[72px]' : 'w-[264px]'
        )}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-2xl">
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-[margin] duration-200',
          sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-[264px]'
        )}
      >
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-card/95 backdrop-blur border-b border-border px-3 sm:px-5 flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md hover:bg-surface text-foreground"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5 text-xs min-w-0">
              <span className="text-muted-foreground font-medium truncate">{currentPageLabel.section}</span>
              <span className="text-muted-foreground/50">/</span>
              <span className="font-semibold text-foreground truncate">{currentPageLabel.label}</span>
            </div>
            <div className="sm:hidden">
              <BrandLogo size="sm" showText />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden md:inline-flex items-center gap-2 rounded-md border border-border bg-surface/60 hover:bg-surface px-2.5 py-1.5 text-xs text-muted-foreground transition-colors"
              aria-label="Open global search"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search…</span>
              <kbd className="rounded bg-card border border-border px-1.5 py-0.5 text-[10px] font-sans">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="md:hidden p-2 rounded-md hover:bg-surface text-foreground"
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Branch Filter */}
            <div className="hidden xl:flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1">
              <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                aria-label="Select branch"
                className="bg-transparent text-xs font-medium text-foreground focus:outline-none max-w-[140px]"
              >
                <option value="all">All Branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.city} Branch
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Create */}
            <button
              type="button"
              onClick={() => navigate('/quotations')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-primary hover:bg-primary-hover text-white px-2.5 py-1.5 text-xs font-semibold transition-colors shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden md:inline">New Quote</span>
            </button>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="relative p-2 rounded-md hover:bg-surface text-foreground transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary ring-2 ring-card" />
              )}
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-md hover:bg-surface text-foreground transition-colors"
              aria-label="Toggle light or dark theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Simulated Role Switcher */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-border">
              <div className="h-7 w-7 rounded-full bg-secondary text-white flex items-center justify-center text-xs font-heading font-bold shrink-0">
                {userName.slice(0, 1)}
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[11px] font-semibold text-foreground truncate max-w-[110px]">{userName}</span>
                <select
                  value={roleId}
                  onChange={(e) => setRole(e.target.value as RoleId)}
                  aria-label="Switch demonstration role"
                  className="bg-transparent text-[10px] text-primary font-medium focus:outline-none cursor-pointer"
                >
                  {ROLES.map((r) => (
                    <option key={r.id} value={r.id} className="text-foreground bg-card">
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </header>

        {/* Main Scroll Area */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto min-w-0">
          {children}
        </main>

        {/* Subtle Footer */}
        <footer className="border-t border-border bg-card/50 px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-muted-foreground no-print">
          <span>
            {BRAND.shortName} — {BRAND.tagline} · Demonstration records only ({currentRole.label} view)
          </span>
          <DeveloperCredit />
        </footer>
      </div>

      <CommandPalette />
    </div>
  );
}
