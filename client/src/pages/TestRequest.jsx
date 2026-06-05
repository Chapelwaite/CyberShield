import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Send, Sparkles, Bug, ShieldCheck } from 'lucide-react';
import Input from '../components/ui/Input.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import Select from '../components/ui/Select.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import { formsApi } from '../api/formsApi.js';
import { logsApi } from '../api/logsApi.js';
import { useToast } from '../components/ui/Toast.jsx';
import { getApiError } from '../api/axios.js';
import { statusVariant, scoreColor } from '../utils/statusColor.js';

const NORMAL_SAMPLE = {
  name: 'Jane Customer',
  email: 'jane@example.com',
  phone: '+995555123456',
  message: 'Hi, I would like to know more about your enterprise pricing. Thanks!',
};

const SPAM_SAMPLE = {
  name: 'Promo Bot',
  email: 'promo@mailinator.com',
  phone: '+10000000000',
  message:
    'Buy crypto now! Free money casino loan, click here www.spam1.example www.spam2.example www.spam3.example telegram @spam',
};

export default function TestRequest() {
  const toast = useToast();
  const [forms, setForms] = useState([]);
  const [loadingForms, setLoadingForms] = useState(true);
  const [formId, setFormId] = useState('');
  const [payload, setPayload] = useState({ name: '', email: '', phone: '', message: '', ipAddress: '', userAgent: '' });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    formsApi
      .list()
      .then((list) => {
        setForms(list);
        if (list.length) setFormId(list[0].id);
      })
      .catch((err) => toast.error(getApiError(err, 'Failed to load forms')))
      .finally(() => setLoadingForms(false));
  }, [toast]);

  const onChange = (e) => setPayload((p) => ({ ...p, [e.target.name]: e.target.value }));
  const fillSample = (sample) => setPayload((p) => ({ ...p, ...sample }));

  const selectedForm = forms.find((f) => f.id === formId);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!selectedForm) {
      toast.error('Select a form first');
      return;
    }
    setSending(true);
    setResult(null);
    try {
      const body = {
        name: payload.name || undefined,
        email: payload.email || undefined,
        phone: payload.phone || undefined,
        message: payload.message || undefined,
        userAgent: payload.userAgent || undefined,
      };
      const headers = {};
      if (payload.ipAddress.trim()) headers['x-forwarded-for'] = payload.ipAddress.trim();

      const res = await logsApi.protectSubmit(selectedForm.apiKey, body, headers);
      setResult(res);
      toast.success(`Submission ${res.status.toLowerCase()}`);
    } catch (err) {
      toast.error(getApiError(err, 'Test request failed'));
    } finally {
      setSending(false);
    }
  };

  if (loadingForms) return <LoadingSpinner size="lg" label="Loading forms…" />;

  if (forms.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Create a form to run tests"
        description="The test tool sends a submission to one of your protected forms using its API key."
        action={
          <Button to="/forms/new" icon={Send}>
            Create a form
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Test request</h2>
        <p className="mt-1 text-sm text-slate-400">
          Send a sample submission to the protection API and inspect the live verdict.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form */}
        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          <Select
            label="Protected form"
            value={formId}
            onChange={(e) => setFormId(e.target.value)}
            options={forms.map((f) => ({ value: f.id, label: `${f.name}${f.isActive ? '' : ' (inactive)'}` }))}
          />

          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" icon={Sparkles} onClick={() => fillSample(NORMAL_SAMPLE)}>
              Fill normal sample
            </Button>
            <Button type="button" size="sm" variant="outline" icon={Bug} onClick={() => fillSample(SPAM_SAMPLE)}>
              Fill spam sample
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name" name="name" value={payload.name} onChange={onChange} placeholder="Jane Customer" />
            <Input label="Email" name="email" value={payload.email} onChange={onChange} placeholder="jane@example.com" />
            <Input label="Phone" name="phone" value={payload.phone} onChange={onChange} placeholder="+995555123456" />
            <Input label="IP address (optional)" name="ipAddress" value={payload.ipAddress} onChange={onChange} placeholder="185.220.101.7" />
          </div>
          <Textarea label="Message" name="message" rows={4} value={payload.message} onChange={onChange} placeholder="Type a message to analyze…" />
          <Input label="User agent (optional)" name="userAgent" value={payload.userAgent} onChange={onChange} placeholder="Mozilla/5.0 …" />

          <Button type="submit" className="w-full" icon={Send} loading={sending}>
            Send test submission
          </Button>
        </form>

        {/* Result */}
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-slate-100">Result</h3>
          {!result ? (
            <div className="mt-6">
              <EmptyState
                icon={Send}
                title="No result yet"
                description="Fill in the form and send a test submission to see the spam verdict here."
              />
            </div>
          ) : (
            <div className="mt-4 space-y-5 animate-fade-in">
              <div className="flex items-center justify-between rounded-lg border border-line bg-navy-900/50 p-4">
                <div>
                  <p className="text-xs text-slate-500">Status</p>
                  <div className="mt-1">
                    <Badge variant={statusVariant(result.status)} dot>
                      {result.status}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Spam score</p>
                  <p className={`mt-1 text-2xl font-bold ${scoreColor(result.spamScore)}`}>{result.spamScore}</p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Reasons</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.reasons.map((r, i) => (
                    <span key={i} className="rounded bg-navy-700 px-2 py-1 text-xs text-slate-300">
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">JSON response</p>
                <pre className="max-h-56 overflow-auto rounded-lg border border-line bg-navy-950 p-3 font-mono text-xs text-slate-300">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>

              <Link to="/logs" className="inline-block text-sm font-medium text-brand-400 hover:text-brand-300">
                View this in logs →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
