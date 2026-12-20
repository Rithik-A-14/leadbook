import { X } from 'lucide-react';

export const Dialog = ({ onOpenChange, ...props }) => {
  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${props.className || ''}`}
      {...props}
    >
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onOpenChange} />
    </div>
  );
};

export const DialogContent = ({ className, ...props }) => {
  return (
    <div
      className={`fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg rounded-lg ${className || ''}`}
      {...props}
    />
  );
};

export const DialogHeader = ({ className, ...props }) => {
  return (
    <div
      className={`flex flex-col space-y-2 text-center sm:text-left ${className || ''}`}
      {...props}
    />
  );
};

export const DialogTitle = ({ className, ...props }) => {
  return (
    <h2
      className={`text-2xl font-semibold leading-none tracking-tight ${className || ''}`}
      {...props}
    />
  );
};

export const DialogDescription = ({ className, ...props }) => {
  return (
    <p
      className={`text-sm text-muted-foreground ${className || ''}`}
      {...props}
    />
  );
};

export const DialogClose = ({ className, ...props }) => {
  return (
    <button
      className={`rounded-full inset-x-0 top-3 sm:inset-y-3 right-0 sm:right-3 p-1 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className || ''}`}
      {...props}
    >
      <X className="h-4 w-4" />
    </button>
  );
};
