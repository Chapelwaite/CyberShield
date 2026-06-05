import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { statusColors, chartPalette } from '../../utils/statusColor.js';

const axisStyle = { fontSize: 11, fill: '#64748b' };
const gridColor = '#1f2a3d';

/** Dark, compact tooltip shared by all charts. */
function DarkTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-navy-900/95 px-3 py-2 text-xs shadow-glow">
      {label && <p className="mb-1 font-medium text-slate-300">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-slate-400">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color || entry.fill }} />
          <span className="capitalize">{entry.name}:</span>
          <span className="font-medium text-slate-200">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

const shortDate = (d) => (typeof d === 'string' ? d.slice(5) : d); // YYYY-MM-DD -> MM-DD

export function SubmissionsAreaChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="gAllowed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={statusColors.ALLOWED} stopOpacity={0.4} />
            <stop offset="95%" stopColor={statusColors.ALLOWED} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gBlocked" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={statusColors.BLOCKED} stopOpacity={0.4} />
            <stop offset="95%" stopColor={statusColors.BLOCKED} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gSusp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={statusColors.SUSPICIOUS} stopOpacity={0.4} />
            <stop offset="95%" stopColor={statusColors.SUSPICIOUS} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
        <XAxis dataKey="date" tickFormatter={shortDate} tick={axisStyle} axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} allowDecimals={false} width={32} />
        <Tooltip content={<DarkTooltip />} labelFormatter={shortDate} />
        <Area type="monotone" dataKey="allowed" stroke={statusColors.ALLOWED} fill="url(#gAllowed)" strokeWidth={2} />
        <Area type="monotone" dataKey="suspicious" stroke={statusColors.SUSPICIOUS} fill="url(#gSusp)" strokeWidth={2} />
        <Area type="monotone" dataKey="blocked" stroke={statusColors.BLOCKED} fill="url(#gBlocked)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function StatusDonutChart({ data }) {
  const pieData = [
    { name: 'Allowed', value: data?.allowed || 0, color: statusColors.ALLOWED },
    { name: 'Suspicious', value: data?.suspicious || 0, color: statusColors.SUSPICIOUS },
    { name: 'Blocked', value: data?.blocked || 0, color: statusColors.BLOCKED },
  ];
  const total = pieData.reduce((sum, d) => sum + d.value, 0);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={pieData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={62}
          outerRadius={92}
          paddingAngle={total ? 2 : 0}
          stroke="none"
        >
          {pieData.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<DarkTooltip />} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          formatter={(value) => <span className="text-xs text-slate-400">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ScoreDistributionChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
        <XAxis dataKey="range" tick={axisStyle} axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} allowDecimals={false} width={32} />
        <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} fill={chartPalette.brand} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default { SubmissionsAreaChart, StatusDonutChart, ScoreDistributionChart };
