import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, LogOut, Search } from 'lucide-react';
import { navItems } from './navItems.js';
import { useAuth } from '../../hooks/useAuth.js';

function pageTitle(pathname) {
  if (pathname.startsWith('/forms/')) return 'Protected Forms';
  const match = navItems.find((i) => i.to === pathname);
  return match?.label || 'Dashboard';
}

function initials(name = '') {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function Topbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-line bg-navy-900/80 px-4 backdrop-blur-md sm:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-slate-400 hover:bg-navy-700 hover:text-white lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <h1 className="text-base font-semibold text-slate-100">{pageTitle(location.pathname)}</h1>

      {/* Optional search (desktop) */}
      <div className="ml-auto hidden md:block">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Quick search…"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                navigate(`/logs?search=${encodeURIComponent(e.currentTarget.value.trim())}`);
              }
            }}
            className="w-56 rounded-lg border border-line bg-navy-800/70 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-500 outline-none transition focus:border-brand-500/50 focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-3 md:ml-4">
        <div className="hidden items-center gap-2.5 sm:flex">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/15 text-xs font-semibold text-brand-300 ring-1 ring-brand-500/25">
            {initials(user?.fullName) || 'U'}
          </span>
          <span className="text-sm font-medium text-slate-200">{user?.fullName}</span>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-navy-700 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
