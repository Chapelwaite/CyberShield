import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import Modal from '../ui/Modal.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';
import DataTable from '../tables/DataTable.jsx';
import { useToast } from '../ui/Toast.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { getApiError } from '../../api/axios.js';
import { formatDateShort } from '../../utils/formatDate.js';

const typeVariant = { IP: 'brand', EMAIL: 'neutral', PHONE: 'neutral', WORD: 'warning' };

/**
 * Generic manager for block/allow lists.
 *
 * Props:
 *  - title, description, addLabel
 *  - tabs: Array<{ value, label, placeholder }>
 *  - api: { fetch(params), add(data), remove(id) }
 *  - emptyIcon, emptyHint
 */
export default function ListManager({ title, description, addLabel, tabs, api, emptyIcon, emptyHint }) {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(tabs[0].value);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [draft, setDraft] = useState({ value: '', reason: '' });
  const [draftError, setDraftError] = useState('');
  const [confirmItem, setConfirmItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);
  const currentTab = tabs.find((t) => t.value === activeTab) || tabs[0];

  const load = useCallback(() => {
    setLoading(true);
    api
      .fetch({ type: activeTab, search: debouncedSearch || undefined })
      .then(setItems)
      .catch((err) => toast.error(getApiError(err, 'Failed to load list')))
      .finally(() => setLoading(false));
  }, [api, activeTab, debouncedSearch, toast]);

  useEffect(load, [load]);

  const openAdd = () => {
    setDraft({ value: '', reason: '' });
    setDraftError('');
    setAddOpen(true);
  };

  const submitAdd = async (e) => {
    e.preventDefault();
    if (!draft.value.trim()) {
      setDraftError('Value cannot be empty');
      return;
    }
    setSubmitting(true);
    try {
      await api.add({ type: activeTab, value: draft.value.trim(), reason: draft.reason.trim() });
      toast.success('Added to list');
      setAddOpen(false);
      load();
    } catch (err) {
      toast.error(getApiError(err, 'Failed to add item'));
    } finally {
      setSubmitting(false);
    }
  };

  const doDelete = async () => {
    setDeleting(true);
    try {
      await api.remove(confirmItem.id);
      toast.success('Removed from list');
      setItems((prev) => prev.filter((i) => i.id !== confirmItem.id));
    } catch (err) {
      toast.error(getApiError(err, 'Failed to remove item'));
    } finally {
      setDeleting(false);
      setConfirmItem(null);
    }
  };

  const columns = [
    {
      key: 'value',
      header: 'Value',
      render: (r) => <span className="font-mono text-xs text-slate-200">{r.value}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      render: (r) => <Badge variant={typeVariant[r.type] || 'neutral'}>{r.type}</Badge>,
    },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-slate-400">{r.reason || '—'}</span> },
    {
      key: 'createdAt',
      header: 'Added',
      render: (r) => <span className="whitespace-nowrap text-slate-400">{formatDateShort(r.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (r) => (
        <button
          onClick={() => setConfirmItem(r)}
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
          title="Remove"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        </div>
        <Button icon={Plus} onClick={openAdd}>
          {addLabel}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg border border-line bg-navy-800/60 p-1">
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => setActiveTab(t.value)}
            className={
              activeTab === t.value
                ? 'rounded-md bg-brand-500/15 px-4 py-1.5 text-sm font-medium text-brand-300 ring-1 ring-inset ring-brand-500/20'
                : 'rounded-md px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-slate-200'
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search + table */}
      <div className="card p-0">
        <div className="border-b border-line p-3">
          <Input
            icon={Search}
            placeholder={`Search ${currentTab.label.toLowerCase()}…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>
        {loading ? (
          <LoadingSpinner label="Loading…" />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={emptyIcon}
              title={`No ${currentTab.label.toLowerCase()} yet`}
              description={emptyHint}
              action={
                <Button icon={Plus} onClick={openAdd}>
                  {addLabel}
                </Button>
              }
            />
          </div>
        ) : (
          <DataTable columns={columns} data={items} />
        )}
      </div>

      {/* Add modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={addLabel}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={submitAdd} loading={submitting}>
              Add
            </Button>
          </>
        }
      >
        <form onSubmit={submitAdd} className="space-y-4">
          <Select
            label="Type"
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            options={tabs.map((t) => ({ value: t.value, label: t.label }))}
          />
          <Input
            label="Value"
            placeholder={currentTab.placeholder}
            value={draft.value}
            onChange={(e) => setDraft((d) => ({ ...d, value: e.target.value }))}
            error={draftError}
            autoFocus
          />
          <Input
            label="Reason (optional)"
            placeholder="Why are you adding this?"
            value={draft.reason}
            onChange={(e) => setDraft((d) => ({ ...d, reason: e.target.value }))}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmItem}
        onClose={() => setConfirmItem(null)}
        onConfirm={doDelete}
        loading={deleting}
        title="Remove item?"
        description={`Remove "${confirmItem?.value}" from the list?`}
        confirmlabel="Remove"
      />
    </div>
  );
}
