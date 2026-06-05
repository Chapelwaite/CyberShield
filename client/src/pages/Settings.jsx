import { useState } from 'react';
import { User, Lock, KeyRound, AlertTriangle, ExternalLink, Copy, Check } from 'lucide-react';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { authApi } from '../api/authApi.js';
import { useToast } from '../components/ui/Toast.jsx';
import { getApiError } from '../api/axios.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Section({ icon: Icon, title, description, children, danger }) {
  return (
    <section className={`card p-6 ${danger ? 'border-red-500/30' : ''}`}>
      <div className="mb-5 flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            danger ? 'bg-red-500/10 text-red-400' : 'bg-brand-500/10 text-brand-400'
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-100">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-slate-400">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function Settings() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [savingPwd, setSavingPwd] = useState(false);

  const [copied, setCopied] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error('Full name must be at least 2 characters');
      return;
    }
    setSavingProfile(true);
    try {
      const { user: updated } = await authApi.updateProfile({ fullName: fullName.trim() });
      updateUser({ fullName: updated.fullName });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getApiError(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const next = {};
    if (!pwd.currentPassword) next.currentPassword = 'Required';
    if (pwd.newPassword.length < 8) next.newPassword = 'At least 8 characters';
    if (pwd.newPassword !== pwd.confirmPassword) next.confirmPassword = 'Passwords do not match';
    setPwdErrors(next);
    if (Object.keys(next).length) return;

    setSavingPwd(true);
    try {
      await authApi.changePassword({
        currentPassword: pwd.currentPassword,
        newPassword: pwd.newPassword,
      });
      toast.success('Password changed');
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiError(err, 'Failed to change password'));
    } finally {
      setSavingPwd(false);
    }
  };

  const copyApiUrl = async () => {
    try {
      await navigator.clipboard.writeText(`${API_URL}/protect/submit`);
      setCopied(true);
      toast.success('Endpoint copied');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error('Could not copy');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Settings</h2>
        <p className="mt-1 text-sm text-slate-400">Manage your account and API preferences.</p>
      </div>

      {/* Profile */}
      <Section icon={User} title="Profile" description="Update your account information.">
        <form onSubmit={saveProfile} className="space-y-4">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input label="Email" value={user?.email || ''} disabled />
          <div className="flex justify-end">
            <Button type="submit" loading={savingProfile}>
              Save changes
            </Button>
          </div>
        </form>
      </Section>

      {/* Password */}
      <Section icon={Lock} title="Change password" description="Use a strong, unique password.">
        <form onSubmit={savePassword} className="space-y-4">
          <Input
            label="Current password"
            type="password"
            value={pwd.currentPassword}
            onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))}
            error={pwdErrors.currentPassword}
            autoComplete="current-password"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="New password"
              type="password"
              value={pwd.newPassword}
              onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))}
              error={pwdErrors.newPassword}
              autoComplete="new-password"
            />
            <Input
              label="Confirm new password"
              type="password"
              value={pwd.confirmPassword}
              onChange={(e) => setPwd((p) => ({ ...p, confirmPassword: e.target.value }))}
              error={pwdErrors.confirmPassword}
              autoComplete="new-password"
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={savingPwd}>
              Update password
            </Button>
          </div>
        </form>
      </Section>

      {/* API settings */}
      <Section icon={KeyRound} title="API settings" description="How to send submissions to CyberShield.">
        <div className="space-y-3 text-sm">
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-500">Protection endpoint</p>
            <div className="flex items-center gap-2 rounded-lg border border-line bg-navy-900/60 p-2">
              <code className="flex-1 truncate font-mono text-xs text-brand-300">
                POST {API_URL}/protect/submit
              </code>
              <button
                onClick={copyApiUrl}
                className="rounded p-1 text-slate-400 hover:bg-navy-700 hover:text-white"
                title="Copy"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <p className="text-slate-400">
            Authenticate each request with your form&apos;s key in the{' '}
            <code className="rounded bg-navy-700 px-1.5 py-0.5 font-mono text-xs text-slate-300">x-api-key</code>{' '}
            header. Find form keys on the{' '}
            <a href="/forms" className="text-brand-400 hover:text-brand-300">
              Protected Forms
            </a>{' '}
            page.
          </p>
          <Button href={`${API_URL.replace(/\/api$/, '')}/api/docs`} variant="outline" size="sm" icon={ExternalLink} target="_blank" rel="noreferrer">
            Open API docs
          </Button>
        </div>
      </Section>

      {/* Danger zone */}
      <Section
        icon={AlertTriangle}
        title="Danger zone"
        description="Irreversible account actions."
        danger
      >
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
          <div>
            <p className="text-sm font-medium text-slate-200">Delete account</p>
            <p className="text-xs text-slate-400">
              Permanently remove your account and all data. Disabled in this demo build.
            </p>
          </div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            Delete account
          </Button>
        </div>
      </Section>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          toast.info('Account deletion is disabled in this demo build.');
        }}
        title="Delete account?"
        description="Account deletion is disabled in this demo build to keep the sample data intact. No data will be removed."
        confirmlabel="I understand"
        variant="danger"
      />
    </div>
  );
}
