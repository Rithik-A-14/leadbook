export default function AddDealForm({ open, onClose, onSave }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md mx-4">
        <div className="rounded-xl border border-border bg-background shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-foreground">Add Deal</h3>
            <button type="button" onClick={onClose} className="text-muted hover:text-foreground">✕</button>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); onSave(); }} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Lead</label>
              <input type="text" className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="Lead name" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Stage</label>
                <select className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option>New</option>
                  <option>Qualified</option>
                  <option>Proposal</option>
                  <option>Won</option>
                  <option>Lost</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Value ($)</label>
                <input type="number" className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="0" />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-border bg-background text-sm hover:bg-gray-50">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm hover:bg-primary-700">Create Deal</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
