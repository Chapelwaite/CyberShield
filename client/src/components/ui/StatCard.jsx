import clsx from 'clsx';

const accents = {
  brand: 'text-brand-400 bg-brand-500/10',
  green: 'text-emerald-400 bg-emerald-500/10',
  red: 'text-red-400 bg-red-500/10',
  amber: 'text-amber-400 bg-amber-500/10',
  blue: 'text-blue-400 bg-blue-500/10',
  slate: 'text-slate-300 bg-slate-500/10',
};

export default function StatCard({ label, value, icon: Icon, accent = 'brand', change, hint }) {
  return (
    <div className="card card-hover p-5">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold text-slate-50">{value}</p>
        </div>
        {Icon && (
          <div className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', accents[accent])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(change || hint) && (
        <p className="mt-3 text-xs text-slate-500">
          {change && <span className="font-medium text-slate-400">{change}</span>}
          {change && hint ? ' · ' : ''}
          {hint}
        </p>
      )}
    </div>
  );
}
