import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ReceiptText,
  Shield,
  UserPlus,
  UsersRound,
  Wallet,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/getErrorMessage';
import Footer from './Footer';

/**
 * Modern Light SaaS authenticated sidebar layout.
 */
export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeGroupId = location.pathname.match(/^\/groups\/(\d+)/)?.[1];

  const handleLogout = async () => {
    try {
      await logout();
      setMobileOpen(false);
      toast.success('Logged out successfully');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const navItems = [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: LayoutDashboard,
      isActive: location.pathname === '/dashboard',
    },
    {
      label: 'Groups',
      to: '/groups',
      icon: UsersRound,
      isActive:
        location.pathname === '/groups' ||
        (location.pathname.startsWith('/groups/') &&
          !location.pathname.includes('/expenses') &&
          !location.pathname.includes('/settlements') &&
          location.pathname !== '/groups/new'),
    },
    {
      label: 'New Group',
      to: '/groups/new',
      icon: PlusCircle,
      isActive: location.pathname === '/groups/new',
    },
    {
      label: 'Members',
      to: '/members',
      icon: UserPlus,
      isActive: location.pathname === '/members',
    },
    ...(activeGroupId
      ? [
          {
            label: 'Add Expense',
            to: `/groups/${activeGroupId}/expenses/new`,
            icon: ReceiptText,
            isActive: location.pathname.includes('/expenses'),
          },
          {
            label: 'Settlements',
            to: `/groups/${activeGroupId}/settlements`,
            icon: ArrowLeftRight,
            isActive: location.pathname.includes('/settlements'),
          },
        ]
      : []),
    ...(user?.role === 'ADMIN'
      ? [
          {
            label: 'Admin Console',
            to: '/admin',
            icon: Shield,
            isActive: location.pathname === '/admin',
          },
        ]
      : []),
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <NavLink
        to="/dashboard"
        onClick={() => setMobileOpen(false)}
        className="flex items-center gap-3 px-2 transition-opacity hover:opacity-90"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]">
          <Wallet size={20} aria-hidden="true" />
        </span>
        <div>
          <span className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
            Settle<span className="text-[#059669]">Up</span>
          </span>
          <p className="text-[11px] font-medium text-[#475569]">
            Expense Tracker
          </p>
        </div>
      </NavLink>

      <p className="mt-8 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#475569]">
        Workspace
      </p>

      <nav className="mt-3 space-y-1.5" aria-label="Sidebar navigation">
        {navItems.map(({ label, to, icon: Icon, isActive }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-150 ${
              isActive
                ? 'bg-[#D1FAE5] text-[#059669] shadow-xs'
                : 'text-[#475569] hover:bg-[#F0F9FF] hover:text-[#0F172A]'
            }`}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Authenticated user card & logout */}
      <div className="mt-auto rounded-3xl border border-[#E0F2FE] bg-[#F0F9FF]/75 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF9C3] text-sm font-bold text-[#854D0E] ring-1 ring-[#FACC15]/40">
            {user?.name?.slice(0, 1).toUpperCase() || 'U'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#0F172A]">
              {user?.name}
            </p>
            <p className="truncate text-xs text-[#475569]">{user?.role}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#BAE6FD] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#0F172A] transition duration-150 hover:border-[#DC2626]/40 hover:text-[#DC2626] active:scale-[0.98]"
        >
          <LogOut size={14} aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden text-[#0F172A]">
      {/* Fixed desktop floating sidebar */}
      <aside className="fixed inset-y-4 left-4 z-30 hidden w-60 rounded-3xl border border-white/80 bg-[#FFFFFF]/95 px-4 py-6 shadow-[0_14px_38px_-14px_rgba(14,116,144,0.14)] backdrop-blur-sm lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="animate-overlay-in fixed inset-0 z-40 bg-sky-950/35 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <aside
          className="animate-drawer-in fixed inset-y-0 left-0 z-50 w-72 rounded-r-3xl border-r border-white/80 bg-[#FFFFFF] px-4 py-6 shadow-2xl lg:hidden"
          aria-label="Mobile navigation drawer"
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="absolute right-4 top-5 rounded-full p-1.5 text-[#475569] transition hover:bg-[#F0F9FF] hover:text-[#0F172A]"
          >
            <X size={18} />
          </button>
          {sidebarContent}
        </aside>
      )}

      {/* Main content */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-68">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/70 bg-[#FFFFFF]/85 px-4 py-3 backdrop-blur-md lg:hidden">
          <NavLink to="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]">
              <Wallet size={17} aria-hidden="true" />
            </span>
            <span className="font-display text-base font-bold text-[#0F172A]">
              Settle<span className="text-[#059669]">Up</span>
            </span>
          </NavLink>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-full border border-[#BAE6FD] bg-[#FFFFFF] p-2 text-[#0F172A] transition hover:border-[#059669] active:scale-[0.98]"
          >
            <Menu size={19} />
          </button>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}
