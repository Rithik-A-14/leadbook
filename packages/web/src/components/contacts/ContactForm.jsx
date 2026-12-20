import { useState } from 'react';
import { X } from 'lucide-react';

/**
 * ContactForm is a modal add/edit contact form.
 * `contact` is null for "add", or a contact object for "edit".
 */
export default function ContactForm({ contact, onSave, onClose }) {
  const [name, setName] = useState(contact?.name ?? '');
  const [email, setEmail] = useState(contact?.email ?? '');
  const [phone, setPhone] = useState(contact?.phone ?? '');
  const [company, setCompany] = useState(contact?.company ?? '');
  const [tags, setTags] = useState((contact?.tags ?? []).join(', '));
  const [favorite, setFavorite] = useState(!!contact?.favorite);

  const handleSubmit = (event) => {
    event.preventDefault();
    const tagArray = tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    onSave({
      name,
      email,
      phone,
      company,
      tags: tagArray,
      favorite,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={contact ? 'Edit contact' : 'Add contact'}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Form panel (clicking inside does not close the backdrop) */}
      <div
        className="relative w-full max-w-md mx-4 bg-background rounded-xl border border-border shadow-2xl p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold">
            {contact ? 'Edit contact' : 'Add contact'}
          </h2>
          <button type="button" onClick={onClose} className="text-muted hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold text-muted mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="contact-name"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Full name"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold text-muted mb-1">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="block text-xs font-semibold text-muted mb-1">
                Phone
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-company" className="block text-xs font-semibold text-muted mb-1">
              Company
            </label>
            <input
              id="contact-company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-3 py-2 rounded border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Acme Corp"
            />
          </div>

          <div>
            <label htmlFor="contact-tags" className="block text-xs font-semibold text-muted mb-1">
              Tags (comma-separated)
            </label>
            <input
              id="contact-tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-3 py-2 rounded border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="vip, enterprise, decision-maker"
            />
            <p className="text-xs text-muted mt-1">
              Tags let you filter contacts on the grid.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="contact-favorite"
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
              className="rounded border-border text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="contact-favorite" className="text-sm text-muted">
              Mark as favorite (pinned to top)
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border bg-background text-foreground hover:bg-gray-100 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary-600 text-white text-sm hover:bg-primary-700 transition"
            >
              Save contact
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
