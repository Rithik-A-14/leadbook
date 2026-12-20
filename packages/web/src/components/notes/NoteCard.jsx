import { useState } from 'react';
import { formatDate } from '../../lib/utils';
import api from '../../api/axios';

export default function NoteCard({ note, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(note.content);
  const [pinned, setPinned] = useState(note.pinned);

  const handleSave = async () => {
    try {
      const updated = await api.put(`/notes/${note.id}`, { content, pinned });
      onUpdate(updated.data);
      setEditing(false);
    } catch (err) {
      alert(err.message || 'Failed to save note.');
    }
  };

  const handlePinToggle = async () => {
    try {
      const updated = await api.put(`/notes/${note.id}`, { pinned: !pinned });
      setPinned(updated.data.pinned);
      onUpdate(updated.data);
    } catch (err) {
      alert(err.message || 'Failed to update pin.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await api.delete(`/notes/${note.id}`);
      onDelete(note.id);
    } catch (err) {
      alert(err.message || 'Failed to delete note.');
    }
  };

  return (
    <div
      className="mb-4 break-inside-avoid rounded-xl border border-border bg-background p-4 shadow-sm hover:shadow-md transition break-words"
    >
      <div className="flex items-center justify-between mb-2">
        <span
          className={`text-xs font-semibold rounded px-2 py-0.5 ${
            pinned
              ? 'bg-amber-100 text-amber-700 border-amber-200'
              : 'bg-gray-100 text-gray-600 border-gray-200'
          }`}
        >
          {pinned ? 'Pinned' : 'Unpinned'}
        </span>
        <span className="text-xs text-muted">
          {formatDate(note.updated_at)}
        </span>
      </div>
      <div className="text-sm text-foreground mb-3 whitespace-pre-wrap">
        {note.content}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-xs text-primary-600 hover:text-primary-800 underline"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={handlePinToggle}
          className="text-xs text-primary-600 hover:text-primary-800 underline"
        >
          {pinned ? 'Unpin' : 'Pin'}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className="text-xs text-rose-600 hover:text-rose-800 underline"
        >
          Delete
        </button>
      </div>

      {editing && (
        <div className="mt-3 p-3 rounded-lg border border-border bg-background">
          <textarea
            aria-label="Note content"
            className="w-full px-2 py-1.5 rounded border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows="3"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-3 py-1 rounded text-sm border border-border hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-3 py-1 rounded text-sm bg-primary-600 text-white hover:bg-primary-700"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
