import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Shield,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { appConfig } from '../../config/appConfig';
import { getErrorMessage } from '../../utils/getErrorMessage';
import Button from '../common/Button';

export default function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#D1FAE5] text-[#059669]'
        : 'text-[#475569] hover:bg-[#F0F9FF] hover:text-[#0F172A]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-[#FFFFFF]/80 backdrop-blur-md">
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6"
        aria-label="Primary navigation"
      >
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="font-display flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#0F172A]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#059669] text-white shadow-sm shadow-[#059669]/25">
            <WalletCards size={18} aria-hidden="true" />
          </span>
          <span>
            Settle<span className="text-[#059669]">Up</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {!isLoading &&
            (isAuthenticated ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  <LayoutDashboard size={16} aria-hidden="true" />
                  Dashboard
                </NavLink>

                <NavLink to="/groups" end className={navLinkClass}>
                  <UsersRound size={16} aria-hidden="true" />
                  Groups
                </NavLink>

                <NavLink to="/groups/new" className={navLinkClass}>
                  <PlusCircle size={16} aria-hidden="true" />
                  New Group
                </NavLink>

                {user?.role === 'ADMIN' && (
                  <NavLink to="/admin" className={navLinkClass}>
                    <Shield size={16} aria-hidden="true" />
                    Admin
                  </NavLink>
                )}

                <div className="ml-2 flex items-center gap-3 border-l border-slate-200 pl-4">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">
                      {user?.name}
                    </p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    aria-label="Logout"
                  >
                    <LogOut size={16} aria-hidden="true" />
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <>
                <NavLink to="/" className={navLinkClass}>
                  Home
                </NavLink>
                <NavLink to="/login" className={navLinkClass}>
                  Login
                </NavLink>
                <Link
                  to="/register"
                  className="rounded-full bg-[#059669] px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-[#059669]/25 transition hover:bg-[#047857]"
                >
                  Sign up
                </Link>
              </>
            ))}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="rounded-full border border-[#BAE6FD] bg-[#FFFFFF] p-2 text-[#475569] hover:bg-[#F0F9FF] md:hidden"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile navigation drawer */}
      {mobileOpen && !isLoading && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          {isAuthenticated ? (
            <div className="space-y-2">
              <div className="mb-3 rounded-xl bg-slate-50 p-3">
                <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <NavLink
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </NavLink>
              <NavLink
                to="/groups"
                end
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <UsersRound size={16} />
                Groups
              </NavLink>
              <NavLink
                to="/groups/new"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <PlusCircle size={16} />
                New Group
              </NavLink>
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  <Shield size={16} />
                  Admin
                </NavLink>
              )}
              <div className="pt-2">
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="w-full"
                >
                  <LogOut size={16} />
                  Logout ({appConfig.appName})
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <NavLink
                to="/"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                Home
              </NavLink>
              <NavLink
                to="/login"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                Login
              </NavLink>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
