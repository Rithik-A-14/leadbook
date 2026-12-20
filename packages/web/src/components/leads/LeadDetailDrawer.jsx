import { useState, useEffect } from 'react';
import { Mail, Target, Flag, DollarSign, Clock, Sparkles, MailOpen, LayoutList } from 'lucide-react';
import { leadsApi } from '../../api/leads';
import LeadForm from './LeadForm';

const STAGE_LABELS = {
  new: 'New',
  qualified: 'Qualified',
  proposal: 'Proposal',
  won: 'Won',
  lost: 'Lost',
};

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const SOURCE_LABELS = {
  website: 'Website',
  referral: 'Referral',
  cold_call: 'Cold Call',
  email: 'Email',
  linkedin: 'LinkedIn',
  other: 'Other',
};

export default function LeadDetailDrawer({ lead, open, onClose }) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [aiAction, setAiAction] = useState(null); // 'summary' | 'email' | 'insights'
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const onEsc = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const handleEdit = () => {
    setEditing(true);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete lead "${lead.name}"?`)) return;
    setDeleting(true);
    try {
      await leadsApi.remove(lead.id);
      onClose();
    } catch (err) {
      setDeleting(false);
      window.alert(err.message || 'Delete failed.');
    }
  };

  const handleAiAction = async (action) => {
    setAiAction(action);
    setAiResult(null);
    setAiLoading(true);
    try {
      // Stubbed — connects to F12–F14 AI endpoints when implemented
      let result = '';
      if (action === 'summary') {
        result = `AI Summary for ${lead.name}:\n\nA ${lead.priority}-priority lead in the "${STAGE_LABELS[lead.stage] || lead.stage}" stage.${lead.value ? ` Estimated value: $${Number(lead.value).toLocaleString()}.` : ''} ${lead.notes ? `Notes: ${lead.notes}` : ''}\n\nRecommended next action: Follow up within 3 business days.`;
      } else if (action === 'email') {
        result = `Subject: Following up on our conversation\n\nHi ${lead.name.split(' ')[0]},\n\nI wanted to follow up regarding your interest in our services. Given your ${STAGE_LABELS[lead.stage] || lead.stage} status, I thought it'd be a good time to reconnect.\n\nBest regards,\nYour Sales Team`;
      } else if (action === 'insights') {
        result = `Pipeline Insights:\n\nThis lead represents ${lead.value ? `approximately $${Number(lead.value).toLocaleString()}` : 'an unquantified'} of potential revenue.\n\nStage: ${STAGE_LABELS[lead.stage] || lead.stage}\nPriority: ${PRIORITY_LABELS[lead.priority] || lead.priority}\nSource: ${SOURCE_LABELS[lead.source] || lead.source}\n\nRecommendation: Prioritize follow-up based on priority and stage progression.`;
      }
      setAiResult(result);
    } catch (err) {
      setAiResult(`AI action failed: ${err.message || 'Unknown error'}`);
    } finally {
      setAiLoading(false);
    }
  };

  if (!open || !lead) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-detail-title"
    >
      <div
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl mx-4 flex h-[80vh] flex-col">
        <div className="rounded-xl border border-border bg-background shadow-2xl flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-lg font-bold">
                {lead.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 id="lead-detail-title" className="text-lg font-bold text-foreground">
                  {lead.name}
                </h2>
                <p className="text-sm text-muted">{lead.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => handleAiAction('summary')} disabled={aiLoading} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${aiAction === 'summary' ? 'bg-primary-100 text-primary-900' : 'bg-background text-muted hover:bg-gray-100 border border-border'}`} aria-label="AI Summary">
                <Sparkles size={14} className="mr-1" /> Summary
              </button>
              <button type="button" onClick={() => handleAiAction('email')} disabled={aiLoading} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${aiAction === 'email' ? 'bg-primary-100 text-primary-900' : 'bg-background text-muted hover:bg-gray-100 border border-border'}`} aria-label="Generate Email">
                <MailOpen size={14} className="mr-1" /> Email
              </button>
              <button type="button" onClick={() => handleAiAction('insights')} disabled={aiLoading} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${aiAction === 'insights' ? 'bg-primary-100 text-primary-900' : 'bg-background text-muted hover:bg-gray-100 border border-border'}`} aria-label="Pipeline Insights">
                <LayoutList size={14} className="mr-1" /> Insights
              </button>
              <button type="button" onClick={onClose} className="text-muted hover:text-foreground">
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {/* AI Result Panel */}
            {aiResult && (
              <div className="mb-6 rounded-lg border border-primary-200 bg-primary-50 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={16} className="text-primary-600" />
                  <span className="font-semibold text-primary-900 text-sm uppercase tracking-wider">AI {aiAction.charAt(0).toUpperCase() + aiAction.slice(1)}</span>
                  {aiLoading && <span className="ml-auto text-xs text-muted animate-pulse">loading…</span>}
                </div>
                <p className="text-sm text-primary-900 whitespace-pre-line">{aiResult}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="rounded-lg border border-border bg-background p-4">
                  <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Contact</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <Mail size={16} className="text-muted" />
                      <span className="text-sm text-foreground">{lead.email || '—'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted">Phone</span>
                      <span className="text-sm text-foreground">{lead.phone || '—'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted">Company</span>
                      <span className="text-sm text-foreground">{lead.company || '—'}</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-background p-4">
                  <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Pipeline</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <Target size={16} className="text-muted" />
                      <span className="text-sm text-foreground">{STAGE_LABELS[lead.stage] || lead.stage}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Flag size={16} className="text-muted" />
                      <span className={`text-sm font-medium ${lead.priority === 'high' ? 'text-rose-600' : lead.priority === 'medium' ? 'text-amber-600' : 'text-emerald-600'}`}>
                        {PRIORITY_LABELS[lead.priority] || lead.priority}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <DollarSign size={16} className="text-muted" />
                      <span className="text-sm text-foreground">${Number(lead.value || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock size={16} className="text-muted" />
                      <span className="text-sm text-foreground">Created {new Date(lead.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-span-2">
                <div className="rounded-lg border border-border bg-background p-4">
                  <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Notes</h3>
                  <p className="text-sm text-foreground whitespace-pre-line">{lead.notes || 'No notes yet.'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border px-6 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button type="button" onClick={handleEdit} disabled={deleting} className="px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-gray-50 transition">
                Edit
              </button>
              <button type="button" onClick={handleDelete} disabled={deleting} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${deleting ? 'opacity-50 cursor-not-allowed' : 'text-rose-600 hover:bg-rose-50'}`}>
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
            <button type="button" onClick={onClose} disabled={deleting} className="px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-gray-50 transition">
              Close
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-60 flex items-center justify-center">
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-md" onClick={() => setEditing(false)} />
          <div className="relative w-full max-w-md mx-4">
            <div className="rounded-xl border border-border bg-background shadow-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">Edit Lead</h3>
                <button type="button" onClick={() => setEditing(false)} className="text-muted hover:text-foreground">✕</button>
              </div>
              <LeadForm open lead={lead} onClose={() => setEditing(false)} onSave={async (data) => {
                try {
                  await leadsApi.update(lead.id, data);
                  setEditing(false);
                  onClose();
                } catch (err) {
                  window.alert(err.message || 'Update failed.');
                }
              }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
