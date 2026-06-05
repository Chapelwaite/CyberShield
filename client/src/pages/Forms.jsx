import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
  Check,
  RefreshCw,
  ScrollText,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { formsApi } from '../api/formsApi.js';
import { useToast } from '../components/ui/Toast.jsx';
import { getApiError } from '../api/axios.js';
import { formatDateShort } from '../utils/formatDate.js';

export default function Forms() {
  const navigate = useNavigate();
  const toast = useToast();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, form: null, action: null });

  const load = () => {
    setLoading(true);
    formsApi
      .list()
      .then(setForms)
      .catch((err) => toast.error(getApiError(err, 'Failed to load forms')))
      .finally(() => setLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const copyKey = async (form) => {
    try {
      await navigator.clipboard.writeText(form.apiKey);
      setCopiedId(form.id);
      toast.success('API key copied');
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  const doDelete = async () => {
    const form = confirm.form;
    setBusyId(form.id);
    try {
      await formsApi.remove(form.id);
      toast.success(`"${form.name}" deleted`);
      setForms((prev) => prev.filter((f) => f.id !== form.id));
    } catch (err) {
      toast.error(getApiError(err, 'Failed to delete form'));
    } finally {
      setBusyId(null);
      setConfirm({ open: false, form: null, action: null });
    }
  };

  const doRegenerate = async () => {
    const form = confirm.form;
    setBusyId(form.id);
    try {
      const updated = await formsApi.regenerateKey(form.id);
      toast.success('API key regenerated');
      setForms((prev) => prev.map((f) => (f.id === form.id ? { ...f, apiKey: updated.apiKey } : f)));
    } catch (err) {
      toast.error(getApiError(err, 'Failed to regenerate key'));
    } finally {
      setBusyId(null);
      setConfirm({ open: false, form: null, action: null });
    }
  };

  if (loading) return <LoadingSpinner size="lg" label="Loading forms…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Protected forms</h2>
          <p className="mt-1 text-sm text-slate-400">
            Each form has its own API key used to authenticate submissions.
          </p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/forms/new')}>
          New form
        </Button>
      </div>

      {forms.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No protected forms yet"
          description="Create your first protected form to get an API key and start blocking spam."
          action={
            <Button icon={Plus} onClick={() => navigate('/forms/new')}>
              Create a form
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {forms.map((form) => (
            <div key={form.id} className="card card-hover flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-slate-100">{form.name}</h3>
                  <a
                    href={form.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500 hover:text-brand-400"
                  >
                    <Globe className="h-3 w-3 shrink-0" />
                    <span className="truncate">{form.websiteUrl}</span>
                  </a>
                </div>
                <Badge variant={form.isActive ? 'success' : 'neutral'} dot>
                  {form.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              {form.description && (
                <p className="mt-3 line-clamp-2 text-sm text-slate-400">{form.description}</p>
              )}

              {/* API key */}
              <div className="mt-4">
                <p className="mb-1.5 text-xs font-medium text-slate-500">API key</p>
                <div className="flex items-center gap-2 rounded-lg border border-line bg-navy-900/60 p-2">
                  <code className="flex-1 truncate font-mono text-xs text-brand-300">{form.apiKey}</code>
                  <button
                    onClick={() => copyKey(form)}
                    className="rounded p-1 text-slate-400 transition-colors hover:bg-navy-700 hover:text-white"
                    title="Copy API key"
                  >
                    {copiedId === form.id ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>Created {formatDateShort(form.createdAt)}</span>
                <span>{form._count?.submissions ?? 0} submissions</span>
              </div>

              {/* Actions */}
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                <Button
                  size="sm"
                  variant="outline"
                  icon={ScrollText}
                  onClick={() => navigate(`/logs?formId=${form.id}`)}
                >
                  Logs
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  icon={Pencil}
                  onClick={() => navigate(`/forms/${form.id}/edit`)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={RefreshCw}
                  loading={busyId === form.id && confirm.action === 'regenerate'}
                  onClick={() => setConfirm({ open: true, form, action: 'regenerate' })}
                >
                  Key
                </Button>
                <button
                  onClick={() => setConfirm({ open: true, form, action: 'delete' })}
                  className="ml-auto rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
                  title="Delete form"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirm.open && confirm.action === 'delete'}
        onClose={() => setConfirm({ open: false, form: null, action: null })}
        onConfirm={doDelete}
        loading={busyId === confirm.form?.id}
        title="Delete form?"
        description={`This permanently deletes "${confirm.form?.name}" and all of its submission logs. This cannot be undone.`}
        confirmlabel="Delete"
      />

      <ConfirmDialog
        open={confirm.open && confirm.action === 'regenerate'}
        onClose={() => setConfirm({ open: false, form: null, action: null })}
        onConfirm={doRegenerate}
        loading={busyId === confirm.form?.id}
        title="Regenerate API key?"
        description={`The current key for "${confirm.form?.name}" will stop working immediately. You'll need to update it wherever it's used.`}
        confirmlabel="Regenerate"
        variant="primary"
      />
    </div>
  );
}
