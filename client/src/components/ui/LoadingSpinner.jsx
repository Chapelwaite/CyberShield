import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ className, size = 'md', label }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-8 w-8' };
  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3 py-10 text-slate-400', className)}>
      <Loader2 className={clsx('animate-spin text-brand-400', sizes[size])} />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}
