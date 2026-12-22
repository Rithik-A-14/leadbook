import { createContext, useContext } from 'react';

export const UndoToastContext = createContext({
  scheduleUndo: ({ onCommit }) => {
    Promise.resolve(onCommit?.()).catch(() => {});
  },
});

export function useUndoToast() {
  return useContext(UndoToastContext);
}
