import { NavLink, Link } from 'react-router-dom';
import clsx from 'clsx';
import { Shield, X } from 'lucide-react';
import { navItems } from './navItems.js';

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 px-5">
        <Link to="/dashboard" className="flex items-center gap-2.5" onClick={onNavigate}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 ring-1 ring-brand-500/30">
            <Shield className="h-5 w-5 text-brand-400" />
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            Cyber<span className="text-brand-400">Shield</span>
          </span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
          Menu
        </p>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => clsx('nav-link', isActive && 'nav-link-active')}
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-line p-4">
        <div className="rounded-lg bg-navy-700/60 p-3 text-xs text-slate-400">
          <p className="font-medium text-slate-300">Protection active</p>
          <p className="mt-0.5">All forms are being monitored in real time.</p>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-navy-800/60 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile slide-over */}
      <div
        className={clsx(
          'fixed inset-0 z-40 lg:hidden',
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        )}
      >
        <div
          className={clsx(
            'absolute inset-0 bg-navy-950/70 backdrop-blur-sm transition-opacity',
            mobileOpen ? 'opacity-100' : 'opacity-0'
          )}
          onClick={onClose}
        />
        <aside
          className={clsx(
            'absolute left-0 top-0 h-full w-64 border-r border-line bg-navy-800 transition-transform duration-200',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <button
            onClick={onClose}
            className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-navy-700 hover:text-white"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
          <SidebarContent onNavigate={onClose} />
        </aside>
      </div>
    </>
  );
}
