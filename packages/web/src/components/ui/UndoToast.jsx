import { useCallback, useEffect, useRef, useState } from 'react';
import { Undo2, X } from 'lucide-react';
import { UndoToastContext } from '../../hooks/useUndoToast';

const DEFAULT_DELAY_MS = 6000;

export function UndoToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const entry = timersRef.current.get(id);
    if (entry) {
      clearTimeout(entry.timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scheduleUndo = useCallback(
    ({ message, onUndo, onCommit, delayMs = DEFAULT_DELAY_MS }) => {
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : String(Date.now() + Math.random());

      const timer = setTimeout(async () => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
        try {
          await onCommit?.();
        } catch {
          onUndo?.();
        }
      }, delayMs);

      timersRef.current.set(id, { timer, onUndo, onCommit });
      setToasts((prev) => [...prev, { id, message, onUndo }]);
    },
    []
  );

  const handleUndo = useCallback(
    (id) => {
      const entry = timersRef.current.get(id);
      if (entry) {
        clearTimeout(entry.timer);
        timersRef.current.delete(id);
        entry.onUndo?.();
      }
      setToasts((prev) => prev.filter((t) => t.id !== id));
    },
    []
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((entry) => {
        clearTimeout(entry.timer);
        Promise.resolve(entry.onCommit?.()).catch(() => {});
      });
      timers.clear();
    };
  }, []);

  return (
    <UndoToastContext.Provider value={{ scheduleUndo }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground shadow-lg transition-all motion-reduce:transition-none"
          >
            <span className="truncate">{toast.message}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleUndo(toast.id)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--accent)] hover:bg-surface-subtle transition-colors motion-reduce:transition-none"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                Undo
              </button>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-surface-subtle"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </UndoToastContext.Provider>
  );
}
