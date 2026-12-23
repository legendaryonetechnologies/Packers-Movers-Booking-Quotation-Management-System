import { create } from 'zustand';
import { ROLES, type RoleId } from '@/config/roles';

type ThemeMode = 'light' | 'dark' | 'system';

interface AppState {
  roleId: RoleId;
  userName: string;
  selectedBranchId: string; // 'all' or branchId
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  searchOpen: boolean;
  theme: ThemeMode;
  setRole: (roleId: RoleId) => void;
  setSelectedBranchId: (branchId: string) => void;
  toggleSidebarCollapsed: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
}

const storedTheme = (typeof window !== 'undefined' ? localStorage.getItem('leo_theme') : null) as ThemeMode | null;
const storedCollapsed = typeof window !== 'undefined' ? localStorage.getItem('leo_sidebar_collapsed') === 'true' : false;
const storedRole = (typeof window !== 'undefined' ? localStorage.getItem('leo_role') : null) as RoleId | null;

function applyThemeClass(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  root.classList.toggle('dark', isDark);
}

if (typeof window !== 'undefined') {
  applyThemeClass(storedTheme || 'light');
}

const initialRole = ROLES.find((r) => r.id === storedRole) || ROLES[0];

export const useAppStore = create<AppState>((set) => ({
  roleId: initialRole.id,
  userName: initialRole.defaultUser,
  selectedBranchId: 'all',
  sidebarCollapsed: storedCollapsed,
  mobileSidebarOpen: false,
  searchOpen: false,
  theme: storedTheme || 'light',

  setRole: (roleId) => {
    const role = ROLES.find((r) => r.id === roleId) || ROLES[0];
    localStorage.setItem('leo_role', role.id);
    set({ roleId: role.id, userName: role.defaultUser });
  },
  setSelectedBranchId: (selectedBranchId) => set({ selectedBranchId }),
  toggleSidebarCollapsed: () =>
    set((s) => {
      const next = !s.sidebarCollapsed;
      localStorage.setItem('leo_sidebar_collapsed', String(next));
      return { sidebarCollapsed: next };
    }),
  setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setTheme: (theme) => {
    localStorage.setItem('leo_theme', theme);
    applyThemeClass(theme);
    set({ theme });
  },
}));
