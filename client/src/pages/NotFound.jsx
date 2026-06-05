import { ShieldAlert } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function NotFound() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/20">
        <ShieldAlert className="h-8 w-8 text-brand-400" />
      </div>
      <p className="text-5xl font-extrabold text-white">404</p>
      <h1 className="mt-3 text-xl font-semibold text-slate-200">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-7 flex gap-3">
        <Button to={isAuthenticated ? '/dashboard' : '/'}>
          {isAuthenticated ? 'Back to dashboard' : 'Back home'}
        </Button>
        {!isAuthenticated && (
          <Button to="/login" variant="outline">
            Login
          </Button>
        )}
      </div>
    </div>
  );
}
