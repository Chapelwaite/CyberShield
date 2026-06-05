import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Input from '../components/ui/Input.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import Button from '../components/ui/Button.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import { formsApi } from '../api/formsApi.js';
import { useToast } from '../components/ui/Toast.jsx';
import { getApiError } from '../api/axios.js';

const isValidUrl = (value) => {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

export default function FormEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ name: '', websiteUrl: '', description: '', isActive: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    formsApi
      .get(id)
      .then((f) =>
        setForm({
          name: f.name,
          websiteUrl: f.websiteUrl,
          description: f.description || '',
          isActive: f.isActive,
        })
      )
      .catch((err) => {
        toast.error(getApiError(err, 'Form not found'));
        navigate('/forms');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, toast]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Form name must be at least 2 characters';
    if (!isValidUrl(form.websiteUrl.trim()))
      next.websiteUrl = 'Enter a valid URL including http:// or https://';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isEdit) {
        await formsApi.update(id, form);
        toast.success('Form updated');
      } else {
        await formsApi.create(form);
        toast.success('Form created with a new API key');
      }
      navigate('/forms');
    } catch (err) {
      toast.error(getApiError(err, 'Failed to save form'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" label="Loading form…" />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <button
        onClick={() => navigate('/forms')}
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" /> Back to forms
      </button>

      <div>
        <h2 className="text-xl font-bold text-white">{isEdit ? 'Edit form' : 'Create form'}</h2>
        <p className="mt-1 text-sm text-slate-400">
          {isEdit
            ? 'Update your form details and protection status.'
            : 'A unique API key will be generated automatically.'}
        </p>
      </div>

      <form onSubmit={onSubmit} className="card space-y-5 p-6" noValidate>
        <Input
          label="Form name"
          name="name"
          placeholder="Contact Form"
          value={form.name}
          onChange={onChange}
          error={errors.name}
        />
        <Input
          label="Website URL"
          name="websiteUrl"
          placeholder="https://yoursite.com/contact"
          value={form.websiteUrl}
          onChange={onChange}
          error={errors.websiteUrl}
        />
        <Textarea
          label="Description (optional)"
          name="description"
          rows={3}
          placeholder="Where is this form used? What does it collect?"
          value={form.description}
          onChange={onChange}
        />

        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-navy-900/50 p-3">
          <input
            type="checkbox"
            name="isActive"
            checked={form.isActive}
            onChange={onChange}
            className="h-4 w-4 rounded border-line bg-navy-800 text-brand-500 focus:ring-brand-500/30"
          />
          <span>
            <span className="block text-sm font-medium text-slate-200">Active</span>
            <span className="block text-xs text-slate-500">
              When inactive, submissions to this form&apos;s API key are rejected.
            </span>
          </span>
        </label>

        <div className="flex justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" type="button" onClick={() => navigate('/forms')}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save changes' : 'Create form'}
          </Button>
        </div>
      </form>
    </div>
  );
}
