import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Download, Eye, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import DataTable from '../components/tables/DataTable.jsx';
import { logsApi } from '../api/logsApi.js';
import { formsApi } from '../api/formsApi.js';
import { useToast } from '../components/ui/Toast.jsx';
import { getApiError } from '../api/axios.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { formatDate } from '../utils/formatDate.js';
import { statusVariant, scoreColor } from '../utils/statusColor.js';

const LIMIT = 10;

function cleanParams(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v != null));
}

export default function Logs() {
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    formId: searchParams.get('formId') || '',
    startDate: '',
    endDate: '',
  });
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [forms, setForms] = useState([]);
  const [selected, setSelected] = useState(null);
  const [exporting, setExporting] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 400);

  useEffect(() => {
    formsApi.list().then(setForms).catch(() => {});
  }, []);

  const fetchLogs = useCallback(() => {
    setLoading(true);
    const params = cleanParams({
      page,
      limit: LIMIT,
      search: debouncedSearch,
      status: filters.status,
      formId: filters.formId,
      startDate: filters.startDate,
      endDate: filters.endDate,
    });
    logsApi
      .list(params)
      .then(setResult)
      .catch((err) => toast.error(getApiError(err, 'Failed to load logs')))
      .finally(() => setLoading(false));
  }, [page, debouncedSearch, filters.status, filters.formId, filters.startDate, filters.endDate, toast]);

  useEffect(fetchLogs, [fetchLogs]);

  // Reset to page 1 whenever a filter changes.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters.status, filters.formId, filters.startDate, filters.endDate]);

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }));

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await logsApi.exportCsv(
        cleanParams({
          search: debouncedSearch,
          status: filters.status,
          formId: filters.formId,
          startDate: filters.startDate,
          endDate: filters.endDate,
        })
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cybershield-logs.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('CSV exported');
    } catch (err) {
      toast.error(getApiError(err, 'Export failed'));
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    { key: 'createdAt', header: 'Date', render: (r) => <span className="whitespace-nowrap text-slate-400">{formatDate(r.createdAt)}</span> },
    { key: 'form', header: 'Form', render: (r) => r.form?.name || '—' },
    { key: 'ipAddress', header: 'IP', render: (r) => <span className="font-mono text-xs">{r.ipAddress}</span> },
    { key: 'email', header: 'Email', render: (r) => <span className="block max-w-[160px] truncate">{r.email || '—'}</span> },
    { key: 'phone', header: 'Phone', render: (r) => <span className="font-mono text-xs">{r.phone || '—'}</span> },
    { key: 'spamScore', header: 'Score', render: (r) => <span className={`font-semibold ${scoreColor(r.spamScore)}`}>{r.spamScore}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge variant={statusVariant(r.status)} dot>{r.status}</Badge> },
    {
      key: 'actions',
      header: '',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (r) => (
        <button
          onClick={() => setSelected(r)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-brand-400 hover:bg-navy-700"
        >
          <Eye className="h-3.5 w-3.5" /> View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Submission logs</h2>
          <p className="mt-1 text-sm text-slate-400">
            {result.total} total submission{result.total === 1 ? '' : 's'}
          </p>
        </div>
        <Button variant="outline" icon={Download} loading={exporting} onClick={handleExport}>
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            name="search"
            icon={Search}
            placeholder="Search IP, email, phone…"
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
            className="lg:col-span-2"
          />
          <Select
            name="status"
            value={filters.status}
            onChange={(e) => setFilter('status', e.target.value)}
            options={[
              { value: '', label: 'All statuses' },
              { value: 'ALLOWED', label: 'Allowed' },
              { value: 'SUSPICIOUS', label: 'Suspicious' },
              { value: 'BLOCKED', label: 'Blocked' },
            ]}
          />
          <Select
            name="formId"
            value={filters.formId}
            onChange={(e) => setFilter('formId', e.target.value)}
          >
            <option value="">All forms</option>
            {forms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-2 lg:col-span-1">
            <Input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={(e) => setFilter('startDate', e.target.value)}
              title="Start date"
            />
            <Input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={(e) => setFilter('endDate', e.target.value)}
              title="End date"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0">
        {loading ? (
          <LoadingSpinner label="Loading logs…" />
        ) : result.data.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Filter}
              title="No matching submissions"
              description="Try adjusting your filters, or send a test request to generate some activity."
            />
          </div>
        ) : (
          <>
            <DataTable columns={columns} data={result.data} onRowClick={setSelected} />
            <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-slate-400">
              <span>
                Page {page} of {result.totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  icon={ChevronLeft}
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= result.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <LogDetailsModal log={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function DetailRow({ label, children, mono }) {
  return (
    <div className="grid grid-cols-3 gap-3 border-b border-line/60 py-2 last:border-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className={`col-span-2 break-words text-sm text-slate-200 ${mono ? 'font-mono text-xs' : ''}`}>
        {children}
      </dd>
    </div>
  );
}

function LogDetailsModal({ log, onClose }) {
  if (!log) return null;
  return (
    <Modal open={!!log} onClose={onClose} title="Submission details" size="lg">
      <div className="mb-4 flex items-center gap-3">
        <Badge variant={statusVariant(log.status)} dot>
          {log.status}
        </Badge>
        <span className={`text-sm font-semibold ${scoreColor(log.spamScore)}`}>
          Spam score: {log.spamScore}
        </span>
      </div>

      <dl>
        <DetailRow label="Form">{log.form?.name || '—'}</DetailRow>
        <DetailRow label="IP address" mono>{log.ipAddress}</DetailRow>
        <DetailRow label="User agent" mono>{log.userAgent || '—'}</DetailRow>
        <DetailRow label="Name">{log.name || '—'}</DetailRow>
        <DetailRow label="Email">{log.email || '—'}</DetailRow>
        <DetailRow label="Phone" mono>{log.phone || '—'}</DetailRow>
        <DetailRow label="Message">{log.message || '—'}</DetailRow>
        <DetailRow label="Reasons">
          <div className="flex flex-wrap gap-1.5">
            {(log.reasons || []).length
              ? log.reasons.map((r, i) => (
                  <span key={i} className="rounded bg-navy-700 px-2 py-0.5 text-xs text-slate-300">
                    {r}
                  </span>
                ))
              : '—'}
          </div>
        </DetailRow>
        <DetailRow label="Created">{formatDate(log.createdAt)}</DetailRow>
      </dl>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
          Raw payload
        </p>
        <pre className="max-h-48 overflow-auto rounded-lg border border-line bg-navy-950 p-3 font-mono text-xs text-slate-300">
          {JSON.stringify(log.rawPayload, null, 2)}
        </pre>
      </div>
    </Modal>
  );
}
