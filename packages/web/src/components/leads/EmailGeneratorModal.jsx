import { useState } from 'react';
import { Send } from 'lucide-react';
import api from '../../api/axios';

const PURPOSES = [
  { id: 'follow_up', label: 'Follow-up' },
  { id: 'introduction', label: 'Introduction' },
  { id: 'check_in', label: 'Check-in' },
  { id: 'proposal', label: 'Proposal' },
  { id: 'reconnect', label: 'Reconnect' },
];

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'urgent', label: 'Urgent' },
  { id: 'casual', label: 'Casual' },
];

export default function EmailGeneratorModal({ open, lead, onClose }) {
  const [purpose, setPurpose] = useState('follow_up');
  const [tone, setTone] = useState('professional');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    setGenerating(true);
    setResult(null);
    setError(null);
    try {
      const res = await api.post('/ai/email-generator', {
        leadId: lead.id,
        purpose,
        tone,
      });
      setResult(res.data);
    } catch (err) {
      setError(err.message || 'Failed to generate email.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-gray-900/60 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl mx-4 flex h-[85vh] flex-col">
        <div className="rounded-xl border border-border bg-background shadow-2xl flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h3 className="text-lg font-bold text-foreground">
              AI Email Generator
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="text-muted hover:text-foreground"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                  Purpose
                </label>
                <div className="flex flex-wrap gap-2">
                  {PURPOSES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPurpose(p.id)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition border ${
                        purpose === p.id
                          ? 'bg-primary-100 text-primary-900 border-primary-200'
                          : 'bg-background text-muted hover:bg-gray-100 border-border'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                  Tone
                </label>
                <div className="flex flex-wrap gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition border ${
                        tone === t.id
                          ? 'bg-primary-100 text-primary-900 border-primary-200'
                          : 'bg-background text-muted hover:bg-gray-100 border-border'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="w-full px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 disabled:opacity-60 transition mb-6"
            >
              {generating ? 'Generating…' : 'Generate Email'}
            </button>

            {error && (
              <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3">
                <p className="text-sm text-rose-600">{error}</p>
              </div>
            )}

            {result && (
              <div className="rounded-lg border border-border bg-background p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">
                      Subject
                    </h4>
                    <p className="text-sm text-muted mb-2 whitespace-pre-wrap">
                      {result.subject}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopy(result.subject)}
                      className="text-xs text-primary-600 hover:text-primary-800 underline"
                    >
                      Copy
                    </button>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-xs font-semibold rounded px-2 py-0.5 ${
                        purpose === 'follow_up'
                          ? 'bg-amber-100 text-amber-700'
                          : purpose === 'introduction'
                            ? 'bg-blue-100 text-blue-700'
                            : purpose === 'check_in'
                              ? 'bg-emerald-100 text-emerald-700'
                              : purpose === 'proposal'
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {PURPOSES.find((p) => p.id === purpose)?.label}
                    </span>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">
                    Body
                  </h4>
                  <div className="whitespace-pre-wrap break-words text-sm text-foreground mb-3 border-l-2 border-primary-200 pl-3 py-2 bg-primary-50">
                    {result.body}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(result.body)}
                      className="px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-gray-50"
                    >
                      Copy Body
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const mailto = `mailto:${lead.email}?subject=${encodeURIComponent(result.subject)}&body=${encodeURIComponent(result.body)}`;
                        window.location.href = mailto;
                      }}
                      disabled={!lead.email}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                        lead.email
                          ? 'bg-primary-600 text-white hover:bg-primary-700'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      <Send size={14} className="mr-1" />
                      {lead.email ? 'Send via Mail' : 'No email address'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border px-6 py-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-gray-50 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
