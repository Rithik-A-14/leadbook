import { useState, useEffect } from 'react';

const STAGES = [
  'new',
  'contacted',
  'qualified',
  'proposal',
  'negotiation',
  'closed-won',
  'closed-lost',
];

const PRIORITIES = ['low', 'medium', 'high'];

const SOURCES = ['website', 'referral', 'cold-call', 'linkedin', 'email', 'other'];

const blankLead = () => ({
  name: '',
  email: '',
  phone: '',
  company: '',
  stage: 'new',
  priority: 'medium',
  source: 'website',
  value: '',
  expectedCloseDate: '',
  notes: '',
});

export default function LeadForm({ open, lead, onClose, onSave }) {
  const [form, setForm] = useState(blankLead());
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  useEffect(() => {
    if (open) {
      setForm(lead ? { ...lead } : blankLead());
      setErrors({});
    }
  }, [open, lead]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to save lead.' });
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-form-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md mx-4">
        <div className="rounded-xl border border-border bg-background shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 id="lead-form-title" className="text-lg font-semibold text-foreground">
              {lead ? 'Edit Lead' : 'Add Lead'}
            </h2>
            <button type="button" onClick={onClose} className="text-muted hover:text-foreground">
              ✕
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={`block w-full py-1.5 text-sm rounded border ${errors.name ? 'border-rose-500' : 'border-border'} focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none`}
                  placeholder="Jane Doe"
                />
                {errors.name && <span className="text-xs text-rose-600">{errors.name}</span>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={`block w-full py-1.5 text-sm rounded border ${errors.email ? 'border-rose-500' : 'border-border'} focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none`}
                  placeholder="jane@example.com"
                />
                {errors.email && <span className="text-xs text-rose-600">{errors.email}</span>}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Company</label>
              <input
                name="company"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="block w-full py-1.5 text-sm rounded border border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                placeholder="Acme Inc."
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Stage</label>
                <select
                  name="stage"
                  value={form.stage}
                  onChange={(e) => setForm({ ...form, stage: e.target.value })}
                  className="block w-full py-1.5 text-sm rounded border border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {capitalize(s)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Priority</label>
                <select
                  name="priority"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="block w-full py-1.5 text-sm rounded border border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {capitalize(p)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Source</label>
                <select
                  name="source"
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  className="block w-full py-1.5 text-sm rounded border border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                >
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {capitalize(s.replace('-', ' '))}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Value ($)</label>
                <input
                  name="value"
                  type="number"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  className="block w-full py-1.5 text-sm rounded border border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Expected close</label>
                <input
                  name="expectedCloseDate"
                  type="date"
                  value={form.expectedCloseDate}
                  onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })}
                  className="block w-full py-1.5 text-sm rounded border border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Notes</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows="3"
                className="block w-full py-1.5 text-sm rounded border border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                placeholder="Notes…"
              />
            </div>
            {errors.submit && (
              <p className="text-sm text-rose-600">{errors.submit}</p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="px-4 py-1.5 text-sm rounded border border-border bg-background hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-1.5 text-sm rounded border border-transparent bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving…' : 'Save lead'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
