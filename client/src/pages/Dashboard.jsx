import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Inbox,
  ShieldX,
  ShieldCheck,
  Gauge,
  AppWindow,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import StatCard from '../components/ui/StatCard.jsx';
import ChartCard from '../components/ui/ChartCard.jsx';
import Badge from '../components/ui/Badge.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import DataTable from '../components/tables/DataTable.jsx';
import {
  SubmissionsAreaChart,
  StatusDonutChart,
  ScoreDistributionChart,
} from '../components/dashboard/Charts.jsx';
import { dashboardApi } from '../api/dashboardApi.js';
import { logsApi } from '../api/logsApi.js';
import { useToast } from '../components/ui/Toast.jsx';
import { getApiError } from '../api/axios.js';
import { formatDate } from '../utils/formatDate.js';
import { statusVariant, scoreColor } from '../utils/statusColor.js';

export default function Dashboard() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    let mounted = true;
    Promise.all([dashboardApi.stats(), dashboardApi.charts(), logsApi.list({ limit: 8 })])
      .then(([s, c, logs]) => {
        if (!mounted) return;
        setStats(s);
        setCharts(c);
        setRecent(logs.data);
      })
      .catch((err) => toast.error(getApiError(err, 'Failed to load dashboard')))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [toast]);

  if (loading) return <LoadingSpinner size="lg" label="Loading dashboard…" />;

  const cards = [
    { label: 'Total submissions', value: stats.totalSubmissions, icon: Inbox, accent: 'brand' },
    { label: 'Blocked', value: stats.blockedSubmissions, icon: ShieldX, accent: 'red' },
    { label: 'Allowed', value: stats.allowedSubmissions, icon: ShieldCheck, accent: 'green' },
    { label: 'Avg spam score', value: stats.averageSpamScore, icon: Gauge, accent: 'amber' },
    { label: 'Active forms', value: stats.activeForms, icon: AppWindow, accent: 'blue' },
    {
      label: 'Top blocked IP',
      value: stats.topBlockedIp || '—',
      icon: MapPin,
      accent: 'slate',
    },
  ];

  const columns = [
    { key: 'createdAt', header: 'Date', render: (r) => <span className="whitespace-nowrap text-slate-400">{formatDate(r.createdAt)}</span> },
    { key: 'form', header: 'Form', render: (r) => r.form?.name || '—' },
    { key: 'ipAddress', header: 'IP', render: (r) => <span className="font-mono text-xs">{r.ipAddress}</span> },
    { key: 'email', header: 'Email', render: (r) => r.email || '—' },
    { key: 'phone', header: 'Phone', render: (r) => <span className="font-mono text-xs">{r.phone || '—'}</span> },
    { key: 'spamScore', header: 'Score', render: (r) => <span className={`font-semibold ${scoreColor(r.spamScore)}`}>{r.spamScore}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={statusVariant(r.status)} dot>
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      render: (r) => (
        <span className="block max-w-[220px] truncate text-slate-400" title={(r.reasons || []).join(', ')}>
          {r.reasons?.[0] || '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Overview</h2>
        <p className="mt-1 text-sm text-slate-400">Live spam protection metrics across all your forms.</p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <StatCard key={c.label} {...c} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Submissions per day"
          subtitle="Last 14 days"
          className="lg:col-span-2"
        >
          <SubmissionsAreaChart data={charts.submissionsPerDay} />
        </ChartCard>
        <ChartCard title="Blocked vs allowed" subtitle="All time">
          <StatusDonutChart data={charts.blockedVsAllowed} />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Spam score distribution" subtitle="All submissions">
          <ScoreDistributionChart data={charts.spamScoreDistribution} />
        </ChartCard>
        <ChartCard title="Top offenders" subtitle="Most blocked sources" className="lg:col-span-2">
          <div className="grid gap-6 sm:grid-cols-3">
            <TopList title="Blocked IPs" rows={charts.topBlockedIps} labelKey="ip" />
            <TopList title="Spam phones" rows={charts.topSpamPhones} labelKey="phone" />
            <TopList title="Spam words" rows={charts.topSpamWords} labelKey="word" />
          </div>
        </ChartCard>
      </div>

      {/* Recent logs */}
      <ChartCard
        title="Recent submissions"
        subtitle="Latest activity"
        action={
          <Link
            to="/logs"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-400 hover:text-brand-300"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        }
      >
        {recent.length === 0 ? (
          <EmptyState
            title="No submissions yet"
            description="Once your protected forms start receiving submissions, they'll appear here."
          />
        ) : (
          <DataTable columns={columns} data={recent} />
        )}
      </ChartCard>
    </div>
  );
}

function TopList({ title, rows = [], labelKey }) {
  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-600">No data</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center justify-between gap-2 text-sm">
              <span className="truncate font-mono text-xs text-slate-300" title={r[labelKey]}>
                {r[labelKey]}
              </span>
              <span className="shrink-0 rounded bg-navy-700 px-1.5 py-0.5 text-xs text-slate-400">
                {r.count}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
