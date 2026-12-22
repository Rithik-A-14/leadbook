import { useEffect, useState } from 'react';
import { X, Mail, Phone, Building2, Tag, Edit2, Trash2, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useSwipeToDismiss } from '../../hooks/useSwipeToDismiss';

/**
 * ContactDetailDrawer is a slide-over drawer showing all contact info plus
 * linked leads. It is absolutely positioned on the right so the page layout
 * stays stable on desktop while the drawer slides in.
 */
export default function ContactDetailDrawer({
  contact,
  open,
  onClose,
  onEdit,
  onDelete,
}) {
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const { sheetProps } = useSwipeToDismiss(onClose);

  useEffect(() => {
    if (!open || !contact) return;
    setLeadsLoading(true);
    api
      .get('/leads', { params: { contactId: contact.id } })
      .then((res) => {
        setLeads(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        setLeads([]);
      })
      .finally(() => {
        setLeadsLoading(false);
      });
  }, [open, contact]);

  if (!open || !contact) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Drawer panel (bottom sheet on mobile with swipe-to-dismiss, right drawer on sm+) */}
      <div
        {...sheetProps}
        className="fixed inset-x-0 bottom-0 max-h-[88vh] rounded-t-2xl sm:rounded-none sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none z-50 w-full sm:max-w-md bg-background border-t sm:border-t-0 sm:border-l border-border shadow-2xl flex flex-col transition-transform duration-300 motion-reduce:transition-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-drawer-title"
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-border" />
        </div>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 id="contact-drawer-title" className="text-lg font-bold">
            {contact.name}
          </h2>
          <button type="button" onClick={onClose} className="text-muted hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">
              Favorite
            </span>
            <span className={`ml-auto text-xs font-medium rounded-full px-2 py-0.5 ${
              contact.favorite
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-gray-100 text-gray-600'
            }`}>
              {contact.favorite ? 'Pinned to top' : 'Not favorited'}
            </span>
          </div>

          <dl className="space-y-3">
            {contact.email && (
              <div className="flex items-start gap-3">
                <Mail size={18} className="flex-shrink-0 text-muted mt-0.5" />
                <div>
                  <p className="text-xs text-muted font-medium">Email</p>
                  <p className="text-sm">{contact.email}</p>
                </div>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-start gap-3">
                <Phone size={18} className="flex-shrink-0 text-muted mt-0.5" />
                <div>
                  <p className="text-xs text-muted font-medium">Phone</p>
                  <p className="text-sm">{contact.phone}</p>
                </div>
              </div>
            )}
            {contact.company && (
              <div className="flex items-start gap-3">
                <Building2 size={18} className="flex-shrink-0 text-muted mt-0.5" />
                <div>
                  <p className="text-xs text-muted font-medium">Company</p>
                  <p className="text-sm">{contact.company}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3">
              <Tag size={18} className="flex-shrink-0 text-muted mt-0.5" />
              <div>
                <p className="text-xs text-muted font-medium">Tags</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {(contact.tags ?? []).length ? (
                    (contact.tags ?? []).map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded text-xs bg-primary-100 text-primary-800 border border-primary-200">
                        #{tag}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-muted">No tags</p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 text-muted mt-0.5">Created</span>
              <div>
                <p className="text-xs text-muted font-medium">Created at</p>
                <p className="text-sm">{new Date(contact.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          </dl>

          <div className="pt-3 border-t border-border">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Linked leads</h3>
              {leadsLoading && (
                <span className="text-xs text-muted animate-pulse">Loading…</span>
              )}
            </div>
            {leadsLoading ? (
              <div className="h-24 rounded bg-gray-100 flex items-center justify-center text-xs text-muted">
                <Loader2 size={16} className="animate-spin mr-2" /> Loading linked leads
              </div>
            ) : leads.length === 0 ? (
              <p className="text-xs text-muted">No linked leads yet.</p>
            ) : (
              <ul className="space-y-2">
                {leads.map((lead) => (
                  <li key={lead.id} className="flex items-center justify-between px-3 py-2 rounded bg-gray-50 text-sm">
                    <span className="truncate">{lead.name || 'Untitled lead'}</span>
                    <span className="text-xs text-muted">{lead.status || '—'}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border flex gap-2">
          <button
            type="button"
            onClick={() => { onClose(); onEdit(contact); }}
            className="flex-1 flex items-center justify-center gap-2 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition border border-transparent"
          >
            <Edit2 size={16} /> Edit contact
          </button>
          <button
            type="button"
            onClick={() => onDelete(contact.id)}
            className="flex items-center justify-center gap-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition border border-transparent"
          >
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>
    </>
  );
}
