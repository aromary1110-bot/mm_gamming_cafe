import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarClock,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  Settings,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/StoreContext';
import { BrandLogo } from '../components/common/BrandLogo';
import { ASSET_PATHS } from '../data/seedData';

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

interface NavGroup {
  label: string;
  items: Array<{
    path: string;
    label: string;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    badgeKey?: 'confirmedBookings';
  }>;
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Daily Operations',
    items: [
      { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/admin/bookings', label: 'Bookings', icon: ClipboardList, badgeKey: 'confirmedBookings' },
      { path: '/admin/slots', label: 'Time Slots', icon: CalendarClock },
      { path: '/admin/customers', label: 'Customers', icon: Users },
    ],
  },
  {
    label: 'Catalogue & Setup',
    items: [
      { path: '/admin/games', label: 'Games & Posters', icon: Gamepad2 },
      { path: '/admin/reports', label: 'Daily Reports', icon: BarChart3 },
      { path: '/admin/printing', label: 'Printing & Receipts', icon: Printer },
      { path: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  title,
  subtitle,
  headerAction,
  children,
}) => {
  const { store, pathname, navigate, logoutAdmin } = useAppContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const confirmedBookingsCount = useMemo(
    () => store.bookings.filter((b) => b.status === 'Confirmed').length,
    [store.bookings]
  );

  const handleNav = (path: string) => {
    setSidebarOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex bg-[#0b0614] text-white">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Vice City 2D Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-pink-500/20 bg-[#110820] transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-bottom opacity-20"
          style={{ backgroundImage: `url(${ASSET_PATHS.adminSidebarArt})` }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#110820]/96 via-[#140927]/90 to-[#110820]/94"
          aria-hidden="true"
        />

        {/* Brand Header */}
        <div className="relative z-10 flex h-16 items-center justify-between border-b border-white/10 px-4">
          <button type="button" onClick={() => handleNav('/admin')} className="text-left min-w-0">
            <BrandLogo compact subtitle="Admin Portal" businessName={store.settings.businessName} />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="btn-vice-ghost lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav
          aria-label="Admin navigation"
          className="relative z-10 flex-1 space-y-5 px-3 py-4 overflow-y-auto"
        >
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-[#9d8cb5]">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.path;
                const count =
                  item.badgeKey === 'confirmedBookings' ? confirmedBookingsCount : undefined;

                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNav(item.path)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm font-semibold ${
                      active ? 'sidebar-vice-item-active' : 'sidebar-vice-item'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? 'text-pink-400' : 'text-[#a996be]'}`}
                        aria-hidden={true}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof count === 'number' && count > 0 && (
                      <span className="font-mono-tabular text-xs font-semibold text-pink-300 shrink-0">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Utility Actions */}
        <div className="relative z-10 border-t border-white/10 p-3 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="btn-vice-secondary flex w-full items-center justify-center gap-2 rounded-md px-3 py-2.5 text-xs font-semibold whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5 text-pink-300 shrink-0" aria-hidden="true" />
            <span>View Customer Website</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-vice-danger flex w-full items-center justify-center gap-2 rounded-md px-3 py-2.5 text-xs font-semibold whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d0618]/95 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="btn-vice-secondary lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-md shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#9d8cb5]">
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="hover:text-white transition-colors"
                >
                  Admin Portal
                </button>
                {pathname !== '/admin' && (
                  <>
                    <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="text-pink-300 truncate">{title}</span>
                  </>
                )}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wide text-white leading-tight truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-[#cbbcd9] truncate mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerAction}
            <div className="hidden md:flex items-center gap-2 border-l border-white/10 pl-3 text-xs text-[#d9cce8]">
              <UserCircle2 className="h-4 w-4 text-pink-400 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-white whitespace-nowrap">Admin</span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7 min-w-0">
          <div className="mx-auto max-w-[1380px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
