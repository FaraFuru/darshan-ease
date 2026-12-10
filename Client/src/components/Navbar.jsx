import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck2,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Sparkles,
  UserCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    let mounted = true;
    api
      .get('/admin/notifications')
      .then(({ data }) => {
        if (mounted) {
          const unread = (data.notifications || []).filter((n) => !n.isRead).length;
          setUnreadCount(unread);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-amber-100 text-[#7C1D24]'
        : 'text-stone-700 hover:bg-amber-50 hover:text-[#7C1D24]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/80 bg-[#FFFBF5]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C1D24] to-[#C2410C] text-amber-100 shadow-sm">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="block font-display text-xl font-extrabold leading-none text-[#7C1D24]">
              DarshanEase
            </span>
            <span className="text-[11px] font-semibold tracking-wide text-amber-800">
              Sacred Queue & Slot Platform
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/temples" className={navClass}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Temples
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={navClass}>
              <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
              My Bookings
            </NavLink>
          )}
          {user?.role === 'organizer' && (
            <NavLink to="/organizer" className={navClass}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Organizer Studio
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navClass}>
              <Shield className="h-4 w-4" aria-hidden="true" />
              Admin Console
            </NavLink>
          )}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="relative inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-stone-800 transition hover:border-amber-300 hover:bg-amber-50"
                aria-label={`Profile and notifications (${unreadCount} unread)`}
              >
                <Bell className="h-4 w-4 text-amber-700" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C2410C] px-1 text-[11px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
                <UserCircle2 className="ml-1 h-4 w-4 text-stone-600" aria-hidden="true" />
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-[#7C1D24] to-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              Sign In / Demo Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-800 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-amber-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <NavLink to="/" end className={navClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/temples" className={navClass} onClick={() => setMobileOpen(false)}>
              Temples Directory
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/my-bookings" className={navClass} onClick={() => setMobileOpen(false)}>
                  My Bookings & QR Pass
                </NavLink>
                <NavLink to="/profile" className={navClass} onClick={() => setMobileOpen(false)}>
                  Profile & Alerts ({unreadCount})
                </NavLink>
              </>
            )}
            {user?.role === 'organizer' && (
              <NavLink to="/organizer" className={navClass} onClick={() => setMobileOpen(false)}>
                Organizer Studio
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navClass} onClick={() => setMobileOpen(false)}>
                Admin Console
              </NavLink>
            )}
            <div className="mt-2 border-t border-stone-200 pt-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out ({user.name})
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full min-h-[44px] items-center justify-center rounded-xl bg-[#7C1D24] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Sign In / Demo Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
