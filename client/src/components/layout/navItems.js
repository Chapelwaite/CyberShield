import {
  LayoutDashboard,
  ShieldCheck,
  ScrollText,
  Ban,
  CircleCheck,
  Send,
  Settings,
} from 'lucide-react';

export const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/forms', label: 'Protected Forms', icon: ShieldCheck },
  { to: '/logs', label: 'Logs', icon: ScrollText },
  { to: '/blocklist', label: 'Blocklist', icon: Ban },
  { to: '/allowlist', label: 'Allowlist', icon: CircleCheck },
  { to: '/test-request', label: 'Test Request', icon: Send },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default navItems;
